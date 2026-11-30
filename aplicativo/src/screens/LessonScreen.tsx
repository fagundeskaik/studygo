import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Alert, Animated, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ACERTOS, ERROS, pick } from "../components/frases";
import { Mascote } from "../components/Mascote";
import { SpeakButton } from "../components/speak";
import { Icone } from "../components/Icones";
import { Button, ErrorBox } from "../components/ui";
import { useReduceMotion } from "../hooks/motion";
import { api } from "../services/api";
import { lerAuto, pararVoz } from "../services/voz";
import { feedback } from "../services/feedback";
import { useGame } from "../services/game";
import { colors } from "../theme";
import { AnswerResult, CompleteResult, LessonView, StatsView, UserView } from "../types";
import { LoadingScreen } from "./LoadingScreen";
import { OfensivaScreen } from "./OfensivaScreen";
import { ResultadoLicao } from "./ResultadoLicao";
import { SemVidas } from "./SemVidas";
import { Text } from "../components/Text";

const mono = Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" });
type Fase = "teoria" | "exercicios" | "semvidas" | "resultado" | "ofensiva";

// O botão "voltar" do Android passa por aqui para pedir confirmação antes de sair da lição.
export const sairDaLicao: { current: (() => void) | null } = { current: null };

function Code({ code }: { code: string }) {
  return (
    <ScrollView horizontal accessible accessibilityLabel={`Trecho de código: ${code}`} style={{ backgroundColor: colors.codeBg, borderRadius: 12, marginTop: 12 }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#d9e5bd", fontFamily: mono, fontSize: 13, lineHeight: 20 }}>{code}</Text>
    </ScrollView>
  );
}

// Player de lição: teoria em cartões, um exercício por vez, painel de acerto/erro, vidas e fila de "corrija o erro".
export function LessonScreen({ id, streakBefore, premium, onFinish, onClose, onOpenPlans, onUser }: {
  id: string; streakBefore: number; premium: boolean; onFinish: (nextLessonId: string | null) => void; onClose: () => void; onOpenPlans: () => void; onUser: (u: UserView) => void;
}) {
  const game = useGame();
  const reduce = useReduceMotion();
  const insets = useSafeAreaInsets();
  const [lesson, setLesson] = useState<LessonView | null>(null);
  const [erro, setErro] = useState("");
  const [proibido, setProibido] = useState(false);
  const [fase, setFase] = useState<Fase>("teoria");
  const [faseAntes, setFaseAntes] = useState<Fase>("teoria");
  const [passo, setPasso] = useState(0);
  const [fila, setFila] = useState<string[]>([]);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [resultado, setResultado] = useState<AnswerResult | null>(null);
  const [fala, setFala] = useState("");
  const [verificando, setVerificando] = useState(false);
  const [concluindo, setConcluindo] = useState(false);
  const [final, setFinal] = useState<{ r: CompleteResult; precisao: number; tempo: number; gemas: number; perdida: boolean; mostrarOfensiva: boolean } | null>(null);
  const [semana, setSemana] = useState<StatsView["activity"] | null>(null);
  const errados = useRef(new Set<string>());
  const contagem = useRef({ certas: 0, erradas: 0 });
  const semVidasDepois = useRef(false);
  const inicio = useRef(Date.now());
  const barra = useRef(new Animated.Value(0)).current;
  const painel = useRef(new Animated.Value(0)).current;
  const praticando = lesson?.completed ?? false; // revisar lição concluída não gasta vidas

  useEffect(() => {
    setLesson(null); setErro(""); setProibido(false); setFinal(null); setPasso(0); setEscolha(null); setResultado(null);
    errados.current = new Set(); contagem.current = { certas: 0, erradas: 0 }; inicio.current = Date.now();
    api<LessonView>(`/api/lessons/${id}`).then(l => {
      setLesson(l);
      setFila(l.exercises.filter(e => l.completed || !l.answeredIds.includes(e.id)).map(e => e.id));
      const comeco: Fase = !l.completed && !premium && game.lives === 0 ? "semvidas" : l.completed || l.theory.length === 0 ? "exercicios" : "teoria";
      setFase(comeco); setFaseAntes(l.completed || l.theory.length === 0 ? "exercicios" : "teoria");
    }).catch(e => { setErro(e instanceof Error ? e.message : "Erro inesperado."); setProibido((e as { status?: number }).status === 403); });
  }, [id]);

  const total = (lesson?.theory.length ?? 0) + (lesson?.exercises.length ?? 0);
  const feitos = fase === "teoria" ? passo : (lesson?.theory.length ?? 0) + ((lesson?.exercises.length ?? 0) - fila.length);
  useEffect(() => {
    const alvo = total ? Math.min(1, feitos / total) : 0;
    if (reduce) barra.setValue(alvo); else Animated.timing(barra, { toValue: alvo, duration: 380, useNativeDriver: true }).start();
  }, [feitos, total, reduce, barra]);
  useEffect(() => {
    if (resultado) { if (reduce) painel.setValue(1); else Animated.spring(painel, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start(); } else painel.setValue(0);
  }, [resultado, reduce, painel]);

  const confirmarSaida = () => Alert.alert("Sair da lição?", "As respostas certas ficam salvas, mas você volta para a trilha.", [{ text: "Continuar aqui", style: "cancel" }, { text: "Sair", style: "destructive", onPress: onClose }]);
  useEffect(() => { sairDaLicao.current = fase === "resultado" || fase === "ofensiva" || fase === "semvidas" ? onClose : confirmarSaida; return () => { sairDaLicao.current = null; }; });

  const atualId = fila[0];
  const exercicio = useMemo(() => lesson?.exercises.find(e => e.id === atualId), [lesson, atualId]);

  // Leitor automático (Configurações): lê a teoria, a pergunta com as alternativas e a explicação do resultado.
  const blocoAtual = lesson?.theory[passo];
  useEffect(() => { if (fase === "teoria" && blocoAtual) lerAuto(`${blocoAtual.title}. ${blocoAtual.text}${blocoAtual.code ? " Há um trecho de código na tela." : ""}`); }, [fase, passo, lesson]);
  useEffect(() => { if (fase === "exercicios" && exercicio && !resultado) lerAuto(`${exercicio.prompt}. ${exercicio.code ? "Há um trecho de código na tela. " : ""}${exercicio.options.map((o, i) => `Alternativa ${String.fromCharCode(65 + i)}: ${o}`).join(". ")}`); }, [fase, atualId, lesson]);
  useEffect(() => { if (resultado && exercicio) lerAuto(`${resultado.correct ? "Resposta correta." : `Resposta incorreta. A correta é: ${exercicio.options[resultado.correctIndex]}.`} ${resultado.explanation}`); }, [resultado]);
  useEffect(() => () => { pararVoz(); }, []);

  async function verificar() {
    if (escolha === null || !atualId) return;
    setVerificando(true); setErro("");
    try {
      const r = await api<AnswerResult>(`/api/lessons/${id}/answer`, { exerciseId: atualId, answer: escolha });
      setResultado(r); setFala(pick(r.correct ? ACERTOS : ERROS));
      game.recordAnswer(r.correct);
      if (r.correct) { contagem.current.certas++; feedback.acerto(); }
      else {
        contagem.current.erradas++; errados.current.add(atualId); feedback.erro();
        if (!praticando && !premium) { semVidasDepois.current = game.lives - 1 <= 0; game.loseLife(); }
      }
      AccessibilityInfo.announceForAccessibility(`${r.correct ? "Resposta correta." : "Resposta incorreta."} ${r.explanation}`);
    } catch (e) { setErro(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setVerificando(false); }
  }

  function continuar() {
    if (!resultado || !atualId) return;
    const acertou = resultado.correct;
    setResultado(null); setEscolha(null);
    if (acertou) {
      const resto = fila.slice(1); setFila(resto);
      if (resto.length === 0) concluir();
    } else {
      setFila([...fila.slice(1), atualId]); // volta no fim da fila: "corrija o erro de antes"
      if (semVidasDepois.current) { semVidasDepois.current = false; setFaseAntes("exercicios"); setFase("semvidas"); }
    }
  }

  async function concluir() {
    setConcluindo(true); setErro("");
    try {
      const r = await api<CompleteResult>(`/api/lessons/${id}/complete`, {});
      const { certas, erradas } = contagem.current;
      const precisao = certas + erradas === 0 ? 100 : Math.round((certas / (certas + erradas)) * 100);
      const novo = !r.alreadyCompleted;
      const gemas = novo ? 5 + (precisao === 100 ? 5 : 0) : 0;
      if (novo) { game.recordLesson(); game.addGems(gemas); if (precisao === 100) game.recordPerfect(); }
      onUser(r.user);
      const mostrarOfensiva = novo && r.user.streak > streakBefore;
      const perdida = mostrarOfensiva && streakBefore === 0 && r.user.xp - r.xpEarned > 0;
      if (mostrarOfensiva) api<StatsView>("/api/progress").then(s => setSemana(s.activity)).catch(() => setSemana(null));
      setFinal({ r, precisao, tempo: Math.round((Date.now() - inicio.current) / 1000), gemas, perdida, mostrarOfensiva });
      feedback.fim(); setFase("resultado");
      lerAuto(`Lição concluída! Você ganhou ${r.xpEarned} pontos de experiência e acertou ${precisao} por cento.`);
    } catch (e) { setErro(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setConcluindo(false); }
  }

  if (!lesson) {
    if (!erro) return <LoadingScreen />;
    return (
      <View style={{ flex: 1, backgroundColor: colors.cream, padding: 20, justifyContent: "center" }}>
        <ErrorBox message={erro} />
        {proibido && <Button title="Conhecer o Premium" kind="lime" onPress={onOpenPlans} style={{ marginBottom: 12 }} />}
        <Button title="Voltar" kind="outline" onPress={onClose} />
      </View>
    );
  }
  if (fase === "semvidas") return <SemVidas onVoltar={onClose} onRecarregou={() => setFase(faseAntes)} />;
  if (fase === "resultado" && final) {
    return <ResultadoLicao xp={final.r.xpEarned} gemas={final.gemas} precisao={final.precisao} tempoSeg={final.tempo} jaConcluida={final.r.alreadyCompleted}
      onContinuar={() => (final.mostrarOfensiva ? setFase("ofensiva") : onFinish(final.r.nextLessonId))} />;
  }
  if (fase === "ofensiva" && final) {
    return <OfensivaScreen antes={streakBefore} depois={final.r.user.streak} atividade={semana} perdida={final.perdida} onContinuar={() => onFinish(final.r.nextLessonId)} />;
  }

  const bloco = lesson.theory[passo];
  const corrigindo = !!atualId && errados.current.has(atualId);
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
        <Pressable onPress={fase === "teoria" || fase === "exercicios" ? confirmarSaida : onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Sair da lição"
          style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Icone nome="fechar" cor={colors.muted} tam={26} />
        </Pressable>
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Progresso da lição" accessibilityValue={{ min: 0, max: 100, now: Math.round(total ? (feitos / total) * 100 : 0) }}
          style={{ flex: 1, height: 14, borderRadius: 8, backgroundColor: colors.track, overflow: "hidden" }}>
          <Animated.View style={{ width: "100%", height: 14, borderRadius: 8, backgroundColor: colors.bar, transformOrigin: "0% 50%", transform: [{ scaleX: barra }] }} />
        </View>
        <View accessible accessibilityLabel={praticando || premium ? "Sem perder vidas" : `${game.lives} vidas`} style={{ flexDirection: "row", alignItems: "center", gap: 4, minWidth: 44, justifyContent: "flex-end" }}>{praticando || premium ? <Icone nome="infinito" cor={colors.ink} tam={24} /> : <><Icone nome="coracao" cor={colors.ink} tam={22} /><Text style={{ fontWeight: "800", color: colors.ink }}>{game.lives}</Text></>}</View>
      </View>

      {fase === "teoria" && bloco ? (
        <>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
            <Text style={{ color: colors.eyebrow, fontSize: 12, fontWeight: "800", letterSpacing: 1.4 }}>{`${lesson.trackTitle} · ${lesson.title}`.toUpperCase()}</Text>
            <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: "900", color: colors.ink, marginTop: 10 }}>{bloco.title}</Text>
            <Text style={{ fontSize: 16, color: colors.body, lineHeight: 26, marginTop: 12 }}>{bloco.text}</Text>
            {bloco.code ? <Code code={bloco.code} /> : null}
            <SpeakButton text={`${bloco.title}. ${bloco.text}`} label="Ouvir esta parte" />
            <View style={{ alignItems: "center", marginTop: 20 }}><Mascote estado="pensando" size={110} /></View>
          </ScrollView>
          <View style={{ padding: 20, paddingBottom: 20 + insets.bottom }}>
            <Button title={passo + 1 < lesson.theory.length ? "Continuar" : "Começar os exercícios"} kind="lime"
              onPress={() => { if (passo + 1 < lesson.theory.length) setPasso(passo + 1); else { setFase("exercicios"); setFaseAntes("exercicios"); if (fila.length === 0) concluir(); } }} />
          </View>
        </>
      ) : exercicio ? (
        <>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 260 }}>
            {corrigindo && <View accessible accessibilityLiveRegion="polite" accessibilityLabel="Corrija o erro de antes" style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}><Icone nome="repetir" cor={colors.warn} tam={20} /><Text style={{ color: colors.warn, fontWeight: "800" }}>Corrija o erro de antes</Text></View>}
            <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: "800", color: colors.ink, lineHeight: 30 }}>{exercicio.prompt}</Text>
            {exercicio.code ? <Code code={exercicio.code} /> : null}
            <SpeakButton text={`${exercicio.prompt}. ${exercicio.options.map((o, i) => `Alternativa ${String.fromCharCode(65 + i)}: ${o}`).join(". ")}`} label="Ouvir o desafio" />
            <View accessibilityRole="radiogroup" style={{ gap: 12, marginTop: 18, flexDirection: exercicio.options.length === 2 ? "row" : "column" }}>
              {exercicio.options.map((opcao, i) => {
                const marcada = escolha === i;
                const certa = resultado && resultado.correctIndex === i;
                const errada = resultado && marcada && !resultado.correct;
                return (
                  <Pressable key={i} disabled={!!resultado || verificando}
                    accessibilityRole="radio" accessibilityLabel={`Alternativa ${String.fromCharCode(65 + i)}: ${opcao}`} accessibilityState={{ selected: marcada, disabled: !!resultado }}
                    onPress={() => { feedback.select(); setEscolha(i); }}
                    style={{ flex: exercicio.options.length === 2 ? 1 : undefined, minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5,
                      borderColor: certa ? colors.okBorder : errada ? colors.danger : marcada ? colors.selBorder : colors.inputBorder,
                      backgroundColor: certa ? colors.okBg : errada ? colors.dangerBg : marcada ? colors.selBg : colors.surface }}>
                    <View style={{ width: 30, height: 30, borderRadius: 9, borderWidth: 2, borderColor: colors.inputBorder, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontWeight: "800", color: colors.olive }}>{String.fromCharCode(65 + i)}</Text>
                    </View>
                    <Text style={{ flex: 1, color: colors.ink, fontSize: 15, lineHeight: 21 }}>{opcao}</Text>
                  </Pressable>
                );
              })}
            </View>
            {erro ? <ErrorBox message={erro} /> : null}
          </ScrollView>

          <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
            {resultado ? (
              <Animated.View style={{ backgroundColor: resultado.correct ? colors.successBg : colors.dangerBg, padding: 20, paddingBottom: 20 + insets.bottom, borderTopLeftRadius: 24, borderTopRightRadius: 24, transform: [{ translateY: painel.interpolate({ inputRange: [0, 1], outputRange: [260, 0] }) }] }}>
                <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Mascote estado={resultado.correct ? "feliz" : "triste"} size={70} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 20, fontWeight: "900", color: resultado.correct ? colors.success : colors.danger }}>{resultado.correct ? fala : "Não foi dessa vez"}</Text>
                    {!resultado.correct && <Text style={{ color: colors.danger, fontWeight: "700", marginTop: 4 }}>Resposta correta: {exercicio.options[resultado.correctIndex]}</Text>}
                  </View>
                </View>
                <Text style={{ color: resultado.correct ? colors.success : colors.danger, marginTop: 10, lineHeight: 20 }}>{resultado.explanation}</Text>
                <Button title={concluindo ? "Salvando…" : "Continuar"} kind={resultado.correct ? "success" : "danger"} busy={concluindo} onPress={continuar} style={{ marginTop: 14 }} />
              </Animated.View>
            ) : (
              <View style={{ padding: 20, paddingBottom: 20 + insets.bottom, backgroundColor: colors.cream }}>
                {concluindo ? <Button title="Salvando…" kind="lime" busy onPress={() => undefined} /> : <Button title="Verificar" kind="lime" disabled={escolha === null} busy={verificando} onPress={verificar} />}
              </View>
            )}
          </View>
        </>
      ) : (
        <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
          {erro ? <ErrorBox message={erro} onRetry={concluir} /> : <LoadingScreen />}
        </View>
      )}
    </View>
  );
}
