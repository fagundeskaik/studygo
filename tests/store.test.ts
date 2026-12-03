import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { StudyStore } from "../lib/store";
import { tracks } from "../lib/content";

function fixture(date = "2026-10-01T15:00:00.000Z") {
  let current = new Date(date);
  const db = new DatabaseSync(":memory:");
  const store = new StudyStore(db, () => current);
  return { store, db, advance(value: string) { current = new Date(value); } };
}
function student(store: StudyStore, email = "arthur@example.com") {
  return store.register("Arthur", email, "senha-segura-123");
}

test("eventos atrasados não reativam um pagamento estornado", () => {
  const { store, db } = fixture();
  const user = student(store);
  const payment = store.createPayment(user.id, "mercadopago");
  for (const status of ["approved", "refunded", "pending", "approved"] as const) {
    store.settlePayment(payment.id, status, "100");
  }
  assert.equal(store.payment(user.id, payment.id).status, "refunded");
  assert.equal(store.user(user.id).isPremium, false);
  db.close();
});
function solve(store: StudyStore, userId: string, lessonId: string) {
  const lesson = tracks.flatMap(t => t.modules.flatMap(m => m.lessons)).find(l => l.id === lessonId)!;
  for (const exercise of lesson.exercises) store.answer(userId, lessonId, exercise.id, exercise.correctIndex);
}

test("cadastro normaliza email e autentica sem expor senha", () => {
  const { store, db } = fixture();
  const user = student(store, "  Arthur@Example.com  ");
  assert.equal(user.email, "arthur@example.com");
  assert.equal(store.authenticate("ARTHUR@example.com", "senha-segura-123").id, user.id);
  assert.ok(!JSON.stringify(user).includes("senha-segura"));
  assert.throws(() => store.authenticate(user.email, "errada"));
  assert.throws(() => student(store));
  db.close();
});
test("senha curta, email inválido e nome vazio são rejeitados", () => {
  const { store, db } = fixture();
  assert.throws(() => store.register("Arthur", "x", "senha-segura-123"));
  assert.throws(() => store.register("Arthur", "a@b.com", "123"));
  assert.throws(() => store.register(" ", "a@b.com", "senha-segura-123"));
  db.close();
});
test("sessão expira e logout revoga acesso", () => {
  const { store, advance, db } = fixture();
  const user = student(store);
  const token = store.createSession(user.id);
  assert.equal(store.session(token)?.id, user.id);
  store.deleteSession(token);
  assert.equal(store.session(token), null);
  const next = store.createSession(user.id);
  advance("2026-11-10T15:00:00Z");
  assert.equal(store.session(next), null);
  db.close();
});
test("conteúdo público não revela gabarito e progresso é isolado", () => {
  const { store, db } = fixture();
  const a = student(store);
  const b = student(store, "other@example.com");
  const view = store.lesson(a.id, "primeiros-passos");
  assert.equal("correctIndex" in view.exercises[0], false);
  assert.equal("explanation" in view.exercises[0], false);
  solve(store, a.id, "primeiros-passos");
  store.complete(a.id, "primeiros-passos");
  assert.equal(store.dashboard(b.id).stats.completedLessons, 0);
  db.close();
});
test("conclusão exige respostas corretas, persistindo XP uma única vez", () => {
  const { store, db } = fixture();
  const user = student(store);
  assert.throws(() => store.complete(user.id, "primeiros-passos"));
  const first = tracks[0].modules[0].lessons[0].exercises[0];
  const result = store.answer(user.id, "primeiros-passos", first.id, (first.correctIndex + 1) % 4);
  assert.equal(result.correct, false);
  assert.ok(result.explanation.length > 10);
  assert.throws(() => store.complete(user.id, "primeiros-passos"));
  solve(store, user.id, "primeiros-passos");
  const complete = store.complete(user.id, "primeiros-passos");
  assert.equal(complete.xpEarned, 30);
  assert.equal(complete.user.streak, 1);
  const repeated = store.complete(user.id, "primeiros-passos");
  assert.equal(repeated.xpEarned, 0);
  assert.equal(repeated.alreadyCompleted, true);
  assert.equal(repeated.user.xp, 30);
  assert.equal(store.dashboard(user.id).stats.completedLessons, 1);
  db.close();
});
test("não permite pular sequência nem enviar respostas fora do exercício", () => {
  const { store, db } = fixture();
  const user = student(store);
  const second = tracks[0].modules[0].lessons[1].id;
  assert.throws(() => store.lesson(user.id, second));
  assert.throws(() => store.answer(user.id, "primeiros-passos", "fake", 0));
  assert.throws(() => store.answer(user.id, "primeiros-passos", tracks[0].modules[0].lessons[0].exercises[0].id, 9));
  db.close();
});
test("streak usa dias consecutivos de São Paulo e não aumenta duas vezes no mesmo dia", () => {
  const { store, advance, db } = fixture("2026-10-01T23:00:00Z");
  const user = student(store);
  const lessons = tracks[0].modules.flatMap(m => m.lessons);
  solve(store, user.id, lessons[0].id); store.complete(user.id, lessons[0].id);
  advance("2026-10-02T01:00:00Z"); // Ainda 1º de outubro em São Paulo.
  solve(store, user.id, lessons[1].id);
  assert.equal(store.complete(user.id, lessons[1].id).user.streak, 1);
  advance("2026-10-02T15:00:00Z");
  solve(store, user.id, lessons[2].id);
  assert.equal(store.complete(user.id, lessons[2].id).user.streak, 2);
  advance("2026-10-05T15:00:00Z");
  assert.equal(store.dashboard(user.id).user.streak, 0);
  solve(store, user.id, lessons[3].id);
  assert.equal(store.complete(user.id, lessons[3].id).user.streak, 1);
  db.close();
});
test("Premium exige pagamento aprovado, é idempotente e expira", () => {
  const { store, advance, db } = fixture();
  const user = student(store);
  const premium = tracks[1].modules[0].lessons[0].id;
  assert.throws(() => store.lesson(user.id, premium));
  const payment = store.createPayment(user.id, "demo");
  assert.equal(payment.amount, 19.9);
  assert.equal(store.dashboard(user.id).user.isPremium, false);
  store.settlePayment(payment.id, "approved");
  const until = store.dashboard(user.id).user.premiumUntil;
  assert.equal(store.lesson(user.id, premium).id, premium);
  advance("2026-10-02T15:00:00Z");
  store.settlePayment(payment.id, "approved");
  assert.equal(store.dashboard(user.id).user.premiumUntil, until);
  advance("2026-11-02T15:00:00Z");
  assert.equal(store.dashboard(user.id).user.isPremium, false);
  assert.throws(() => store.lesson(user.id, premium));
  db.close();
});
test("pagamento rejeitado não libera Premium e pagamento de outro usuário é oculto", () => {
  const { store, db } = fixture();
  const a = student(store), b = student(store, "b@example.com");
  const payment = store.createPayment(a.id, "demo");
  assert.throws(() => store.payment(b.id, payment.id));
  store.settlePayment(payment.id, "rejected");
  assert.equal(store.dashboard(a.id).user.isPremium, false);
  db.close();
});
test("token de recuperação expira, só funciona uma vez e revoga sessões", () => {
  const { store, advance, db } = fixture();
  const user = student(store);
  const session = store.createSession(user.id);
  const token = store.requestReset(user.email)!;
  assert.throws(() => store.resetPassword("invalid", "nova-senha-123"));
  store.resetPassword(token, "nova-senha-123");
  assert.equal(store.session(session), null);
  assert.equal(store.authenticate(user.email, "nova-senha-123").id, user.id);
  assert.throws(() => store.resetPassword(token, "outra-senha-123"));
  const expired = store.requestReset(user.email)!;
  advance("2026-10-01T16:00:00Z");
  assert.throws(() => store.resetPassword(expired, "outra-senha-123"));
  assert.equal(store.requestReset("missing@example.com"), null);
  db.close();
});

test("estorno da primeira compra remove seus dias de uma renovação acumulada", () => {
  const { store, db } = fixture();
  const user = student(store);
  const first = store.createPayment(user.id, "mercadopago");
  const second = store.createPayment(user.id, "mercadopago");
  store.settlePayment(first.id, "approved", "100");
  store.settlePayment(second.id, "approved", "200");
  assert.equal(store.user(user.id).premiumUntil, "2026-11-30T15:00:00.000Z");
  store.settlePayment(first.id, "refunded", "100");
  assert.equal(store.user(user.id).premiumUntil, "2026-10-31T15:00:00.000Z");
  store.settlePayment(second.id, "refunded", "200");
  assert.equal(store.user(user.id).isPremium, false);
  db.close();
});
test("tentativa rejeitada não bloqueia aprovação de nova transação no mesmo checkout", () => {
  const { store, db } = fixture();
  const user = student(store);
  const payment = store.createPayment(user.id, "mercadopago");
  store.settlePayment(payment.id, "rejected", "100");
  store.settlePayment(payment.id, "approved", "200");
  assert.equal(store.user(user.id).isPremium, true);
  assert.equal(store.paymentRow(payment.id).provider_id, "200");
  store.settlePayment(payment.id, "rejected", "100");
  store.settlePayment(payment.id, "refunded", "100");
  assert.equal(store.payment(user.id, payment.id).status, "approved");
  store.settlePayment(payment.id, "refunded", "200");
  assert.equal(store.user(user.id).isPremium, false);
  db.close();
});

test("ranking semanal ordena por XP, abrevia nomes, marca o próprio usuário e não vaza dados", () => {
  const { store, db } = fixture();
  const ana = store.register("Ana Souza Lima", "ana@example.com", "senha-segura-123");
  const bruno = store.register("Bruno", "bruno@example.com", "senha-segura-123");
  const lessons = tracks.find(track => track.id === "logica")!.modules[0].lessons;
  solve(store, ana.id, lessons[0].id); store.complete(ana.id, lessons[0].id);
  solve(store, ana.id, lessons[1].id); store.complete(ana.id, lessons[1].id);
  solve(store, bruno.id, lessons[0].id); store.complete(bruno.id, lessons[0].id);
  const board = store.leaderboard(bruno.id);
  assert.equal(board.entries[0].name, "Ana L.");
  assert.equal(board.entries[0].me, false);
  assert.equal(board.entries[1].name, "Bruno");
  assert.equal(board.me?.rank, 2);
  assert.ok(board.entries[0].week > board.entries[1].week);
  assert.ok(!JSON.stringify(board).includes("example.com") && !JSON.stringify(board).includes(ana.id));
  db.close();
});
