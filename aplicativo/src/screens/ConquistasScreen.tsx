import { Alert, View } from "react-native";
import { Button, Card, ProgressBar, Screen, useLoad } from "../components/ui";
import { Icone, NomeIcone } from "../components/Icones";
import { Text } from "../components/Text";
import { api } from "../services/api";
import { feedback } from "../services/feedback";
import { useGame } from "../services/game";
import { colors } from "../theme";
import { StatsView, UserView } from "../types";
import { LoadingScreen } from "./LoadingScreen";

// Conquistas: metas de longo prazo que pagam gemas. O que importa é estudar, não pagar.
export function ConquistasScreen({ user }: { user: UserView }) {
  const game = useGame();
  const { data: stats, error, loading, reload } = useLoad(() => api<StatsView>("/api/progress"));
  if (loading) return <LoadingScreen />;
  if (error || !stats) return <LoadingScreen error={error || "Não foi possível carregar."} onRetry={reload} />;
  const lista = [
    { id: "primeira", icone: "foguete" as NomeIcone, titulo: "Primeira lição", texto: "Conclua 1 lição", valor: stats.completedLessons, meta: 1, gemas: 10 },
    { id: "cinco", icone: "livros" as NomeIcone, titulo: "Pegando o ritmo", texto: "Conclua 5 lições", valor: stats.completedLessons, meta: 5, gemas: 20 },
    { id: "dez", icone: "capelo" as NomeIcone, titulo: "Estudante dedicado", texto: "Conclua 10 lições", valor: stats.completedLessons, meta: 10, gemas: 40 },
    { id: "vinte", icone: "medalhaOuro" as NomeIcone, titulo: "Mestre das lições", texto: "Conclua 20 lições", valor: stats.completedLessons, meta: 20, gemas: 80 },
    { id: "perfeito", icone: "alvo" as NomeIcone, titulo: "Perfeccionista", texto: "Termine 3 lições sem errar", valor: game.perfeitas, meta: 3, gemas: 25 },
    { id: "ofensiva3", icone: "chama" as NomeIcone, titulo: "Pegando fogo", texto: "Chegue a 3 dias de ofensiva", valor: user.streak, meta: 3, gemas: 15 },
    { id: "ofensiva7", icone: "cometa" as NomeIcone, titulo: "Semana perfeita", texto: "Chegue a 7 dias de ofensiva", valor: user.streak, meta: 7, gemas: 40 },
    { id: "estilo", icone: "paleta" as NomeIcone, titulo: "Cheio de estilo", texto: "Desbloqueie 3 itens do avatar", valor: game.itens.length, meta: 3, gemas: 15 },
    { id: "nivel5", icone: "estrelaCor" as NomeIcone, titulo: "Nível 5", texto: "Chegue ao nível 5", valor: user.level, meta: 5, gemas: 50 },
  ];
  const prontas = lista.filter(c => c.valor >= c.meta && !game.claimed.includes(`conquista-${c.id}`)).length;
  return (
    <Screen onRefresh={reload}>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: "900", color: colors.ink }}>Conquistas</Text>
      <Text style={{ color: colors.muted, marginTop: 4, marginBottom: 14, lineHeight: 20 }}>{prontas > 0 ? `${prontas} recompensa(s) esperando por você!` : "Cada conquista rende gemas para usar na loja e no avatar."}</Text>
      {lista.map(c => {
        const pronta = c.valor >= c.meta, resgatada = game.claimed.includes(`conquista-${c.id}`);
        return (
          <Card key={c.id} style={resgatada ? { opacity: 0.8 } : undefined}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Icone nome={pronta ? c.icone : "cadeado"} cor={colors.muted} tam={38} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800", color: colors.ink, fontSize: 16 }}>{c.titulo}</Text>
                <Text style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>{c.texto}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 }}>
                  <ProgressBar value={Math.min(c.valor, c.meta)} total={c.meta} />
                  <Text style={{ fontSize: 12, fontWeight: "700", color: colors.muted }}>{Math.min(c.valor, c.meta)}/{c.meta}</Text>
                </View>
              </View>
            </View>
            {pronta && <Button title={resgatada ? "Resgatado" : "Resgatar"} icone={resgatada ? "check" : undefined} gemas={resgatada ? undefined : c.gemas} kind={resgatada ? "outline" : "lime"} disabled={resgatada} style={{ marginTop: 12 }}
              onPress={() => { if (game.claim(`conquista-${c.id}`, c.gemas)) { feedback.success(); Alert.alert("Conquista desbloqueada!", `${c.titulo}: você ganhou ${c.gemas} gemas.`); } }} />}
          </Card>
        );
      })}
    </Screen>
  );
}
