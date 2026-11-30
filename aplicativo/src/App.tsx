import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Pressable, Text, View, useColorScheme } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { api, loadSession, setToken, setUnauthorizedHandler, storage } from "./src/services/api";
import { GameProvider, useGame } from "./src/services/game";
import { colors, Mode, setPalette, ThemePref } from "./src/theme";
import { rebuildStyles } from "./src/components/ui";
import { TopBar } from "./src/components/TopBar";
import { Transition } from "./src/components/Transition";
import { DashboardView, UserView } from "./src/types";
import { LoginScreen } from "./src/screens/LoginScreen";
import { TrilhaScreen } from "./src/screens/TrilhaScreen";
import { PracticeScreen } from "./src/screens/PracticeScreen";
import { RankingScreen } from "./src/screens/RankingScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { LessonScreen, sairDaLicao } from "./src/screens/LessonScreen";
import { PlansScreen } from "./src/screens/PlansScreen";
import { MissionsScreen } from "./src/screens/MissionsScreen";
import { ShopScreen } from "./src/screens/ShopScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";

type Tab = "learn" | "practice" | "ranking" | "profile";
type Route = { name: "lesson"; id: string } | { name: "plans" } | { name: "missions" } | { name: "shop" } | { name: "settings" };
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "learn", label: "Aprender", icon: "🏠" }, { id: "practice", label: "Praticar", icon: "🏋️" },
  { id: "ranking", label: "Ranking", icon: "🏆" }, { id: "profile", label: "Perfil", icon: "👤" },
];
const TITULOS = { plans: "Planos", missions: "Missões", shop: "Loja", settings: "Configurações" } as const;
const THEME_KEY = "studygo_theme";

// Mostra o onboarding na primeira abertura (o estado "jogo" fica no celular, por usuário).
function Porteiro({ children }: { children: ReactNode }) {
  const game = useGame();
  if (!game.ready) return <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center" }}><ActivityIndicator size="large" color={colors.olive} /></View>;
  if (!game.onboarded) return <OnboardingScreen />;
  return <>{children}</>;
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserView | null>(null);
  const [tab, setTab] = useState<Tab>("learn");
  const [stack, setStack] = useState<Route[]>([]);
  const [unlockedId, setUnlockedId] = useState<string | null>(null);
  const [pref, setPref] = useState<ThemePref>("system");
  const system = useColorScheme();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tema efetivo: troca a paleta antes de renderizar; `key` remonta as telas com as cores novas.
  const mode: Mode = pref === "system" ? (system === "dark" ? "dark" : "light") : pref;
  if (setPalette(mode)) rebuildStyles();

  const changeTheme = useCallback((value: ThemePref) => { setPref(value); storage.set(THEME_KEY, value).catch(() => undefined); }, []);
  const logout = useCallback(async () => {
    try { await api("/api/auth/logout", {}); } catch { /* sessão já inválida */ }
    await setToken(null);
    setUser(null); setStack([]); setTab("learn");
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => { setToken(null); setUser(null); setStack([]); });
    (async () => {
      try { const saved = await storage.get(THEME_KEY); if (saved === "light" || saved === "dark" || saved === "system") setPref(saved); } catch { /* tema do sistema */ }
      try { if (await loadSession()) setUser((await api<DashboardView>("/api/me")).user); } catch { await setToken(null); }
      setBooting(false);
    })();
  }, []);

  const push = (route: Route) => setStack(old => [...old, route]);
  const pop = useCallback(() => setStack(old => old.slice(0, -1)), []);
  const replace = (route: Route) => setStack(old => [...old.slice(0, -1), route]);
  const finishLesson = (next: string | null) => {
    pop(); setUnlockedId(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setUnlockedId(null), 6000);
  };

  const top = stack[stack.length - 1];
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (top?.name === "lesson") { sairDaLicao.current?.(); return true; }
      if (stack.length) { pop(); return true; }
      if (user && tab !== "learn") { setTab("learn"); return true; }
      return false;
    });
    return () => sub.remove();
  }, [top, stack.length, tab, user, pop]);

  if (booting) return <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center" }}><ActivityIndicator size="large" color={colors.olive} /></View>;

  let body: ReactNode;
  if (!user) body = <LoginScreen onLogged={u => { setUser(u); setTab("learn"); }} />;
  else if (top?.name === "lesson") body = <LessonScreen id={top.id} streakBefore={user.streak} onFinish={finishLesson} onClose={pop} onOpenPlans={() => replace({ name: "plans" })} onUser={setUser} />;
  else if (top?.name === "plans") body = <PlansScreen onUser={setUser} />;
  else if (top?.name === "missions") body = <MissionsScreen />;
  else if (top?.name === "shop") body = <ShopScreen />;
  else if (top?.name === "settings") body = <SettingsScreen themePref={pref} onTheme={changeTheme} />;
  else if (tab === "learn") body = <TrilhaScreen onOpenLesson={id => push({ name: "lesson", id })} onOpenPlans={() => push({ name: "plans" })} onUser={setUser} onOpenMissions={() => push({ name: "missions" })} onOpenShop={() => push({ name: "shop" })} unlockedId={unlockedId} />;
  else if (tab === "practice") body = <PracticeScreen onOpenLesson={id => push({ name: "lesson", id })} onGoLearn={() => setTab("learn")} />;
  else if (tab === "ranking") body = <RankingScreen />;
  else body = <ProfileScreen user={user} onLogout={logout} onOpenPlans={() => push({ name: "plans" })} onOpenSettings={() => push({ name: "settings" })} />;

  const chave = top ? `${top.name}-${top.name === "lesson" ? top.id : ""}` : tab;
  const emLicao = top?.name === "lesson";
  const tituloRota = top && top.name !== "lesson" ? TITULOS[top.name] : "";

  return (
    <GameProvider userId={user?.id ?? null}>
      <SafeAreaProvider key={mode}>
        <StatusBar style={mode === "dark" ? "light" : "dark"} />
        {!user ? (
          <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.cream }}>{body}</SafeAreaView>
        ) : (
          <Porteiro>
            <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: emLicao ? colors.cream : colors.surface }}>
              {!stack.length && <TopBar user={user} onOpenShop={() => push({ name: "shop" })} />}
              {stack.length > 0 && !emLicao && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.surface }}>
                  <Pressable onPress={pop} hitSlop={12} accessibilityRole="button" accessibilityLabel="Voltar" style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ color: colors.strong, fontWeight: "800", fontSize: 16 }}>← Voltar</Text></Pressable>
                  <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: "900", color: colors.ink }}>{tituloRota}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}><Transition key={chave}>{body}</Transition></View>
            </SafeAreaView>
            {!stack.length && (
              <SafeAreaView edges={["bottom"]} style={{ backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line }}>
                <View accessibilityRole="tablist" style={{ flexDirection: "row", justifyContent: "space-around", paddingTop: 8, paddingBottom: 6 }}>
                  {TABS.map(item => (
                    <Pressable key={item.id} onPress={() => setTab(item.id)} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected: tab === item.id }}
                      style={{ minWidth: 64, minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: 10, borderRadius: 12, backgroundColor: tab === item.id ? colors.tabOn : "transparent" }}>
                      <Text importantForAccessibility="no" accessibilityElementsHidden style={{ fontSize: 20 }}>{item.icon}</Text>
                      <Text style={{ fontSize: 12, marginTop: 2, color: tab === item.id ? colors.tabOnText : colors.tabOff, fontWeight: tab === item.id ? "800" : "600" }}>{item.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </SafeAreaView>
            )}
          </Porteiro>
        )}
      </SafeAreaProvider>
    </GameProvider>
  );
}
