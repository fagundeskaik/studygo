import { StudyStore, paymentMode } from "./store";
import { AppError } from "./errors";
import { assertSameOrigin, field, isMobileClient, json, readBody, sessionCookie, sessionToken } from "./http";
import { createCheckout, processWebhook } from "./payments";
import { tokenHash } from "./auth";

const GENERIC_RESET = "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";
function throttle(store: StudyStore, request: Request, action: string, email?: string) {
  // Forwarded IPs are only trusted when the deployment explicitly configures a proxy.
  const ip = process.env.TRUST_PROXY === "true" ? request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "shared" : "shared";
  store.rateLimit(`${action}:ip:${ip}`, action === "login" ? 40 : 20, 10 * 60_000);
  if (email) store.rateLimit(`${action}:email:${tokenHash(email.trim().toLowerCase())}`, 8, 10 * 60_000);
}
async function sendReset(email: string, url: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [email], subject: "Redefina sua senha no StudyGo", text: `Use este link para definir sua nova senha: ${url}\nEle expira em 30 minutos. Se você não pediu, ignore este e-mail.` }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new AppError("Não foi possível enviar o e-mail agora. Tente novamente mais tarde.", 503);
}

export async function handleApi(request: Request, segments: string[], store: StudyStore): Promise<Response> {
  try {
    const path = segments.join("/"), method = request.method;
    if (path === "payments/webhook" && method === "POST") {
      await processWebhook(store, request);
      return json({ received: true });
    }
    let body: Record<string, unknown> = {};
    if (method === "POST") { assertSameOrigin(request); body = await readBody(request); }
    if (path === "config" && method === "GET") return json({ paymentMode: paymentMode() });
    if (path === "auth/register" && method === "POST") {
      const name = field(body, "name"), email = field(body, "email"), password = field(body, "password");
      throttle(store, request, "register", email);
      const user = store.register(name, email, password);
      const token = store.createSession(user.id);
      return json(isMobileClient(request) ? { user, token } : { user }, 201, sessionCookie(token));
    }
    if (path === "auth/login" && method === "POST") {
      const email = field(body, "email"), password = field(body, "password");
      throttle(store, request, "login", email);
      const user = store.authenticate(email, password);
      const token = store.createSession(user.id);
      return json(isMobileClient(request) ? { user, token } : { user }, 200, sessionCookie(token));
    }
    if (path === "auth/logout" && method === "POST") {
      store.deleteSession(sessionToken(request));
      return json({ message: "Você saiu da sua conta." }, 200, sessionCookie("", true));
    }
    if (path === "auth/forgot" && method === "POST") {
      const email = field(body, "email");
      throttle(store, request, "forgot", email);
      const demo = process.env.DEMO_EMAIL === "true" && process.env.NODE_ENV !== "production";
      if (!demo && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.APP_URL)) throw new AppError("A recuperação por e-mail ainda não está configurada. Contate o responsável pela plataforma.", 503);
      const token = store.requestReset(email);
      if (!token) return json({ message: GENERIC_RESET });
      const origin = new URL(process.env.APP_URL || request.url).origin;
      const url = `${origin}/redefinir?token=${token}`;
      if (demo) return json({ message: "Demonstração local: use o link abaixo. Nenhum e-mail foi enviado.", demoResetUrl: url });
      await sendReset(email.trim().toLowerCase(), url);
      return json({ message: GENERIC_RESET });
    }
    if (path === "auth/reset" && method === "POST") {
      throttle(store, request, "reset");
      store.resetPassword(field(body, "token"), field(body, "password"));
      return json({ message: "Senha atualizada. Entre com sua nova senha." }, 200, sessionCookie("", true));
    }
    const user = store.session(sessionToken(request));
    if (!user) throw new AppError("Entre na sua conta para continuar.", 401);
    if (path === "me" && method === "GET") return json(store.dashboard(user.id));
    if (path === "tracks" && method === "GET") return json({ tracks: store.trackViews(user.id) });
    if (path === "progress" && method === "GET") return json(store.stats(user.id));
    if (path === "leaderboard" && method === "GET") return json(store.leaderboard(user.id));
    if (segments[0] === "lessons" && segments[1]) {
      const id = segments[1];
      if (segments.length === 2 && method === "GET") return json(store.lesson(user.id, id));
      if (segments.length === 3 && segments[2] === "answer" && method === "POST") {
        if (typeof body.answer !== "number") throw new AppError("Selecione uma alternativa.");
        store.rateLimit(`answer:${user.id}`, 180, 60_000);
        return json(store.answer(user.id, id, field(body, "exerciseId"), body.answer));
      }
      if (segments.length === 3 && segments[2] === "complete" && method === "POST") return json(store.complete(user.id, id));
    }
    if (path === "checkout" && method === "POST") {
      store.rateLimit(`checkout:${user.id}`, 5, 60_000);
      return json(await createCheckout(store, user.id));
    }
    if (path === "payments/demo" && method === "POST") {
      if (paymentMode() !== "demo") throw new AppError("O modo de demonstração está desativado.", 403);
      const id = field(body, "paymentId"), payment = store.payment(user.id, id);
      if (payment.mode !== "demo") throw new AppError("Este pagamento não é uma demonstração.", 403);
      if (body.status !== "approved" && body.status !== "rejected") throw new AppError("Status de demonstração inválido.");
      if (payment.status !== "pending") return json({ payment });
      store.settlePayment(id, body.status);
      return json({ payment: store.payment(user.id, id) });
    }
    if (segments[0] === "payments" && segments.length === 2 && method === "GET") return json({ payment: store.payment(user.id, segments[1]) });
    throw new AppError("Recurso não encontrado.", 404);
  } catch (error) {
    if (error instanceof AppError) return json({ error: error.message }, error.status);
    console.error("StudyGo API:", error instanceof Error ? error.name : "UnexpectedError");
    return json({ error: "Não foi possível concluir esta operação. Tente novamente." }, 500);
  }
}
