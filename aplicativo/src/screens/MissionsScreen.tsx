import { Alert, View } from "react-native";
import { Button, Card, ProgressBar, Screen, useLoad } from "../components/ui";
import { Mascote } from "../components/Mascote";
import { Icone } from "../components/Icones";
import { api } from "../services/api";
import { MISSOES } from "../services/catalog";
import { feedback } from "../services/feedback";
import { hoje, useGame } from "../services/game";
import { colors } from "../theme";
import { DashboardView } from "../types";
import { LoadingScreen } from "./LoadingScreen";
import { Text } from "../components/Text";

// Missões diárias: o XP vem do servidor; lições e acertos do dia são contados no celular.
export function MissionsScreen() {
  const game = useGame();
  const { data, error, loading, reload } = useLoad(() => api<DashboardView>("/api/me"));
  if (loading) return <LoadingScreen />;
  if (error || !data) return <LoadingScreen error={error || "Não foi possível carregar."} onRetry={reload} />;
  const valores: Record<string, number> = { xp: data.stats.todayXp, licao: game.daily.lessons, acertos: game.daily.correct };
  const feitas = MISSOES.filter(m => valores[m.id] >= m.meta).length;
  return (
    <Screen onRefresh={reload}>
      <View style={{ alignItems: "center", marginBottom: 12 }}>
        <Mascote estado={feitas === MISSOES.length ? "animado" : "feliz"} size={120} />
        <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: "900", color: colors.ink }}>Missões de hoje</Text>
        <Text style={{ color: colors.muted, marginTop: 4 }}>{feitas} de {MISSOES.length} concluídas · renovam à meia-noite</Text>
      </View>
      {MISSOES.map(m => {
        const atual = Math.min(valores[m.id], m.meta), pronta = valores[m.id] >= m.meta;
        const chave = `missao-${hoje()}-${m.id}`, resgatada = game.claimed.includes(chave);
        return (
          <Card key={m.id}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Icone nome={m.icone} cor={colors.ink} tam={34} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800", color: colors.ink, fontSize: 16 }}>{m.titulo}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 }}>
                  <ProgressBar value={atual} total={m.meta} />
                  <Text style={{ fontSize: 12, fontWeight: "700", color: colors.muted }}>{atual}/{m.meta}</Text>
                </View>
              </View>
            </View>
            <Button title={resgatada ? "Resgatado" : pronta ? "Resgatar" : "Recompensa"} icone={resgatada ? "check" : undefined} gemas={resgatada ? undefined : m.gemas} kind={pronta && !resgatada ? "lime" : "outline"} disabled={!pronta || resgatada} style={{ marginTop: 14 }}
              onPress={() => { if (game.claim(chave, m.gemas)) { feedback.success(); Alert.alert("Missão cumprida!", `Você ganhou ${m.gemas} gemas.`); } }} />
          </Card>
        );
      })}
    </Screen>
  );
}
