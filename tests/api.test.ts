import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { StudyStore } from "../lib/store";
import { handleApi } from "../lib/api";
import { tracks } from "../lib/content";

test("API integra sessão, exercício, progresso, checkout e proteção Premium", async () => {
  process.env.DEMO_PAYMENTS = "true";
  process.env.APP_URL = "http://localhost:3000";
  const db = new DatabaseSync(":memory:"), store = new StudyStore(db);
  let cookie = "";
  const call = (path: string, body?: object) => handleApi(new Request(`http://localhost:3000/api/${path}`, {
    method: body ? "POST" : "GET", headers: { cookie, origin: "http://localhost:3000", "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {})
  }), path.split("/"), store);
  assert.equal((await call("me")).status, 401);
  const registered = await call("auth/register", { name: "Arthur", email: "test@example.com", password: "senha-segura-123" });
  assert.equal(registered.status, 201);
  assert.ok(registered.headers.get("set-cookie")?.includes("HttpOnly"));
  cookie = registered.headers.get("set-cookie")!.split(";")[0];
  assert.equal((await call("me")).status, 200);
  const secret = await call("lessons/tabelas-e-chaves");
  assert.equal(secret.status, 403);
  assert.equal((await call("lessons/primeiros-passos/complete", {})).status, 400);
  for (const exercise of tracks[0].modules[0].lessons[0].exercises) {
    const response = await call("lessons/primeiros-passos/answer", { exerciseId: exercise.id, answer: exercise.correctIndex });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).correct, true);
  }
  const done = await (await call("lessons/primeiros-passos/complete", {})).json();
  assert.equal(done.xpEarned, 30);
  const checkoutResponse = await call("checkout", {});
  assert.equal(checkoutResponse.status, 200);
  const checkout = await checkoutResponse.json();
  assert.equal(checkout.payment.mode, "demo");
  assert.ok(checkout.checkoutUrl.includes("/pagamento/"));
  assert.equal((await call("payments/demo", { paymentId: checkout.payment.id, status: "approved" })).status, 200);
  assert.equal((await call("lessons/tabelas-e-chaves")).status, 200);
  assert.equal((await call("auth/logout", {})).status, 200);
  assert.equal((await call("me")).status, 401);
  db.close();
  delete process.env.DEMO_PAYMENTS;
  delete process.env.APP_URL;
});
test("API rejeita payload adulterado e mutação cross-origin", async () => {
  const db = new DatabaseSync(":memory:"), store = new StudyStore(db);
  const response = await handleApi(new Request("http://localhost:3000/api/auth/register", {
    method: "POST", headers: { origin: "https://evil.example", "content-type": "application/json" }, body: JSON.stringify({ name: "Arthur", email: "x@example.com", password: "senha-segura-123" })
  }), ["auth", "register"], store);
  assert.equal(response.status, 403);
  const invalid = await handleApi(new Request("http://localhost:3000/api/auth/register", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: {}, email: [], password: 99 })
  }), ["auth", "register"], store);
  assert.equal(invalid.status, 400);
  db.close();
});

test("App mobile autentica com Bearer token sem cookie e o site não recebe o token no corpo", async () => {
  const db = new DatabaseSync(":memory:"), store = new StudyStore(db);
  const post = (path: string, body: object, headers: Record<string, string> = {}) => handleApi(new Request(`http://localhost:3000/api/${path}`, {
    method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body)
  }), path.split("/"), store);
  const get = (path: string, headers: Record<string, string> = {}) => handleApi(new Request(`http://localhost:3000/api/${path}`, { headers }), path.split("/"), store);
  const web = await post("auth/register", { name: "Web", email: "web@example.com", password: "senha-segura-123" }, { origin: "http://localhost:3000" });
  assert.equal(web.status, 201);
  assert.equal((await web.json()).token, undefined);
  const mobile = await post("auth/login", { email: "web@example.com", password: "senha-segura-123" }, { "x-client": "mobile" });
  assert.equal(mobile.status, 200);
  const { token } = await mobile.json();
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal((await get("me")).status, 401);
  assert.equal((await get("me", { authorization: `Bearer ${token}` })).status, 200);
  assert.equal((await get("me", { authorization: "Bearer invalido" })).status, 401);
  assert.equal((await post("auth/logout", {}, { authorization: `Bearer ${token}` })).status, 200);
  assert.equal((await get("me", { authorization: `Bearer ${token}` })).status, 401);
  db.close();
});
