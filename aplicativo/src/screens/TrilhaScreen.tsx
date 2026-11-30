import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Animated, Easing, Pressable, ScrollView, View } from "react-native";
import { api } from "../services/api";
import { unitColors } from "../theme";
import { feedback } from "../services/feedback";
import { DIARIAS, useGame } from "../services/game";
import { Mascote, EstadoMascote } from "../components/Mascote";
import { useReduceMotion, useSlow } from "../hooks/motion";
import { colors } from "../theme";
import { DashboardView, LessonSummary, UserView } from "../types";
import { Button, Card, ProgressBar, s, useLoad } from "../components/ui";
import { LoadingScreen } from "./LoadingScreen";
import { Icone, NomeIcone } from "../components/Icones";
import { Text } from "../components/Text";

// Ícone de cada lição, escolhido pelo assunto do título.
function iconeDaLicao(title: string): NomeIcone {
  const t = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const regras: [RegExp, NomeIcone][] = [
    [/vetor|lista|classe|objeto/, "pacote"], [/busca/, "lupa"], [/complexidade/, "relogio"], [/insert|update|delete/, "lapis"], [/agregac|group/, "calculadora"], [/normaliz/, "banco"],
    [/http|api/, "globo"], [/javascript|fetch|assincron|git|versionamento|codigo limpo/, "codigo"], [/encapsul/, "cadeado"], [/heranca|polimorf|uml/, "peca"],
    [/requisito/, "documento"], [/ciclo|agil/, "repetir"],
    [/caminho|percorrer|intervalo/, "bussola"], [/ordem|precisao/, "regua"], [/nomes|valores|dado|colecao/, "pacote"],
    [/calcular|expressoes|acumular|resultados/, "calculadora"], [/comparar|decidir|escolher|condicao|fronteiras/, "lampada"],
    [/volta|progresso/, "repetir"], [/funcao|reutilizavel|retornar/, "peca"], [/desvio|testes|testar/, "lupa"],
    [/perguntar|filtros|ordenacao/, "lupa"], [/tabela|estruturad|chave|relacionar|separar|combinar/, "banco"],
    [/formulario/, "documento"], [/interacao/, "clique"], [/segur|validacao/, "escudo"], [/estrutura|caixa|adaptar/, "globo"],
  ];
  return regras.find(([re]) => re.test(t))?.[1] ?? "livro";
}

const OFFSETS = [0, 44, 70, 44, 0, -44, -70, -44]; // zigue-zague (px)
type Estado = "concluida" | "atual" | "disponivel" | "bloqueada";

function Node({ icon, estado, cor, label, onPress, balao = "COMEÇAR", novo }: { icon: NomeIcone; estado: Estado; cor: { base: string; shade: string }; label: string; onPress: () => void; balao?: string; novo?: boolean; side?: "left" | "right" }) {
  const reduce = useReduceMotion();
  const press = useRef(new Animated.Value(novo && !reduce ? 0.3 : 1)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const atual = estado === "atual";
  // Bolinha recém-desbloqueada "salta" para dentro da trilha.
  useEffect(() => { if (novo && !reduce) Animated.spring(press, { toValue: 1, friction: 3, tension: 90, useNativeDriver: true }).start(); }, [novo, reduce, press]);

  useEffect(() => {
    if (!atual || reduce) return;
    const a = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    const b = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]));
    a.start(); b.start();
    return () => { a.stop(); b.stop(); };
  }, [atual, reduce, pulse, bob]);

  const face = estado === "bloqueada" ? colors.lockBg : estado === "disponivel" ? colors.surface : cor.base;
  const edge = estado === "bloqueada" ? colors.lockShade : cor.shade;
  const size = atual ? 86 : 76;
  const corIcone = estado === "bloqueada" ? colors.muted : estado === "disponivel" ? edge : "#ffffff";
  const colorido = icon === "presente" || icon === "trofeu"; // ilustrações coloridas ganham um disco branco por trás
  return (
    <View style={{ alignItems: "center", height: size + 30, justifyContent: "flex-end" }}>
      {atual && (
        <Animated.View style={{ position: "absolute", top: -4, alignItems: "center", transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
          <View style={{ backgroundColor: colors.surface, borderWidth: 2, borderColor: edge, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Text style={{ fontWeight: "800", fontSize: 12, color: colors.ink, letterSpacing: 0.8 }}>{balao}</Text>
          </View>
          <View style={{ width: 10, height: 10, backgroundColor: colors.surface, borderRightWidth: 2, borderBottomWidth: 2, borderColor: edge, transform: [{ rotate: "45deg" }], marginTop: -6 }} />
        </Animated.View>
      )}
      <Animated.View style={{ transform: [{ scale: press }] }}>
        {atual && !reduce && (
          <Animated.View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 7, borderRadius: 60, borderWidth: 4, borderColor: cor.base, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] }} />
        )}
        <Pressable
          onPress={() => { feedback.tap(); onPress(); }}
          onPressIn={() => Animated.spring(press, { toValue: 0.9, useNativeDriver: true, speed: 40, bounciness: 0 }).start()}
          onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 10 }).start()}
          accessibilityRole="button" accessibilityLabel={label} hitSlop={8}
          style={{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", backgroundColor: face, borderBottomWidth: 7, borderWidth: estado === "disponivel" ? 4 : 0, borderColor: edge }}>
          {colorido && estado !== "bloqueada" ? <View style={{ width: size - 24, height: size - 24, borderRadius: size, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }}><Icone nome={icon} cor={corIcone} tam={atual ? 44 : 38} /></View> : <Icone nome={estado === "bloqueada" ? "cadeado" : icon} cor={corIcone} tam={atual ? 42 : 36} espessura={2.2} />}
        </Pressable>
        {estado === "concluida" && (
          <View style={{ position: "absolute", right: -2, bottom: 6, width: 28, height: 28, borderRadius: 14, backgroundColor: "#f5b82e", borderWidth: 3, borderColor: colors.cream, alignItems: "center", justifyContent: "center" }}>
            <Icone nome="check" cor="#5b3b00" tam={16} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// Dias seguidos sem estudar (a partir da atividade dos últimos 7 dias).
function diasParado(activity: { xp: number }[]) {
  let n = 0;
  for (let i = activity.length - 1; i >= 0 && activity[i].xp === 0; i--) n++;
  return n;
}

export function TrilhaScreen({ onOpenLesson, onOpenPlans, onUser, onOpenMissions, onOpenShop, unlockedId }: { onOpenLesson: (id: string) => void; onOpenPlans: () => void; onUser: (u: UserView) => void; onOpenMissions: () => void; onOpenShop: () => void; unlockedId?: string | null }) {
  const game = useGame();
  const { data, error, loading, reload } = useLoad(() => api<DashboardView>("/api/me"));
  const slow = useSlow(loading, 8000);
  const [trackIndex, setTrackIndex] = useState(0);
  useEffect(() => { if (data) onUser(data.user); }, [data]);
  // Recompensa por subir de nível: 5 gemas x nível (só a partir do nível em que o app foi aberto pela primeira vez).
  useEffect(() => {
    if (!data || !game.ready) return;
    const nivel = data.user.level;
    if (game.lastLevel === 0) { game.setLastLevel(nivel); return; }
    if (nivel > game.lastLevel) {
      let gemas = 0;
      for (let n = game.lastLevel + 1; n <= nivel; n++) gemas += n * 5;
      game.addGems(gemas); game.setLastLevel(nivel); feedback.success();
      Alert.alert("Subiu de nível!", `Você chegou ao nível ${nivel} e ganhou ${gemas} gemas.`);
    }
  }, [data, game.ready, game.lastLevel]);

  const track = data?.tracks[Math.min(trackIndex, (data?.tracks.length ?? 1) - 1)];
  const atualId = useMemo(() => {
    if (!data || !track) return null;
    const all = track.modules.flatMap(m => m.lessons);
    if (data.nextLessonId && all.some(l => l.id === data.nextLessonId)) return data.nextLessonId;
    return all.find(l => !l.completed && !l.locked)?.id ?? null;
  }, [data, track]);

  if (loading) return <LoadingScreen slow={slow} onRetry={reload} />;
  if (error || !data || !track) return <LoadingScreen error={error || "Não foi possível carregar suas trilhas."} onRetry={reload} />;

  const { stats, user } = data;
  const gap = diasParado(stats.activity);
  const trilhaCompleta = track.completedLessons === track.totalLessons;
  const estadoMascote: EstadoMascote = gap >= 3 && user.xp > 0 ? "dormindo" : trilhaCompleta || (stats.dailyGoal > 0 && stats.todayXp >= stats.dailyGoal) ? "animado" : track.completedLessons === 0 ? "feliz" : user.streak >= 1 ? "feliz" : "parado";
  const frase = estadoMascote === "dormindo" ? "Zzz… sinto sua falta! Vamos estudar um pouquinho hoje?" : estadoMascote === "animado" ? "Meta batida! Você está arrasando!" : user.streak >= 2 ? `${user.streak} dias seguidos! Vamos manter a sequência?` : "Bora aprender um pouquinho hoje?";

  const abrirLicao = (l: LessonSummary) => (l.locked ? onOpenPlans() : onOpenLesson(l.id));
  const premio = (id: string, gems: number, pronto: boolean, nome: string) => {
    if (!pronto) { feedback.error(); Alert.alert(nome, "Conclua as lições anteriores da unidade para abrir."); return; }
    if (game.claim(id, gems)) { feedback.success(); Alert.alert(`${nome} aberto!`, `Você ganhou ${gems} gemas.`); }
    else Alert.alert(nome, "Você já resgatou esta recompensa.");
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
        {data.tracks.map((t, i) => {
          const on = i === trackIndex;
          return (
            <Pressable key={t.id} onPress={() => { feedback.tap(); setTrackIndex(i); }} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${t.title}, ${t.completedLessons} de ${t.totalLessons} lições`}
              style={{ minHeight: 44, paddingHorizontal: 16, justifyContent: "center", borderRadius: 22, borderWidth: 2, borderColor: on ? colors.selBorder : colors.inputBorder, backgroundColor: on ? colors.selBg : colors.surface }}>
              <Text style={{ fontWeight: on ? "800" : "600", color: colors.ink }}>{t.title}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        {([["alvo", "Missões", onOpenMissions], ["sacola", "Loja", onOpenShop]] as const).map(([icone, nome, acao]) => (
          <Pressable key={nome} onPress={() => { feedback.tap(); acao(); }} accessibilityRole="button" accessibilityLabel={nome}
            style={{ flex: 1, minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, borderWidth: 2, borderColor: colors.inputBorder, backgroundColor: colors.surface }}>
            <Icone nome={icone} cor={colors.ink} tam={24} />
            <Text style={{ fontWeight: "800", color: colors.ink }}>{nome}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={{ backgroundColor: colors.tint }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Icone nome="presente" cor={colors.ink} tam={26} /><Text accessibilityRole="header" style={{ fontWeight: "900", color: colors.ink, fontSize: 16 }}>Recompensa diária</Text></View>
        <View accessible accessibilityLabel={`Recompensa diária, dia ${game.diariaProximoDia} de 7. ${game.diariaDisponivel ? "Disponível para resgatar." : "Já resgatada hoje."}`} style={{ flexDirection: "row", gap: 6, marginVertical: 12 }}>
          {DIARIAS.map((valor, i) => {
            const dia = i + 1;
            const feito = game.diariaDisponivel ? dia < game.diariaProximoDia : dia <= game.dailyDay;
            const hoje = game.diariaDisponivel && dia === game.diariaProximoDia;
            return (
              <View key={dia} style={{ flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: 12, borderWidth: 2, borderBottomWidth: 4, borderColor: hoje ? colors.selBorder : colors.inputBorder, backgroundColor: feito ? colors.okBg : hoje ? colors.selBg : colors.surface }}>
                {feito ? <Icone nome="check" cor={colors.success} tam={18} /> : <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}><Icone nome="gemaCor" cor={colors.ink} tam={13} /><Text style={{ fontSize: 12, fontWeight: "800", color: colors.ink }}>{valor}</Text></View>}
                <Text style={{ fontSize: 11, color: colors.muted }}>dia {dia}</Text>
              </View>
            );
          })}
        </View>
        <Button title={game.diariaDisponivel ? "Resgatar" : "Volte amanhã para mais"} gemas={game.diariaDisponivel ? DIARIAS[game.diariaProximoDia - 1] : undefined} kind={game.diariaDisponivel ? "lime" : "outline"} disabled={!game.diariaDisponivel}
          onPress={() => { const v = game.claimDaily(); if (v > 0) { feedback.success(); Alert.alert("Recompensa diária!", `Você ganhou ${v} gemas. Volte amanhã para ganhar mais!`); } }} />
      </Card>

      <Card style={{ backgroundColor: colors.tint }}>
        <Text style={{ color: colors.body, lineHeight: 20, marginBottom: 12 }}><Text style={{ fontWeight: "800", color: colors.ink }}>{game.robotName}: </Text>{frase}</Text>
        <Text style={{ fontWeight: "800", color: colors.ink, marginBottom: 8 }}>Meta diária: {stats.todayXp} / {stats.dailyGoal} XP</Text>
        <ProgressBar value={stats.todayXp} total={stats.dailyGoal} />
      </Card>

      {track.modules.map((module, mi) => {
        const cor = unitColors[mi % unitColors.length];
        const lessons = module.lessons;
        const concluidas = lessons.filter(l => l.completed).length;
        const todas = concluidas === lessons.length;
        const meio = lessons.length >= 5 ? 3 : -1;
        let linha = 0;
        const nodes: JSX.Element[] = [];
        const push = (key: string, node: (side: "left" | "right") => JSX.Element, comMascote: boolean) => {
          const off = OFFSETS[linha % OFFSETS.length]; linha++;
          const side = off >= 0 ? "left" : "right";
          nodes.push(
            <View key={key} style={{ alignItems: "center", marginVertical: 2 }}>
              <View style={{ transform: [{ translateX: off }] }}>{node(side)}</View>
              {comMascote && <View style={{ position: "absolute", top: -6, [side]: 6 }}><Mascote estado={estadoMascote} size={92} /></View>}
            </View>,
          );
        };
        lessons.forEach((l, i) => {
          const estado: Estado = l.locked ? "bloqueada" : l.completed ? "concluida" : l.id === atualId ? "atual" : "disponivel";
          const label = `${l.title}. ${l.minutes} minutos, ${l.xp} XP. ${estado === "concluida" ? "Concluída." : estado === "atual" ? "Sua próxima lição." : estado === "bloqueada" ? "Bloqueada, exige Premium." : "Disponível."}`;
          push(l.id, side => <Node icon={iconeDaLicao(l.title)} estado={estado} cor={cor} label={label} side={side} onPress={() => abrirLicao(l)} novo={l.id === unlockedId} />, estado === "atual");
          if (i + 1 === meio) {
            const pronto = lessons.slice(0, meio).every(x => x.completed);
            push(`${module.id}-bau`, () => <Node icon="presente" estado={game.claimed.includes(`${module.id}-bau`) ? "concluida" : pronto ? "atual" : "bloqueada"} cor={cor} label="Baú de recompensa, 15 gemas" balao="ABRIR" onPress={() => premio(`${module.id}-bau`, 15, pronto, "Baú")} />, false);
          }
        });
        push(`${module.id}-trofeu`, () => <Node icon="trofeu" estado={game.claimed.includes(`${module.id}-trofeu`) ? "concluida" : todas ? "atual" : "bloqueada"} cor={cor} label="Troféu da unidade, 30 gemas" balao="ABRIR" onPress={() => premio(`${module.id}-trofeu`, 30, todas, "Troféu")} />, false);

        return (
          <View key={module.id} style={{ marginTop: 8 }}>
            <View accessible accessibilityRole="header" accessibilityLabel={`Unidade ${mi + 1}: ${module.title}. ${module.description}. ${concluidas} de ${lessons.length} lições concluídas.`}
              style={{ backgroundColor: cor.deep, borderRadius: 16, padding: 16, borderBottomWidth: 5, borderBottomColor: cor.shade }}>
              <Text style={{ color: "#ffffff", fontSize: 12, fontWeight: "800", letterSpacing: 1.4 }}>{`UNIDADE ${mi + 1}${module.premium ? " · PREMIUM" : ""}`}</Text>
              <Text style={{ color: "#ffffff", fontSize: 20, fontWeight: "800", marginTop: 4 }}>{module.title}</Text>
              <Text style={{ color: "#ffffff", fontSize: 13, lineHeight: 19, marginTop: 4 }}>{module.description}</Text>
              <Text style={{ color: "#ffffff", fontSize: 12, fontWeight: "700", marginTop: 8 }}>{concluidas}/{lessons.length} lições</Text>
            </View>
            <View style={{ paddingVertical: 14 }}>{nodes}</View>
          </View>
        );
      })}
    </ScrollView>
  );
}
