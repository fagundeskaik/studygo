import { ReactNode, useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleProp, StyleSheet, TextStyle, View, ViewStyle } from "react-native";
import { colors } from "../theme";
import { feedback } from "../services/feedback";
import { Icone, NomeIcone } from "./Icones";
import { Text } from "./Text";

export function useLoad<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    setError("");
    try { setData(await loader()); }
    catch (e) { setError(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setLoading(false); }
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load };
}

export function Screen({ children, onRefresh }: { children: ReactNode; onRefresh?: () => Promise<void> }) {
  const [refreshing, setRefreshing] = useState(false);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.cream }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl tintColor={colors.olive} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await onRefresh(); setRefreshing(false); }} /> : undefined}
    >{children}</ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({ title, onPress, kind = "dark", disabled, busy, style, icone, gemas }: {
  title: string; onPress: () => void; kind?: "dark" | "lime" | "outline" | "success" | "danger"; disabled?: boolean; busy?: boolean; style?: StyleProp<ViewStyle>;
  icone?: NomeIcone; gemas?: number; // ícone desenhado à esquerda do texto e/ou valor em gemas à direita
}) {
  const off = disabled || busy;
  const fixed = { success: { face: "#2f7a14", edge: "#1f560c" }, danger: { face: "#c0392b", edge: "#8f261b" } } as const;
  const textColor = kind === "dark" ? colors.onPrimary : kind === "lime" ? "#172550" : kind === "outline" ? colors.strong : "#ffffff";
  const face = kind === "dark" ? colors.primary : kind === "lime" ? colors.lime : kind === "outline" ? "transparent" : fixed[kind].face;
  const edge = kind === "dark" ? colors.primaryShade : kind === "lime" ? colors.limeShade : kind === "outline" ? colors.inputBorder : fixed[kind].edge;
  const rotulo = `${title}${gemas !== undefined ? `, ${gemas} gemas` : ""}`;
  return (
    <Pressable
      onPress={() => { feedback.tap(); onPress(); }} disabled={off} hitSlop={6}
      accessibilityRole="button" accessibilityLabel={busy ? `${rotulo}, carregando` : rotulo} accessibilityState={{ disabled: !!off, busy: !!busy }}
      // Efeito 3D: a borda de baixo some e o botão desce 4px ao pressionar (altura total não muda).
      style={({ pressed }) => [s.button, { backgroundColor: face, borderColor: edge, borderWidth: kind === "outline" ? 1 : 0, borderBottomWidth: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 }, off && { opacity: 0.55 }, style]}>
      {busy ? <ActivityIndicator color={textColor} /> : (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {icone ? <Icone nome={icone} cor={textColor} tam={20} /> : null}
          <Text style={[s.buttonText, { color: textColor }]}>{title}</Text>
          {gemas !== undefined ? <><Icone nome="gemaCor" cor={textColor} tam={18} /><Text style={[s.buttonText, { color: textColor }]}>{gemas}</Text></> : null}
        </View>
      )}
    </Pressable>
  );
}

// Valor em gemas com o ícone desenhado (no lugar do emoji de diamante).
export function Gemas({ valor, tam = 16, prefixo, estilo }: { valor: number | string; tam?: number; prefixo?: string; estilo?: StyleProp<TextStyle> }) {
  return (
    <View accessible accessibilityLabel={`${prefixo ? `${prefixo} ` : ""}${valor} gemas`} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {prefixo ? <Text style={estilo}>{prefixo}</Text> : null}
      <Icone nome="gemaCor" cor="#000000" tam={tam} />
      <Text style={estilo}>{valor}</Text>
    </View>
  );
}

export function ProgressBar({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <View style={s.barBg} accessible accessibilityRole="progressbar" accessibilityLabel="Progresso" accessibilityValue={{ min: 0, max: 100, now: pct, text: `${pct}%` }}>
      <View style={[s.barFill, { width: `${pct}%` }]} />
    </View>
  );
}

export function Loading() {
  return <View style={{ padding: 80, alignItems: "center", gap: 14 }} accessibilityLiveRegion="polite"><ActivityIndicator size="large" color={colors.olive} /><Text style={{ color: colors.muted }}>Carregando…</Text></View>;
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={s.error} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Text style={{ color: colors.danger, lineHeight: 20 }}>{message}</Text>
      {onRetry && <Pressable onPress={onRetry} accessibilityRole="button" accessibilityLabel="Tentar novamente" hitSlop={8} style={{ marginTop: 10 }}><Text style={{ color: colors.danger, fontWeight: "700" }}>Tentar novamente</Text></Pressable>}
    </View>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return <View style={s.pill}><Text style={s.pillText}>{children}</Text></View>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={s.eyebrow}>{String(children).toUpperCase()}</Text>;
}

function makeStyles() {
  return StyleSheet.create({
    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 18, marginBottom: 14 },
    button: { minHeight: 52, paddingHorizontal: 22, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    dark: { backgroundColor: colors.primary }, lime: { backgroundColor: colors.lime },
    outline: { borderWidth: 1, borderColor: colors.inputBorder, backgroundColor: "transparent" },
    buttonText: { fontWeight: "700", fontSize: 15 },
    barBg: { height: 6, borderRadius: 6, backgroundColor: colors.track, overflow: "hidden", flex: 1 },
    barFill: { height: "100%", backgroundColor: colors.bar, borderRadius: 6 },
    error: { backgroundColor: colors.dangerBg, padding: 14, borderRadius: 10, marginVertical: 12 },
    pill: { alignSelf: "flex-start", backgroundColor: colors.pillBg, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 8 },
    pillText: { fontSize: 12, color: colors.pillText, fontWeight: "600" },
    eyebrow: { fontSize: 12, letterSpacing: 1.6, fontWeight: "700", color: colors.eyebrow },
    h1: { fontSize: 28, fontWeight: "800", color: colors.ink, letterSpacing: -0.8 },
    h2: { fontSize: 18, fontWeight: "700", color: colors.ink },
    muted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  });
}
// `s` é recriado quando o tema muda (ver App.tsx); os outros arquivos leem sempre o valor atual.
export let s = makeStyles();
export function rebuildStyles() { s = makeStyles(); }
