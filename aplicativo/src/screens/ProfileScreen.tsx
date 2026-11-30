import { View } from "react-native";
import { Avatar } from "../components/Avatar";
import { Button, Card, ErrorBox, Gemas, Pill, Screen, s, useLoad } from "../components/ui";
import { Icone, NomeIcone } from "../components/Icones";
import { api } from "../services/api";
import { useGame } from "../services/game";
import { colors } from "../theme";
import { StatsView, UserView } from "../types";
import { LoadingScreen } from "./LoadingScreen";
import { Text } from "../components/Text";

const ICONES: Record<string, NomeIcone> = { flag: "bandeira", flame: "chama", zap: "raio", code: "codigo" };
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const letra = (data: string) => { const [y, m, d] = data.split("-").map(Number); return SEMANA[new Date(y, m - 1, d).getDay()]; };
const data = (v: string | null) => (v ? new Date(v).toLocaleDateString("pt-BR") : "—");

// Perfil: avatar (o robô com o acessório escolhido), estatísticas, semana, conquistas e conta.
export function ProfileScreen({ user, onLogout, onOpenPlans, onOpenSettings, onOpenAvatar, onOpenConquistas }: { user: UserView; onLogout: () => void; onOpenPlans: () => void; onOpenSettings: () => void; onOpenAvatar: () => void; onOpenConquistas: () => void }) {
  const game = useGame();
  const { data: stats, error, loading, reload } = useLoad(() => api<StatsView>("/api/progress"));
  if (loading) return <LoadingScreen />;
  if (error || !stats) return <Screen><ErrorBox message={error || "Não foi possível carregar."} onRetry={reload} /></Screen>;
  const max = Math.max(1, ...stats.activity.map(a => a.xp));
  const tiles: [NomeIcone, string, string][] = [["raio", String(user.xp), "XP total"], ["chama", String(user.streak), "Sequência"], ["livros", `${stats.completedLessons}/${stats.totalLessons}`, "Lições"], ["alvo", `${Math.round(stats.accuracy)}%`, "Precisão"]];
  return (
    <Screen onRefresh={reload}>
      <View style={{ alignItems: "center", marginBottom: 14 }}>
        <View style={{ borderWidth: 4, borderColor: colors.selBorder, borderRadius: 80, padding: 3 }}><Avatar size={128} modo="rosto" /></View>
        <Button title="Editar perfil" icone="lapis" kind="outline" onPress={onOpenAvatar} style={{ marginTop: 12, minHeight: 44, paddingHorizontal: 18 }} />
        <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: "900", color: colors.ink }}>{user.name}</Text>
        <Text style={{ color: colors.muted, marginTop: 2 }}>Nível {user.level}</Text>
        <View style={{ marginTop: 8 }}><Pill>{user.isPremium ? "Premium" : "Plano gratuito"}</Pill></View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        {tiles.map(([icone, valor, nome]) => (
          <View key={nome} accessible accessibilityLabel={`${nome}: ${valor}`} style={{ width: "48%", flexGrow: 1, padding: 14, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: colors.line, backgroundColor: colors.surface }}>
            <Icone nome={icone} cor={colors.ink} tam={26} />
            <Text style={{ fontSize: 24, fontWeight: "900", color: colors.ink, marginTop: 4 }}>{valor}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "700" }}>{nome}</Text>
          </View>
        ))}
      </View>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Últimos 7 dias</Text>
        <View accessible accessibilityLabel={"XP por dia: " + stats.activity.map(a => `${letra(a.date)} ${a.xp}`).join(", ")} style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 140, marginTop: 14 }}>
          {stats.activity.map(dia => (
            <View key={dia.date} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>{dia.xp}</Text>
              <View style={{ width: "55%", height: Math.max(4, Math.round((dia.xp / max) * 90)), backgroundColor: colors.bar, borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 6 }}>{letra(dia.date)}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text accessibilityRole="header" style={[s.h2, { marginVertical: 8 }]}>Conquistas</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        {stats.badges.map(b => (
          <View key={b.id} accessible accessibilityLabel={`${b.title}. ${b.description}. ${b.earned ? "Conquistada" : "Bloqueada"}`} style={{ width: "48%", flexGrow: 1, padding: 14, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: b.earned ? colors.okBorder : colors.line, backgroundColor: b.earned ? colors.okBg : colors.tint, opacity: b.earned ? 1 : 0.85 }}>
            <Icone nome={b.earned ? ICONES[b.icon] ?? "medalhaOuro" : "cadeado"} cor={b.earned ? colors.olive : colors.muted} tam={32} />
            <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 6 }}>{b.title}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 17 }}>{b.description}</Text>
          </View>
        ))}
      </View>

      <Card>
        {([["E-mail", user.email], ["Membro desde", data(user.joinedAt)], ["Plano", user.isPremium ? `Premium até ${data(user.premiumUntil)}` : "Gratuito"], ["Gemas", String(game.gems)]] as const).map(([rotulo, valor], i) => (
          <View key={rotulo} accessible accessibilityLabel={`${rotulo}: ${valor}`} style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <Text style={{ color: colors.muted, fontSize: 14 }}>{rotulo}</Text>
            {rotulo === "Gemas" ? <Gemas valor={valor} tam={18} estilo={{ color: colors.ink, fontWeight: "700", fontSize: 14 }} /> : <Text style={{ color: colors.ink, fontWeight: "700", fontSize: 14, flexShrink: 1, textAlign: "right" }}>{valor}</Text>}
          </View>
        ))}
      </Card>
      <Button title="Minhas conquistas" icone="medalhaOuro" kind="lime" onPress={onOpenConquistas} style={{ marginBottom: 12 }} />
      {!user.isPremium && <Button title="Conhecer o Premium" kind="lime" onPress={onOpenPlans} style={{ marginBottom: 12 }} />}
      <Button title="Configurações" kind="outline" onPress={onOpenSettings} style={{ marginBottom: 12 }} />
      <Button title="Sair da conta" kind="outline" onPress={onLogout} />
    </Screen>
  );
}
