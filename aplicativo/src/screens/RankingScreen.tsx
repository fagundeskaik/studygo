import { useCallback, useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { Vazio } from "../components/Vazio";
import { Icone, NomeIcone } from "../components/Icones";
import { api, ApiError } from "../services/api";
import { colors } from "../theme";
import { LoadingScreen } from "./LoadingScreen";
import { Text } from "../components/Text";

type Entrada = { rank: number; name: string; xp: number; week: number; me: boolean };
type Ranking = { entries: Entrada[]; me: Entrada | null; total: number };
const LIGAS = [{ min: 700, nome: "Diamante", icone: "gemaCor" as NomeIcone }, { min: 300, nome: "Ouro", icone: "medalhaOuro" as NomeIcone }, { min: 100, nome: "Prata", icone: "medalhaPrata" as NomeIcone }, { min: 0, nome: "Bronze", icone: "medalhaBronze" as NomeIcone }];
const MEDALHAS: NomeIcone[] = ["medalhaOuro", "medalhaPrata", "medalhaBronze"];

// Ranking semanal (XP dos últimos 7 dias). Precisa do endpoint /api/leaderboard; sem ele, mostra aviso amigável.
export function RankingScreen() {
  const [dados, setDados] = useState<Ranking | null>(null);
  const [erro, setErro] = useState("");
  const [indisponivel, setIndisponivel] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const carregar = useCallback(async () => {
    setErro(""); setIndisponivel(false); setCarregando(true);
    try { setDados(await api<Ranking>("/api/leaderboard")); }
    catch (e) { if (e instanceof ApiError && e.status === 404) setIndisponivel(true); else setErro(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setCarregando(false); }
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  if (carregando) return <LoadingScreen />;
  if (erro) return <LoadingScreen error={erro} onRetry={carregar} />;
  if (indisponivel || !dados) {
    return <View style={{ flex: 1, backgroundColor: colors.cream, justifyContent: "center" }}><Vazio estado="pensando" titulo="Ranking indisponível" texto="O servidor ainda não tem o ranking. Atualize o StudyGo com o patch da API e tente de novo." acao="Tentar de novo" onAcao={carregar} /></View>;
  }
  const liga = LIGAS.find(l => (dados.me?.xp ?? 0) >= l.min) ?? LIGAS[3];
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 16, paddingBottom: 40, flexGrow: 1 }}
      data={dados.entries} keyExtractor={e => String(e.rank)} onRefresh={carregar} refreshing={false}
      ListHeaderComponent={
        <View accessible accessibilityLabel={`Liga ${liga.nome}. Você está em ${dados.me?.rank ?? "-"}º lugar entre ${dados.total} estudantes esta semana.`} style={{ alignItems: "center", marginBottom: 16 }}>
          <Icone nome={liga.icone} cor={colors.ink} tam={76} />
          <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: "900", color: colors.ink }}>Liga {liga.nome}</Text>
          <Text style={{ color: colors.muted, marginTop: 4, textAlign: "center", lineHeight: 20 }}>Ranking da semana: soma do XP dos últimos 7 dias.{dados.me ? ` Você está em ${dados.me.rank}º de ${dados.total}.` : ""}</Text>
        </View>
      }
      ListEmptyComponent={<Vazio estado="parado" titulo="Ninguém no ranking ainda" texto="Conclua uma lição para entrar na disputa." />}
      renderItem={({ item }) => (
        <View accessible accessibilityLabel={`${item.rank}º lugar, ${item.me ? "você" : item.name}, ${item.week} XP na semana`}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, padding: 12, marginBottom: 8, borderRadius: 16, borderWidth: 2, borderBottomWidth: item.me ? 5 : 2, borderColor: item.me ? colors.selBorder : colors.line, backgroundColor: item.me ? colors.selBg : colors.surface }}>
          <View style={{ width: 36, alignItems: "center" }}>{item.rank <= 3 ? <Icone nome={MEDALHAS[item.rank - 1]} cor={colors.ink} tam={30} /> : <Text style={{ fontSize: 16, fontWeight: "900", color: colors.ink }}>{item.rank}</Text>}</View>
          <Text style={{ flex: 1, fontWeight: item.me ? "900" : "700", color: colors.ink }}>{item.me ? `${item.name} (você)` : item.name}</Text>
          <Text style={{ fontWeight: "800", color: colors.ink }}>{item.week} XP</Text>
        </View>
      )}
    />
  );
}
