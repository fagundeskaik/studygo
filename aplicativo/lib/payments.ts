import { createHmac, timingSafeEqual } from 'node:crypto';
import { AppError } from './errors';
import { paymentMode, PREMIUM_AMOUNT, StudyStore } from './store';
import type { PaymentView } from './types';

const API_URL = 'https://api.mercadopago.com';
const PAYMENT_ID = /^[0-9]{1,30}$/;

/** Mercado Pago signs the query data.id, not the JSON body. */
export function verifyWebhookSignature(request: Request, secret: string): boolean {
  if (!secret) return false;
  const url = new URL(request.url);
  const ids = url.searchParams.getAll('data.id');
  const id = ids[0];
  const requestId = request.headers.get('x-request-id');
  const signature = request.headers.get('x-signature');
  if (ids.length !== 1 || !id || !PAYMENT_ID.test(id) || !requestId || !/^[a-zA-Z0-9-]{1,200}$/.test(requestId) || !signature) return false;
  const fields = signature.split(',').map(part => part.trim().split('='));
  const timestamps = fields.filter(([key]) => key === 'ts');
  const digests = fields.filter(([key]) => key === 'v1');
  if (timestamps.length !== 1 || digests.length !== 1 || fields.some(field => field.length !== 2)) return false;
  const ts = timestamps[0][1], digest = digests[0][1];
  if (!/^[0-9]{1,20}$/.test(ts) || !/^[a-fA-F0-9]{64}$/.test(digest)) return false;
  const expected = createHmac('sha256', secret).update(`id:${id};request-id:${requestId};ts:${ts};`).digest();
  return timingSafeEqual(expected, Buffer.from(digest, 'hex'));
}

function appUrl(real: boolean): URL {
  let url: URL;
  try { url = new URL(process.env.APP_URL || ''); }
  catch { throw new AppError('Configure APP_URL para iniciar o pagamento.', 503); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new AppError('APP_URL deve ser a origem pública da aplicação.', 503);
  }
  if (real && (url.protocol !== 'https:' || url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '127.0.0.1' || url.hostname === '[::1]' || /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname))) {
    throw new AppError('O pagamento real exige APP_URL pública com HTTPS.', 503);
  }
  return url;
}

async function providerRequest(path: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Authorization': `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`, 'Content-Type': 'application/json', ...init.headers },
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Provider rejected the request');
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Invalid provider response');
    return result as Record<string, unknown>;
  } catch {
    // Provider bodies can contain credentials or personal data; never forward them.
    throw new AppError('Não foi possível consultar o Mercado Pago. Tente novamente em instantes.', 502);
  }
}

export async function createCheckout(store: StudyStore, userId: string): Promise<{ payment: PaymentView; checkoutUrl: string }> {
  const mode = paymentMode();
  if (mode === 'unavailable') throw new AppError('Pagamento indisponível. A integração ainda não foi configurada.', 503);
  const origin = appUrl(mode === 'mercadopago');
  const payment = store.createPayment(userId, mode);
  const returnUrl = new URL(`/pagamento/${payment.id}`, origin).toString();
  let checkoutUrl = returnUrl;
  if (mode === 'mercadopago') {
    const preference = await providerRequest('/checkout/preferences', { method: 'POST', body: JSON.stringify({
      items: [{ id: 'studygo-premium-30', title: 'StudyGo Premium — 30 dias', quantity: 1, currency_id: 'BRL', unit_price: PREMIUM_AMOUNT }],
      external_reference: payment.id,
      notification_url: new URL('/api/payments/webhook?source_news=webhooks', origin).toString(),
      back_urls: { success: returnUrl, pending: returnUrl, failure: returnUrl },
      auto_return: 'approved',
    }) });
    let providerUrl: URL;
    try { providerUrl = new URL(String(preference.init_point)); }
    catch { throw new AppError('O Mercado Pago não retornou um checkout válido.', 502); }
    if (providerUrl.protocol !== 'https:' || !['www.mercadopago.com.br', 'mercadopago.com.br'].includes(providerUrl.hostname) || providerUrl.username || providerUrl.password) {
      throw new AppError('O Mercado Pago não retornou um checkout válido.', 502);
    }
    checkoutUrl = providerUrl.toString();
  }
  store.setCheckout(payment.id, checkoutUrl);
  return { payment: store.payment(userId, payment.id), checkoutUrl };
}

function providerStatus(status: unknown): PaymentView['status'] {
  switch (status) {
    case 'approved': return 'approved';
    case 'pending': case 'in_process': case 'authorized': case 'in_mediation': return 'pending';
    case 'rejected': return 'rejected';
    case 'cancelled': return 'cancelled';
    case 'refunded': case 'charged_back': return 'refunded';
    default: throw new AppError('Status de pagamento não reconhecido.', 502);
  }
}

export async function processWebhook(store: StudyStore, request: Request): Promise<void> {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!secret || !process.env.MERCADO_PAGO_ACCESS_TOKEN) throw new AppError('Integração de pagamento indisponível.', 503);
  if (!verifyWebhookSignature(request, secret)) throw new AppError('Assinatura de pagamento inválida.', 401);
  const id = new URL(request.url).searchParams.get('data.id')!;
  let body: unknown;
  try { body = await request.json(); }
  catch { throw new AppError('Notificação de pagamento inválida.'); }
  if (!body || typeof body !== 'object' || !('type' in body) || body.type !== 'payment' || !('data' in body) || !body.data || typeof body.data !== 'object' || !('id' in body.data)) {
    throw new AppError('Notificação de pagamento inválida.');
  }
  const bodyId = body.data.id;
  if ((typeof bodyId !== 'string' && (typeof bodyId !== 'number' || !Number.isSafeInteger(bodyId))) || String(bodyId) !== id) {
    throw new AppError('Identificador de pagamento divergente.');
  }
  const provider = await providerRequest(`/v1/payments/${id}`);
  if ((typeof provider.id !== 'string' && (typeof provider.id !== 'number' || !Number.isSafeInteger(provider.id))) || String(provider.id) !== id || typeof provider.external_reference !== 'string') {
    throw new AppError('Referência de pagamento inválida.', 400);
  }
  const payment = store.paymentRow(provider.external_reference);
  if (payment.mode !== 'mercadopago' || provider.currency_id !== 'BRL' || typeof provider.transaction_amount !== 'number' || !Number.isFinite(provider.transaction_amount) || Math.round(provider.transaction_amount * 100) !== Math.round(payment.amount * 100) || Math.abs(provider.transaction_amount - payment.amount) > 0.000001) {
    throw new AppError('Os dados do pagamento não correspondem à compra.', 400);
  }
  const status = providerStatus(provider.status);
  store.settlePayment(payment.id, status, id);
}
