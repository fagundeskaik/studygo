import test from "node:test";
import assert from "node:assert/strict";
import { assertSameOrigin, readBody, sessionToken } from "../lib/http";

test("mutações rejeitam origem externa e aceitam mesma origem", () => {
  assert.throws(() => assertSameOrigin(new Request("http://localhost:3000/api/auth/login", { method: "POST", headers: { origin: "https://attacker.example" } })));
  assert.doesNotThrow(() => assertSameOrigin(new Request("http://localhost:3000/api/auth/login", { method: "POST", headers: { origin: "http://localhost:3000" } })));
});
test("body rejeita formulário, JSON inválido, array e payload excessivo", async () => {
  await assert.rejects(() => readBody(new Request("http://localhost", { method: "POST", body: "hello" })));
  await assert.rejects(() => readBody(new Request("http://localhost", { method: "POST", headers: { "content-type": "application/json" }, body: "{" })));
  await assert.rejects(() => readBody(new Request("http://localhost", { method: "POST", headers: { "content-type": "application/json" }, body: "[]" })));
  await assert.rejects(() => readBody(new Request("http://localhost", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "a".repeat(20000) }) })));
  assert.deepEqual(await readBody(new Request("http://localhost", { method: "POST", headers: { "content-type": "application/json" }, body: '{"name":"Arthur"}' })), { name: "Arthur" });
});
test("cookie de sessão lido sem depender de cookies vizinhos", () => {
  assert.equal(sessionToken(new Request("http://localhost", { headers: { cookie: "theme=dark; studygo_session=abcd; other=x" } })), "abcd");
  assert.equal(sessionToken(new Request("http://localhost")), "");
});
