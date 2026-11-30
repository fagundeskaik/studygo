import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// No celular usa o armazenamento seguro; no navegador (só para visualizar) usa localStorage.
const web = Platform.OS === "web";
const ls = () => (globalThis as unknown as { localStorage: Storage }).localStorage;
export const storage = {
  get: async (key: string) => (web ? ls().getItem(key) : SecureStore.getItemAsync(key)),
  set: async (key: string, value: string) => { if (web) ls().setItem(key, value); else await SecureStore.setItemAsync(key, value); },
  del: async (key: string) => { if (web) ls().removeItem(key); else await SecureStore.deleteItemAsync(key); },
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

const TOKEN_KEY = "studygo_token";
const URL_KEY = "studygo_api_url";
const DEFAULT_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

let baseUrl = DEFAULT_URL;
let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

function normalize(url: string) {
  let value = url.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(value)) value = `http://${value}`;
  return value;
}

export async function loadSession() {
  baseUrl = (await storage.get(URL_KEY)) || DEFAULT_URL;
  token = await storage.get(TOKEN_KEY);
  return token;
}
export function getBaseUrl() { return baseUrl; }
export async function setBaseUrl(url: string) {
  baseUrl = normalize(url);
  await storage.set(URL_KEY, baseUrl);
}
export async function setToken(value: string | null) {
  token = value;
  if (value) await storage.set(TOKEN_KEY, value);
  else await storage.del(TOKEN_KEY);
}
export function setUnauthorizedHandler(handler: () => void) { onUnauthorized = handler; }

// Sem corpo = GET. Com corpo (mesmo {}) = POST em JSON, como a API do StudyGo exige.
export async function api<T>(path: string, body?: object): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json", "X-Client": "mobile" };
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined, signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new ApiError("O servidor demorou para responder. Tente de novo.", 0);
    throw new ApiError(`Não foi possível conectar ao servidor (${baseUrl}). Confira o endereço e a conexão.`, 0);
  } finally {
    clearTimeout(timer);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/api/auth/")) onUnauthorized?.();
    throw new ApiError((data as { error?: string }).error || "Não foi possível concluir esta operação.", response.status);
  }
  return data as T;
}
