import { useEffect, useRef, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { Mascote } from "../components/Mascote";
import { useReduceMotion } from "../hooks/motion";
import { colors } from "../theme";
import { Button } from "../components/ui";
import { Icone, NomeIcone } from "../components/Icones";
import { Text } from "../components/Text";

const DICAS = [
  "Estudar um pouquinho todo dia vale mais do que muito de uma vez só.",
  "Errar faz parte: cada erro mostra o que você precisa revisar.",
  "Um algoritmo é como uma receita: passos claros, em ordem.",
  "Variáveis são caixinhas com nome para guardar valores.",
  "Um laço repete passos até a condição deixar de ser verdadeira.",
  "Chave primária identifica cada linha da tabela sem repetição.",
  "HTML dá significado à página; CSS dá a aparência.",
  "Testar os valores das fronteiras evita muitos bugs.",
  "Dormir bem ajuda o cérebro a fixar o que você estudou.",
  "Dividir um problema grande em partes pequenas deixa tudo mais fácil.",
];
const ACOES: NomeIcone[] = ["livro", "peca", "lampada"];

// Tela de carregamento: mascote pensando, dicas que trocam sozinhas, barra animada e aviso se a API demorar/falhar.
export function LoadingScreen({ slow, error, onRetry }: { slow?: boolean; error?: string; onRetry?: () => void }) {
  const reduce = useReduceMotion();
  const [dica, setDica] = useState(Math.floor(Math.random() * DICAS.length));
  const [acao, setAcao] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const [trackW, setTrackW] = useState(0);

  useEffect(() => {
    if (error) return;
    const timer = setInterval(() => {
      const next = () => { setDica(d => (d + 1) % DICAS.length); setAcao(a => (a + 1) % ACOES.length); Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start(); };
      if (reduce) { next(); return; }
      Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: true }).start(next);
    }, 4000);
    return () => clearInterval(timer);
  }, [error, reduce, fade]);

  useEffect(() => {
    if (error || reduce) return;
    const loop = Animated.loop(Animated.timing(bar, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [error, reduce, bar]);

  const segment = trackW * 0.35;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center", padding: 28 }} accessibilityLiveRegion="polite">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Mascote estado={error ? "triste" : "pensando"} size={150} />
        {!error && <Icone nome={ACOES[acao]} cor={colors.olive} tam={40} espessura={2.2} />}
      </View>
      {error ? (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: "800", color: colors.ink, marginTop: 8, textAlign: "center" }}>Ops, não consegui carregar</Text>
          <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8, lineHeight: 20 }}>{error}</Text>
          {onRetry && <Button title="Tentar de novo" onPress={onRetry} style={{ marginTop: 22, alignSelf: "stretch" }} />}
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: "800", color: colors.ink, marginTop: 8 }}>Preparando suas lições…</Text>
          <View onLayout={e => setTrackW(e.nativeEvent.layout.width)} style={{ alignSelf: "stretch", height: 8, borderRadius: 8, backgroundColor: colors.track, overflow: "hidden", marginTop: 20 }}>
            <Animated.View style={{ width: reduce ? "100%" : segment, height: 8, borderRadius: 8, backgroundColor: colors.bar, transform: [{ translateX: bar.interpolate({ inputRange: [0, 1], outputRange: [-segment, trackW] }) }] }} />
          </View>
          <Animated.View style={{ opacity: fade, marginTop: 26, minHeight: 64 }} accessible accessibilityLabel={`Dica: ${DICAS[dica]}`}>
            <Text style={{ color: colors.eyebrow, fontSize: 12, fontWeight: "800", letterSpacing: 1.4, textAlign: "center" }}>VOCÊ SABIA?</Text>
            <Text style={{ color: colors.body, textAlign: "center", marginTop: 6, lineHeight: 21, fontSize: 15 }}>{DICAS[dica]}</Text>
          </Animated.View>
          {slow && (
            <View style={{ marginTop: 16 }}>
              <Text style={{ color: colors.warn, textAlign: "center", lineHeight: 20 }}>Está demorando mais que o normal. Confira se o servidor está ligado e se o celular está no mesmo Wi-Fi.</Text>
              {onRetry && <Button title="Tentar de novo" kind="outline" onPress={onRetry} style={{ marginTop: 12 }} />}
            </View>
          )}
        </>
      )}
    </View>
  );
}
