import { AppError } from "./errors";

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = new URL(process.env.APP_URL || request.url).origin;
  if ((origin && origin !== expected) || request.headers.get("sec-fetch-site") === "cross-site") throw new AppError("Esta operação precisa ser feita no StudyGo.", 403);
}
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new AppError("Envie os dados em JSON.", 415);
  const max = 16_384;
  if (Number(request.headers.get("content-length")) > max) throw new AppError("Dados enviados excedem o limite.", 413);
  const reader = request.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let text = "", size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); throw new AppError("Dados enviados excedem o limite.", 413); }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  try {
    const data: unknown = JSON.parse(text || "{}");
    if (!data || Array.isArray(data) || typeof data !== "object") throw new Error();
    return data as Record<string, unknown>;
  } catch { throw new AppError("Os dados enviados são inválidos."); }
}
export function field(body: Record<string, unknown>, key: string) {
  const value = body[key];
  if (typeof value !== "string") throw new AppError("Verifique os campos do formulário.");
  return value;
}
export function isMobileClient(request: Request) {
  return request.headers.get("x-client") === "mobile";
}
export function sessionToken(request: Request) {
  // App nativo envia o token no cabeçalho Authorization; o site continua usando o cookie HttpOnly.
  const bearer = request.headers.get("authorization")?.match(/^Bearer\s+([A-Za-z0-9]+)$/i)?.[1];
  if (bearer) return bearer;
  return request.headers.get("cookie")?.split(";").map(part => part.trim()).find(part => part.startsWith("studygo_session="))?.slice("studygo_session=".length) || "";
}
export function sessionCookie(token: string, clear = false) {
  return `studygo_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear ? 0 : 30 * 86400}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}
export function json(data: unknown, status = 200, cookie?: string) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...(cookie ? { "Set-Cookie": cookie } : {}) } });
}
