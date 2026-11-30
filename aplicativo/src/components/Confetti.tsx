import { useEffect, useMemo, useRef } from "react";
import { Animated, Dimensions, Easing, View } from "react-native";
import { useReduceMotion } from "../hooks/motion";

const CORES = ["#a5a0ff", "#ff9ec4", "#ffc27a", "#8fd8ff", "#7fc8ff", "#ffd84d"];

// Chuva de confete (partículas animadas no driver nativo). Some se "reduzir movimento" estiver ligado.
export function Confetti({ quantidade = 32 }: { quantidade?: number }) {
  const reduce = useReduceMotion();
  const { width, height } = Dimensions.get("window");
  const pecas = useMemo(() => Array.from({ length: quantidade }, (_, i) => ({
    x: Math.random() * width, tam: 7 + Math.random() * 8, cor: CORES[i % CORES.length], atraso: Math.random() * 700,
    duracao: 2200 + Math.random() * 1600, giro: 2 + Math.random() * 4, balanco: (Math.random() - 0.5) * 90, redonda: i % 3 === 0,
  })), [quantidade, width]);
  const valores = useRef(pecas.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (reduce) return;
    const anims = valores.map((v, i) => Animated.timing(v, { toValue: 1, duration: pecas[i].duracao, delay: pecas[i].atraso, easing: Easing.in(Easing.quad), useNativeDriver: true }));
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, [reduce, valores, pecas]);

  if (reduce) return null;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      {pecas.map((p, i) => (
        <Animated.View key={i} style={{
          position: "absolute", left: p.x, top: -20, width: p.tam, height: p.redonda ? p.tam : p.tam * 1.6, borderRadius: p.redonda ? p.tam : 2, backgroundColor: p.cor,
          opacity: valores[i].interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: valores[i].interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
            { translateX: valores[i].interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.balanco, -p.balanco / 2] }) },
            { rotate: valores[i].interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.giro * 360}deg`] }) },
          ],
        }} />
      ))}
    </View>
  );
}
