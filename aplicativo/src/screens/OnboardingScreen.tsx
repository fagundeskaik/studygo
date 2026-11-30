import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EstadoMascote, Mascote } from "../components/Mascote";
import { Button } from "../components/ui";
import { useReduceMotion } from "../hooks/motion";
import { feedback } from "../services/feedback";
import { useGame } from "../services/game";
import { colors } from "../theme";
import { Text } from "../components/Text";

const SLIDES: { estado: EstadoMascote; titulo: string; texto: string }[] = [
  { estado: "feliz", titulo: "Oi! Eu sou o {nome}, seu robô de estudos", texto: "Vou acompanhar você em cada lição do StudyGo. Você pode mudar meu nome em Configurações." },
  { estado: "pensando", titulo: "Aprenda um pouquinho por dia", texto: "Lições curtas de lógica, banco de dados e web, com exercícios e explicações." },
  { estado: "animado", titulo: "Ganhe XP e mantenha a ofensiva", texto: "Cada lição rende XP e gemas. Estudar todo dia aumenta sua sequência de dias, a ofensiva." },
  { estado: "triste", titulo: "Errou? Tudo bem!", texto: "Você tem 5 vidas e ganha uma a cada 15 minutos. Revisar lições já feitas não gasta vidas." },
];

// Primeira abertura: o robô se apresenta em 4 telinhas. Dá para repetir em Configurações.
export function OnboardingScreen() {
  const game = useGame();
  const reduce = useReduceMotion();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduce) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: true }).start();
  }, [i, reduce, v]);
  const slide = { ...SLIDES[i], titulo: SLIDES[i].titulo.replace("{nome}", game.robotName) }, ultimo = i === SLIDES.length - 1;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, padding: 24, paddingTop: 24 + insets.top, paddingBottom: 24 + insets.bottom }}>
      <View style={{ alignItems: "flex-end", minHeight: 44 }}>
        {!ultimo && <Pressable onPress={() => game.setOnboarded()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Pular apresentação"><Text style={{ color: colors.muted, fontWeight: "700", padding: 8 }}>Pular</Text></Pressable>}
      </View>
      <Animated.View style={{ flex: 1, alignItems: "center", justifyContent: "center", opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${slide.titulo}. ${slide.texto}`}>
        <Mascote estado={slide.estado} size={220} />
        <Text style={{ fontSize: 26, fontWeight: "900", color: colors.ink, textAlign: "center", marginTop: 16 }}>{slide.titulo}</Text>
        <Text style={{ fontSize: 16, color: colors.body, textAlign: "center", marginTop: 12, lineHeight: 24 }}>{slide.texto}</Text>
      </Animated.View>
      <View accessible accessibilityLabel={`Passo ${i + 1} de ${SLIDES.length}`} style={{ flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 20 }}>
        {SLIDES.map((_, n) => <View key={n} style={{ width: n === i ? 26 : 10, height: 10, borderRadius: 5, backgroundColor: n === i ? colors.olive : colors.inputBorder }} />)}
      </View>
      <Button title={ultimo ? "Vamos lá!" : "Continuar"} kind="lime" onPress={() => { feedback.tap(); if (ultimo) game.setOnboarded(); else setI(i + 1); }} />
    </View>
  );
}
