import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { storage } from "./api";
import { AVATAR_PADRAO, AvatarConfig } from "./avatar";
import { setFeedbackPrefs } from "./feedback";
import { local } from "./local";
import { configurarVoz } from "./voz";

// Estado de "jogo" e personalização guardados NO CELULAR (a API não tem vidas, gemas, missões, loja nem avatar).
export const MAX_LIVES = 5;
const REGEN_MS = 15 * 60 * 1000; // 1 vida a cada 15 minutos
export const DIARIAS = [5, 5, 10, 10, 15, 15, 30]; // recompensa diária: 7 dias, o 7º é o maior

const chaveDia = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function hoje() { return chaveDia(new Date()); }
function ontem() { const d = new Date(); d.setDate(d.getDate() - 1); return chaveDia(d); }

type Daily = { date: string; correct: number; lessons: number };
type GameState = {
  lives: number; gems: number; claimed: string[]; sound: boolean; haptics: boolean; onboarded: boolean; lifeLostAt: number | null;
  daily: Daily; owned: string[]; equipped: string | null;
  avatar: AvatarConfig; usarFoto: boolean; itens: string[];
  robotName: string; textScale: number; autoRead: boolean; speechRate: number; reduceMotion: boolean;
  dailyLast: string; dailyDay: number; lastLevel: number; perfeitas: number;
};
const initial: GameState = {
  lives: MAX_LIVES, gems: 30, claimed: [], sound: true, haptics: true, onboarded: false, lifeLostAt: null,
  daily: { date: "", correct: 0, lessons: 0 }, owned: [], equipped: null,
  avatar: AVATAR_PADRAO, usarFoto: true, itens: [],
  robotName: "Bit", textScale: 1, autoRead: false, speechRate: 1, reduceMotion: false,
  dailyLast: "", dailyDay: 0, lastLevel: 0, perfeitas: 0,
};

// Devolve as vidas que já "nasceram" com o passar do tempo e zera os contadores do dia quando vira a data.
function normalize(state: GameState, now: number): GameState {
  let next = state;
  if (next.daily.date !== hoje()) next = { ...next, daily: { date: hoje(), correct: 0, lessons: 0 } };
  if (next.lives >= MAX_LIVES) return next.lifeLostAt !== null ? { ...next, lifeLostAt: null } : next;
  if (next.lifeLostAt === null) return next;
  const gained = Math.floor((now - next.lifeLostAt) / REGEN_MS);
  if (gained <= 0) return next;
  const lives = Math.min(MAX_LIVES, next.lives + gained);
  return { ...next, lives, lifeLostAt: lives >= MAX_LIVES ? null : next.lifeLostAt + gained * REGEN_MS };
}

type Game = GameState & {
  ready: boolean; msToNextLife: number | null; foto: string | null;
  diariaDisponivel: boolean; diariaProximoDia: number;
  loseLife: () => void; refillLives: () => void;
  addGems: (n: number) => void; spendGems: (n: number) => boolean;
  claim: (id: string, gems: number) => boolean;
  recordAnswer: (correct: boolean) => void; recordLesson: () => void; recordPerfect: () => void;
  buy: (id: string, price: number) => boolean; equip: (id: string | null) => void;
  setSound: (v: boolean) => void; setHaptics: (v: boolean) => void; setOnboarded: (v?: boolean) => void;
  setAvatar: (patch: Partial<AvatarConfig>) => void; setFoto: (uri: string | null) => void; setUsarFoto: (v: boolean) => void; buyItem: (key: string, price: number) => boolean;
  setRobotName: (v: string) => void; setTextScale: (v: number) => void; setAutoRead: (v: boolean) => void; setSpeechRate: (v: number) => void; setReduceMotion: (v: boolean) => void;
  claimDaily: () => number; setLastLevel: (n: number) => void;
};
const Ctx = createContext<Game | null>(null);

export function GameProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [state, setState] = useState<GameState>(initial);
  const [foto, setFotoState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(Date.now());
  const key = userId ? `studygo_game_${userId}` : null;
  const fotoKey = userId ? `studygo_foto_${userId}` : null;

  useEffect(() => {
    setLoaded(false);
    if (!key || !fotoKey) { setState(initial); setFotoState(null); return; }
    (async () => {
      try {
        // Lê do armazenamento novo; se for a primeira vez, aproveita o que já existia no antigo (SecureStore).
        const raw = (await local.get(key)) ?? (await storage.get(key));
        setState(normalize({ ...initial, ...(raw ? JSON.parse(raw) : {}) }, Date.now()));
        setFotoState(await local.get(fotoKey));
      } catch { setState(initial); }
      setLoaded(true);
    })();
  }, [key, fotoKey]);

  useEffect(() => { if (key && loaded) local.set(key, JSON.stringify(state)).catch(() => undefined); }, [state, key, loaded]);
  useEffect(() => {
    if (!fotoKey || !loaded) return;
    (foto ? local.set(fotoKey, foto) : local.del(fotoKey)).catch(() => undefined);
  }, [foto, fotoKey, loaded]);
  useEffect(() => { setFeedbackPrefs({ haptics: state.haptics, sound: state.sound }); }, [state.haptics, state.sound]);
  useEffect(() => { configurarVoz({ autoLer: state.autoRead, velocidade: state.speechRate }); }, [state.autoRead, state.speechRate]);
  useEffect(() => {
    const timer = setInterval(() => { setNow(Date.now()); setState(old => normalize(old, Date.now())); }, 20000);
    return () => clearInterval(timer);
  }, []);

  const loseLife = useCallback(() => setState(old => old.lives <= 0 ? old : { ...old, lives: old.lives - 1, lifeLostAt: old.lifeLostAt ?? Date.now() }), []);
  const refillLives = useCallback(() => setState(old => ({ ...old, lives: MAX_LIVES, lifeLostAt: null })), []);
  const addGems = useCallback((n: number) => setState(old => ({ ...old, gems: old.gems + n })), []);
  const spendGems = useCallback((n: number) => {
    let ok = false;
    setState(old => { if (old.gems >= n) { ok = true; return { ...old, gems: old.gems - n }; } return old; });
    return ok;
  }, []);
  const claim = useCallback((id: string, gems: number) => {
    if (state.claimed.includes(id)) return false;
    setState(old => old.claimed.includes(id) ? old : { ...old, gems: old.gems + gems, claimed: [...old.claimed, id] });
    return true;
  }, [state.claimed]);
  const recordAnswer = useCallback((correct: boolean) => { if (correct) setState(old => { const n = normalize(old, Date.now()); return { ...n, daily: { ...n.daily, correct: n.daily.correct + 1 } }; }); }, []);
  const recordLesson = useCallback(() => setState(old => { const n = normalize(old, Date.now()); return { ...n, daily: { ...n.daily, lessons: n.daily.lessons + 1 } }; }), []);
  const recordPerfect = useCallback(() => setState(old => ({ ...old, perfeitas: old.perfeitas + 1 })), []);
  const buy = useCallback((id: string, price: number) => {
    if (state.owned.includes(id) || state.gems < price) return false;
    setState(old => old.owned.includes(id) || old.gems < price ? old : { ...old, gems: old.gems - price, owned: [...old.owned, id], equipped: id });
    return true;
  }, [state.owned, state.gems]);
  const equip = useCallback((id: string | null) => setState(old => ({ ...old, equipped: id })), []);
  const setAvatar = useCallback((patch: Partial<AvatarConfig>) => setState(old => ({ ...old, avatar: { ...old.avatar, ...patch } })), []);
  const buyItem = useCallback((itemKey: string, price: number) => {
    if (state.itens.includes(itemKey) || state.gems < price) return false;
    setState(old => old.itens.includes(itemKey) || old.gems < price ? old : { ...old, gems: old.gems - price, itens: [...old.itens, itemKey] });
    return true;
  }, [state.itens, state.gems]);
  const setFoto = useCallback((uri: string | null) => { setFotoState(uri); if (uri) setState(old => ({ ...old, usarFoto: true })); }, []);
  const setUsarFoto = useCallback((v: boolean) => setState(old => ({ ...old, usarFoto: v })), []);
  const set = useCallback(<K extends keyof GameState>(k: K, v: GameState[K]) => setState(old => ({ ...old, [k]: v })), []);
  const claimDaily = useCallback(() => {
    if (state.dailyLast === hoje()) return 0;
    const dia = state.dailyLast === ontem() ? (state.dailyDay % 7) + 1 : 1;
    const valor = DIARIAS[dia - 1];
    setState(old => old.dailyLast === hoje() ? old : { ...old, gems: old.gems + valor, dailyLast: hoje(), dailyDay: dia });
    return valor;
  }, [state.dailyLast, state.dailyDay]);

  const msToNextLife = state.lives < MAX_LIVES && state.lifeLostAt !== null ? Math.max(0, state.lifeLostAt + REGEN_MS - now) : null;
  const diariaDisponivel = state.dailyLast !== hoje();
  const diariaProximoDia = state.dailyLast === hoje() ? (state.dailyDay % 7) + 1 : state.dailyLast === ontem() ? (state.dailyDay % 7) + 1 : 1;
  const value = useMemo<Game>(() => ({
    ...state, foto, ready: loaded || !key, msToNextLife, diariaDisponivel, diariaProximoDia,
    loseLife, refillLives, addGems, spendGems, claim, recordAnswer, recordLesson, recordPerfect, buy, equip,
    setSound: v => set("sound", v), setHaptics: v => set("haptics", v), setOnboarded: (v: boolean = true) => set("onboarded", v),
    setAvatar, setFoto, setUsarFoto, buyItem, setRobotName: v => set("robotName", v.slice(0, 14)), setTextScale: v => set("textScale", v),
    setAutoRead: v => set("autoRead", v), setSpeechRate: v => set("speechRate", v), setReduceMotion: v => set("reduceMotion", v),
    claimDaily, setLastLevel: n => set("lastLevel", n),
  }), [state, foto, loaded, key, msToNextLife, diariaDisponivel, diariaProximoDia, loseLife, refillLives, addGems, spendGems, claim, recordAnswer, recordLesson, recordPerfect, buy, equip, setAvatar, setFoto, setUsarFoto, buyItem, set, claimDaily]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const game = useContext(Ctx);
  if (!game) throw new Error("useGame precisa estar dentro de <GameProvider>");
  return game;
}
// Versão que não lança erro fora do provider (usada por componentes básicos como o Text).
export function useGameOptional() { return useContext(Ctx); }
