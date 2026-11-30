import test from 'node:test';
import type { TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { StudyStore } from '../lib/store';
import { createCheckout, processWebhook, verifyWebhookSignature } from '../lib/payments';

const secret = 'test-webhook-secret';
const environments = new WeakMap<TestContext, Map<string, string | undefined>>();
function env(t: TestContext, name: string, value: string) {
  let original = environments.get(t);
  if (!original) {
    original = new Map(); environments.set(t, original);
    t.after(() => { for (const [key, stored] of original!) { if (stored === undefined) delete process.env[key]; else process.env[key] = stored; } });
  }
  if (!original.has(name)) original.set(name, process.env[name]);
  process.env[name] = value;
}
function webhook(id = '123', bodyId: string | number = id, signature?: string) {
  const ts = '1700000000', requestId = 'request-123';
  const digest = createHmac('sha256', secret).update(`id:${id};request-id:${requestId};ts:${ts};`).digest('hex');
  return new Request(`https://study.example/api/payments/webhook?data.id=${id}`, { method: 'POST', headers: { 'x-signature': signature ?? `ts=${ts},v1=${digest}`, 'x-request-id': requestId, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'payment', data: { id: bodyId } }) });
}
function setup(t: TestContext) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const store = new StudyStore(db, () => new Date('2026-10-01T12:00:00Z'));
  const user = store.register('Aluno Teste', 'pagamento@example.com', 'senha-segura');
  return { store, user };
}
function realEnv(t: TestContext) {
  env(t, 'APP_URL', 'https://study.example');
  env(t, 'MERCADO_PAGO_ACCESS_TOKEN', 'test-access-token');
  env(t, 'MERCADO_PAGO_WEBHOOK_SECRET', secret);
}

test('signature validates the documented manifest and rejects tampering or missing fields', () => {
  assert.equal(verifyWebhookSignature(webhook(), secret), true);
  assert.equal(verifyWebhookSignature(webhook('124', '124', webhook().headers.get('x-signature')!), secret), false);
  assert.equal(verifyWebhookSignature(webhook(), 'wrong'), false);
  assert.equal(verifyWebhookSignature(webhook('123', '123', 'ts=1,v1=bad'), secret), false);
  assert.equal(verifyWebhookSignature(new Request('https://study.example/?data.id=123'), secret), false);
  assert.equal(verifyWebhookSignature(webhook('123', '123', 'ts=1,ts=2,v1=' + 'a'.repeat(64)), secret), false);
});

test('demo checkout is explicit, absolute, never calls provider and is blocked in production', async t => {
  env(t, 'NODE_ENV', 'test'); env(t, 'DEMO_PAYMENTS', 'true'); env(t, 'APP_URL', 'http://localhost:3000');
  env(t, 'MERCADO_PAGO_ACCESS_TOKEN', ''); env(t, 'MERCADO_PAGO_WEBHOOK_SECRET', '');
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not call'); });
  const { store, user } = setup(t);
  const checkout = await createCheckout(store, user.id);
  assert.equal(checkout.payment.mode, 'demo');
  assert.equal(checkout.checkoutUrl, `http://localhost:3000/pagamento/${checkout.payment.id}`);
  assert.equal(store.payment(user.id, checkout.payment.id).checkoutUrl, checkout.checkoutUrl);
  assert.equal(user.isPremium, false);
  env(t, 'NODE_ENV', 'production');
  await assert.rejects(createCheckout(store, user.id), /indisponível/i);
});

test('real checkout sends canonical amount, reference, return URLs and bearer credentials', async t => {
  realEnv(t);
  const { store, user } = setup(t);
  let submitted: Record<string, unknown> | undefined;
  t.mock.method(globalThis, 'fetch', async (url: string | URL | Request, options?: RequestInit) => {
    assert.equal(url, 'https://api.mercadopago.com/checkout/preferences');
    assert.equal(options?.method, 'POST');
    assert.equal(new Headers(options?.headers).get('authorization'), 'Bearer test-access-token');
    assert.ok(options?.signal);
    submitted = JSON.parse(options?.body as string);
    return Response.json({ init_point: 'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=123' });
  });
  const result = await createCheckout(store, user.id);
  assert.equal(submitted?.external_reference, result.payment.id);
  assert.deepEqual(submitted?.items, [{ id: 'studygo-premium-30', title: 'StudyGo Premium — 30 dias', quantity: 1, currency_id: 'BRL', unit_price: 19.9 }]);
  assert.equal(submitted?.notification_url, 'https://study.example/api/payments/webhook?source_news=webhooks');
  assert.deepEqual(submitted?.back_urls, { success: `https://study.example/pagamento/${result.payment.id}`, pending: `https://study.example/pagamento/${result.payment.id}`, failure: `https://study.example/pagamento/${result.payment.id}` });
  assert.equal(store.user(user.id).isPremium, false);
  assert.equal(result.payment.checkoutUrl, result.checkoutUrl);
});

test('real checkout rejects unsafe configuration and provider errors without granting access', async t => {
  realEnv(t); const { store, user } = setup(t);
  env(t, 'APP_URL', 'http://localhost:3000');
  await assert.rejects(createCheckout(store, user.id), /HTTPS/i);
  env(t, 'APP_URL', 'https://study.example');
  t.mock.method(globalThis, 'fetch', async () => new Response('provider secret detail', { status: 500 }));
  await assert.rejects(createCheckout(store, user.id), /Mercado Pago/i);
  assert.equal(store.user(user.id).isPremium, false);
});

test('authenticated webhook verifies API data, grants once and revokes on refund', async t => {
  realEnv(t); const { store, user } = setup(t); const payment = store.createPayment(user.id, 'mercadopago');
  let status = 'approved';
  t.mock.method(globalThis, 'fetch', async (url: string | URL | Request, options?: RequestInit) => {
    assert.equal(url, 'https://api.mercadopago.com/v1/payments/123');
    assert.equal(new Headers(options?.headers).get('authorization'), 'Bearer test-access-token');
    return Response.json({ id: 123, external_reference: payment.id, transaction_amount: 19.9, currency_id: 'BRL', status });
  });
  await processWebhook(store, webhook());
  assert.equal(store.user(user.id).isPremium, true);
  const until = store.user(user.id).premiumUntil;
  assert.equal(until, '2026-10-31T12:00:00.000Z');
  await processWebhook(store, webhook());
  assert.equal(store.user(user.id).premiumUntil, until);
  status = 'charged_back'; await processWebhook(store, webhook());
  assert.equal(store.payment(user.id, payment.id).status, 'refunded');
  assert.equal(store.user(user.id).isPremium, false);
});

test('webhook rejects body/query mismatch before fetch and invalid provider values before mutation', async t => {
  realEnv(t); const { store, user } = setup(t); const payment = store.createPayment(user.id, 'mercadopago');
  let calls = 0;
  let data: Record<string, unknown> = { id: 123, external_reference: payment.id, transaction_amount: 19.9, currency_id: 'BRL', status: 'approved' };
  t.mock.method(globalThis, 'fetch', async () => { calls++; return Response.json(data); });
  await assert.rejects(processWebhook(store, webhook('123', '124')));
  await assert.rejects(processWebhook(store, webhook('123', '123', 'ts=1,v1=bad')));
  assert.equal(calls, 0);
  for (const override of [{ transaction_amount: 1 }, { currency_id: 'USD' }, { id: 999 }, { external_reference: 'unknown' }, { status: 'mysterious' }]) {
    data = { id: 123, external_reference: payment.id, transaction_amount: 19.9, currency_id: 'BRL', status: 'approved', ...override };
    await assert.rejects(processWebhook(store, webhook()));
    assert.equal(store.user(user.id).isPremium, false);
    assert.equal(store.payment(user.id, payment.id).status, 'pending');
  }
  const demo = store.createPayment(user.id, 'demo');
  data = { ...data, external_reference: demo.id, status: 'approved' };
  await assert.rejects(processWebhook(store, webhook()));
  assert.equal(store.payment(user.id, demo.id).status, 'pending');
});

test('rejected and pending provider states never grant premium', async t => {
  realEnv(t); const { store, user } = setup(t); const payment = store.createPayment(user.id, 'mercadopago');
  let status = 'in_process';
  t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 123, external_reference: payment.id, transaction_amount: 19.9, currency_id: 'BRL', status }));
  await processWebhook(store, webhook());
  assert.equal(store.payment(user.id, payment.id).status, 'pending');
  status = 'rejected'; await processWebhook(store, webhook());
  assert.equal(store.payment(user.id, payment.id).status, 'rejected');
  assert.equal(store.user(user.id).isPremium, false);
});
