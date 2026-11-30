import { useMemo } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Vazio } from "../components/Vazio";
import { Icone } from "../components/Icones";
import { Button, Card, useLoad } from "../components/ui";
import { api } from "../services/api";
import { feedback } from "../services/feedback";
import { colors } from "../theme";
import { DashboardView } from "../types";
import { LoadingScreen } from "./LoadingScreen";
import { Text } from "../components/Text";

// Praticar: revisar lições já concluídas (não gasta vidas).
export function PracticeScreen({ onOpenLesson, onGoLearn }: { onOpenLesson: (id: string) => void; onGoLearn: () => void }) {
  const { data, error, loading, reload } = useLoad(() => api<DashboardView>("/api/me"));
  const feitas = useMemo(() => (data?.tracks ?? []).flatMap(t => t.modules.flatMap(m => m.lessons.filter(l => l.completed).map(l => ({ ...l, trilha: t.title })))), [data]);
  if (loading) return <LoadingScreen />;
  if (error || !data) return <LoadingScreen error={error || "Não foi possível carregar."} onRetry={reload} />;
  const sortear = () => { if (feitas.length) { feedback.tap(); onOpenLesson(feitas[Math.floor(Math.random() * feitas.length)].id); } };
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 16, paddingBottom: 40, flexGrow: 1 }}
      data={feitas} keyExtractor={l => l.id} onRefresh={reload} refreshing={false}
      ListHeaderComponent={feitas.length ? (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: "900", color: colors.ink }}>Praticar</Text>
          <Text style={{ color: colors.muted, marginTop: 4, marginBottom: 14, lineHeight: 20 }}>Revise o que você já aprendeu. Aqui você não perde vidas.</Text>
          <Card style={{ backgroundColor: colors.tint }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Icone nome="dado" cor={colors.olive} tam={24} /><Text style={{ fontWeight: "800", color: colors.ink, fontSize: 17 }}>Revisão rápida</Text></View>
            <Text style={{ color: colors.body, marginTop: 6, marginBottom: 14, lineHeight: 20 }}>Sorteamos uma lição concluída para você revisar.</Text>
            <Button title="Começar revisão" kind="lime" onPress={sortear} />
          </Card>
          <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 6, marginBottom: 8, fontSize: 16 }}>Lições concluídas</Text>
        </>
      ) : null}
      ListEmptyComponent={<Vazio estado="parado" titulo="Nada para revisar ainda" texto="Conclua sua primeira lição e ela aparece aqui para você praticar quando quiser." acao="Ir para as lições" onAcao={onGoLearn} />}
      renderItem={({ item }) => (
        <Pressable onPress={() => { feedback.tap(); onOpenLesson(item.id); }} accessibilityRole="button" accessibilityLabel={`Revisar ${item.title}, ${item.trilha}`}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, padding: 14, marginBottom: 10, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: colors.inputBorder, backgroundColor: colors.surface }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.numDoneBg, alignItems: "center", justifyContent: "center" }}><Icone nome="check" cor={colors.doneText} tam={20} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700", color: colors.ink }}>{item.title}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.trilha} · {item.minutes} min</Text>
          </View>
          <Text style={{ color: colors.olive, fontWeight: "800" }}>Revisar</Text>
        </Pressable>
      )}
    />
  );
}
