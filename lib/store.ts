import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { initialize } from "./db";
import { createToken, hashPassword, tokenHash, verifyPassword } from "./auth";
import { tracks, findLesson } from "./content";
import { AppError } from "./errors";
import type { UserView, TrackView, LessonView, StatsView, DashboardView, PaymentView, AnswerResult, CompleteResult } from "./types";

type UserRow = { id: string; name: string; email: string; password_hash: string; xp: number; streak: number; last_activity_day: string | null; created_at: string };
type PaymentRow = { id: string; user_id: string; status: PaymentView["status"]; amount: number; currency: string; mode: PaymentView["mode"]; created_at: string; checkout_url: string | null; applied_at: string | null; provider_id: string | null; premium_until: string | null };
const DAY_MS = 86_400_000;
export const PREMIUM_AMOUNT = 19.9;
export function localDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
function dayDifference(a: string, b: string) { return Math.round((Date.parse(a) - Date.parse(b)) / DAY_MS); }
export function paymentMode(): DashboardView["paymentMode"] {
  if (process.env.MERCADO_PAGO_ACCESS_TOKEN && process.env.MERCADO_PAGO_WEBHOOK_SECRET) return "mercadopago";
  if (process.env.DEMO_PAYMENTS === "true" && process.env.NODE_ENV !== "production") return "demo";
  return "unavailable";
}
function validPassword(password: string) {
  if (typeof password !== "string" || password.length < 8 || password.length > 128) throw new AppError("Use uma senha entre 8 e 128 caracteres.");
}
function emailValue(email: string) {
  if (typeof email !== "string") throw new AppError("Informe um e-mail válido.");
  return email.trim().toLowerCase();
}

export class StudyStore {
  constructor(public db: DatabaseSync, private clock: () => Date = () => new Date()) { initialize(db); }
  private now() { return this.clock().toISOString(); }
  private transaction<T>(action: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try { const result = action(); this.db.exec("COMMIT"); return result; }
    catch (error) { this.db.exec("ROLLBACK"); throw error; }
  }
  private userRow(id: string) {
    const user = this.db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
    if (!user) throw new AppError("Entre na sua conta para continuar.", 401);
    return user;
  }
  private premiumUntil(id: string) {
    const row = this.db.prepare("SELECT MAX(premium_until) AS until FROM payments WHERE user_id = ? AND status = 'approved'").get(id) as { until: string | null };
    return row.until;
  }
  user(id: string): UserView {
    const row = this.userRow(id), until = this.premiumUntil(id);
    const difference = row.last_activity_day ? dayDifference(localDay(this.clock()), row.last_activity_day) : Infinity;
    return { id: row.id, name: row.name, email: row.email, xp: row.xp, level: Math.floor(row.xp / 100) + 1,
      streak: difference <= 1 ? row.streak : 0, isPremium: !!until && until > this.now(), premiumUntil: until, joinedAt: row.created_at };
  }
  register(name: string, email: string, password: string) {
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) throw new AppError("Seu nome deve ter entre 2 e 60 caracteres.");
    const normalized = emailValue(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length > 254) throw new AppError("Informe um e-mail válido.");
    validPassword(password);
    if (this.db.prepare("SELECT id FROM users WHERE email = ?").get(normalized)) throw new AppError("Este e-mail já está cadastrado. Faça login.", 409);
    const id = randomUUID();
    this.db.prepare("INSERT INTO users(id,name,email,password_hash,created_at) VALUES (?,?,?,?,?)").run(id, name.trim(), normalized, hashPassword(password), this.now());
    return this.user(id);
  }
  authenticate(email: string, password: string) {
    if (typeof password !== "string" || password.length > 128) throw new AppError("E-mail ou senha incorretos.", 401);
    const row = this.db.prepare("SELECT * FROM users WHERE email = ?").get(emailValue(email)) as UserRow | undefined;
    // Same scrypt cost for missing users avoids an obvious timing-based account lookup.
    const stored = row?.password_hash || `00000000000000000000000000000000:${"00".repeat(64)}`;
    if (!verifyPassword(password, stored) || !row) throw new AppError("E-mail ou senha incorretos.", 401);
    return this.user(row.id);
  }
  createSession(userId: string) {
    this.userRow(userId);
    const token = createToken();
    this.db.prepare("INSERT INTO sessions VALUES (?,?,?)").run(tokenHash(token), userId, new Date(this.clock().getTime() + 30 * DAY_MS).toISOString());
    return token;
  }
  session(token: string) {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    const row = this.db.prepare("SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?").get(tokenHash(token), this.now()) as { user_id: string } | undefined;
    return row ? this.user(row.user_id) : null;
  }
  deleteSession(token: string) { this.db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash(token)); }
  requestReset(email: string) {
    const row = this.db.prepare("SELECT id FROM users WHERE email = ?").get(emailValue(email)) as { id: string } | undefined;
    if (!row) return null;
    const token = createToken();
    this.transaction(() => {
      this.db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(row.id);
      this.db.prepare("INSERT INTO password_resets VALUES (?,?,?)").run(tokenHash(token), row.id, new Date(this.clock().getTime() + 30 * 60_000).toISOString());
    });
    return token;
  }
  resetPassword(token: string, password: string) {
    validPassword(password);
    const row = this.db.prepare("SELECT user_id FROM password_resets WHERE token_hash = ? AND expires_at > ?").get(tokenHash(token), this.now()) as { user_id: string } | undefined;
    if (!row) throw new AppError("Link inválido ou expirado. Solicite um novo link.");
    const hash = hashPassword(password);
    this.transaction(() => {
      this.db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, row.user_id);
      this.db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(row.user_id);
      this.db.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.user_id);
    });
  }
  rateLimit(bucket: string, limit: number, windowMs: number) {
    const now = this.clock().getTime();
    this.db.prepare("DELETE FROM rate_limits WHERE expires_at <= ?").run(now);
    const row = this.db.prepare("SELECT hits FROM rate_limits WHERE bucket = ?").get(bucket) as { hits: number } | undefined;
    if (row && row.hits >= limit) throw new AppError("Muitas tentativas. Aguarde alguns minutos e tente novamente.", 429);
    this.db.prepare("INSERT INTO rate_limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits = hits + 1").run(bucket, now + windowMs);
  }
  private completed(userId: string) {
    return new Set((this.db.prepare("SELECT lesson_id FROM completions WHERE user_id = ?").all(userId) as { lesson_id: string }[]).map(row => row.lesson_id));
  }
  trackViews(userId: string): TrackView[] {
    const user = this.user(userId), done = this.completed(userId);
    return tracks.map(track => {
      const all = track.modules.flatMap(module => module.lessons);
      return { ...track, totalLessons: all.length, completedLessons: all.filter(lesson => done.has(lesson.id)).length,
        modules: track.modules.map(module => ({ ...module, lessons: module.lessons.map(lesson => {
          const index = all.findIndex(item => item.id === lesson.id), previous = all[index - 1];
          const { theory: _theory, exercises: _exercises, ...summary } = lesson;
          void _theory; void _exercises;
          return { ...summary, completed: done.has(lesson.id), locked: (module.premium && !user.isPremium) || (!!previous && !done.has(previous.id)) };
        }) })) };
    });
  }
  lesson(userId: string, id: string): LessonView {
    const item = findLesson(id);
    if (!item) throw new AppError("Lição não encontrada.", 404);
    const view = this.trackViews(userId).find(track => track.id === item.track.id)!;
    const summary = view.modules.flatMap(module => module.lessons).find(lesson => lesson.id === id)!;
    if (summary.locked) throw new AppError(item.module.premium && !this.user(userId).isPremium ? "Esta lição faz parte do Premium. Conheça os planos." : "Conclua a lição anterior para desbloquear esta etapa.", 403);
    const solved = this.db.prepare("SELECT exercise_id FROM answers WHERE user_id = ? AND lesson_id = ? AND solved = 1").all(userId, id) as { exercise_id: string }[];
    const all = item.track.modules.flatMap(module => module.lessons), index = all.findIndex(lesson => lesson.id === id);
    return { ...item.lesson, trackId: item.track.id, trackTitle: item.track.title, moduleTitle: item.module.title,
      completed: summary.completed, answeredIds: solved.map(row => row.exercise_id), nextLessonId: all[index + 1]?.id ?? null,
      exercises: item.lesson.exercises.map(({ correctIndex: _correctIndex, explanation: _explanation, ...exercise }) => { void _correctIndex; void _explanation; return exercise; }) };
  }
  answer(userId: string, id: string, exerciseId: string, answer: number): AnswerResult {
    this.lesson(userId, id);
    const exercise = findLesson(id)!.lesson.exercises.find(exercise => exercise.id === exerciseId);
    if (!exercise || !Number.isInteger(answer) || answer < 0 || answer >= exercise.options.length) throw new AppError("Escolha uma alternativa válida.");
    const correct = exercise.correctIndex === answer;
    this.db.prepare(`INSERT INTO answers(user_id,lesson_id,exercise_id,solved,attempts,correct_attempts) VALUES (?,?,?,?,1,?)
      ON CONFLICT(user_id,lesson_id,exercise_id) DO UPDATE SET solved = MAX(solved, excluded.solved), attempts = attempts + 1, correct_attempts = correct_attempts + excluded.correct_attempts`).run(userId, id, exerciseId, correct ? 1 : 0, correct ? 1 : 0);
    return { correct, explanation: exercise.explanation, correctIndex: exercise.correctIndex };
  }
  complete(userId: string, id: string): CompleteResult {
    const lesson = this.lesson(userId, id);
    return this.transaction(() => {
      if (this.completed(userId).has(id)) return { user: this.user(userId), xpEarned: 0, alreadyCompleted: true, nextLessonId: lesson.nextLessonId };
      if (lesson.exercises.some(exercise => !lesson.answeredIds.includes(exercise.id))) throw new AppError("Resolva todos os exercícios corretamente antes de concluir.");
      const row = this.userRow(userId), day = localDay(this.clock());
      const difference = row.last_activity_day ? dayDifference(day, row.last_activity_day) : Infinity;
      const streak = difference === 0 ? row.streak : difference === 1 ? row.streak + 1 : 1;
      this.db.prepare("INSERT INTO completions VALUES (?,?,?,?,?)").run(userId, id, lesson.xp, day, this.now());
      this.db.prepare("UPDATE users SET xp = xp + ?, streak = ?, last_activity_day = ? WHERE id = ?").run(lesson.xp, streak, day, userId);
      return { user: this.user(userId), xpEarned: lesson.xp, alreadyCompleted: false, nextLessonId: lesson.nextLessonId };
    });
  }
  // Ranking semanal (XP dos últimos 7 dias). Expõe só "Nome S." e números: nunca e-mail nem id de outras pessoas.
  leaderboard(userId: string) {
    const since = localDay(new Date(this.clock().getTime() - 6 * DAY_MS));
    const rows = this.db.prepare(
      "SELECT u.id AS id, u.name AS name, u.xp AS xp, COALESCE(SUM(c.xp),0) AS week FROM users u LEFT JOIN completions c ON c.user_id = u.id AND c.day >= ? GROUP BY u.id ORDER BY week DESC, u.xp DESC, u.created_at ASC, u.id ASC"
    ).all(since) as { id: string; name: string; xp: number; week: number }[];
    const short = (name: string) => { const parts = name.trim().split(/\s+/); return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0]; };
    const ranked = rows.map((row, index) => ({ rank: index + 1, name: short(row.name), xp: row.xp, week: row.week, me: row.id === userId }));
    return { entries: ranked.slice(0, 20), me: ranked.find(entry => entry.me) ?? null, total: ranked.length };
  }
  stats(userId: string): StatsView {
    const user = this.user(userId), completed = this.completed(userId);
    const aggregate = this.db.prepare("SELECT COALESCE(SUM(attempts),0) AS attempts, COALESCE(SUM(correct_attempts),0) AS correct FROM answers WHERE user_id = ?").get(userId) as { attempts: number; correct: number };
    const daily = this.db.prepare("SELECT day AS date, SUM(xp) AS xp FROM completions WHERE user_id = ? GROUP BY day ORDER BY day").all(userId) as { date: string; xp: number }[];
    const activity = Array.from({ length: 7 }, (_, index) => {
      const day = localDay(new Date(this.clock().getTime() - (6 - index) * DAY_MS));
      return { date: day, xp: daily.find(item => item.date === day)?.xp ?? 0 };
    });
    const logic = tracks.find(track => track.id === "logica")!.modules.flatMap(module => module.lessons);
    return { completedLessons: completed.size, totalLessons: tracks.flatMap(track => track.modules.flatMap(module => module.lessons)).length,
      accuracy: aggregate.attempts ? Math.round(aggregate.correct / aggregate.attempts * 100) : 0, answeredExercises: aggregate.attempts,
      todayXp: activity[6].xp, dailyGoal: 60, activity,
      badges: [
        { id: "first", title: "Primeiro passo", description: "Conclua sua primeira lição", icon: "flag", earned: completed.size > 0 },
        { id: "streak", title: "Em ritmo", description: "Estude por 3 dias consecutivos", icon: "flame", earned: user.streak >= 3 },
        { id: "xp", title: "Mente curiosa", description: "Acumule 100 XP", icon: "zap", earned: user.xp >= 100 },
        { id: "logic", title: "Pensamento lógico", description: "Conclua toda a trilha de lógica", icon: "code", earned: logic.every(lesson => completed.has(lesson.id)) },
      ] };
  }
  dashboard(userId: string): DashboardView {
    const views = this.trackViews(userId);
    return { user: this.user(userId), stats: this.stats(userId), tracks: views, paymentMode: paymentMode(),
      nextLessonId: views.flatMap(track => track.modules.flatMap(module => module.lessons)).find(lesson => !lesson.locked && !lesson.completed)?.id ?? null };
  }
  createPayment(userId: string, mode: PaymentView["mode"]) {
    this.userRow(userId);
    const id = randomUUID();
    this.db.prepare("INSERT INTO payments(id,user_id,amount,mode,created_at) VALUES (?,?,?,?,?)").run(id, userId, PREMIUM_AMOUNT, mode, this.now());
    return this.payment(userId, id);
  }
  paymentRow(id: string) {
    const row = this.db.prepare("SELECT * FROM payments WHERE id = ?").get(id) as PaymentRow | undefined;
    if (!row) throw new AppError("Pagamento não encontrado.", 404);
    return row;
  }
  payment(userId: string, id: string): PaymentView {
    const row = this.paymentRow(id);
    if (row.user_id !== userId) throw new AppError("Pagamento não encontrado.", 404);
    return { id: row.id, status: row.status, amount: row.amount, currency: row.currency, mode: row.mode, createdAt: row.created_at, ...(row.checkout_url ? { checkoutUrl: row.checkout_url } : {}) };
  }
  setCheckout(id: string, url: string) { this.db.prepare("UPDATE payments SET checkout_url = ? WHERE id = ?").run(url, id); }
  private recalculatePremium(userId: string) {
    const purchases = this.db.prepare("SELECT id, applied_at FROM payments WHERE user_id = ? AND status = 'approved' AND applied_at IS NOT NULL ORDER BY applied_at, rowid").all(userId) as { id: string; applied_at: string }[];
    let end = 0;
    // Reflow the entitlement ledger after an estorno; an expired/revoked purchase
    // must not leave its previously stacked days attached to another purchase.
    for (const purchase of purchases) {
      end = Math.max(end, Date.parse(purchase.applied_at)) + 30 * DAY_MS;
      this.db.prepare("UPDATE payments SET premium_until = ? WHERE id = ?").run(new Date(end).toISOString(), purchase.id);
    }
  }
  settlePayment(id: string, status: PaymentView["status"], providerId?: string) {
    return this.transaction(() => {
      const row = this.paymentRow(id);
      if (row.provider_id && providerId && row.provider_id !== providerId) {
        // A failed attempt from the same checkout must not revoke a different
        // approved transaction. Multiple successful purchases need new checkouts.
        if (status !== "approved") return;
        throw new AppError("Pagamento já associado a outra transação.", 409);
      }
      if (row.status === "approved" && (status === "pending" || status === "rejected")) return;
      if (row.applied_at && (row.status === "refunded" || row.status === "cancelled") && status === "approved") return;
      if (status === "approved" && !row.applied_at) {
        this.db.prepare("UPDATE payments SET applied_at = ? WHERE id = ?").run(this.now(), id);
      }
      this.db.prepare("UPDATE payments SET status = ?, provider_id = COALESCE(provider_id, ?) WHERE id = ?").run(status, status === "approved" ? providerId ?? null : null, id);
      this.recalculatePremium(row.user_id);
    });
  }
}
