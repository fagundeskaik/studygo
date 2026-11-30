import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { Confetti } from "../components/Confetti";
import { Mascote } from "../components/Mascote";
import { Icone } from "../components/Icones";
import { Button } from "../components/ui";
import { useCountUp, useReduceMotion } from "../hooks/motion";
import { colors } from "../theme";
import { Text } from "../components/Text";

const MARCOS: Record<number, string> = { 7: "Uma semana inteira!", 30: "30 dias! Que disciplina!", 100: "100 dias! Lendário!" };
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const letra = (data: string) => { const [y, m, d] = data.split("-").map(Number); return SEMANA[new Date(y, m - 1, d).getDay()]; };

// Tela da ofensiva: chama animada, número subindo, semana com o dia de hoje brilhando e marcos especiais.
export function OfensivaScreen({ antes, depois, atividade, perdida, onContinuar }: { antes: number; depois: number; atividade: { date: string; xp: number }[] | null; perdida: boolean; onContinuar: () => void }) {
  const reduce = useReduceMotion();
  const numero = useCountUp(depois, { from: perdida ? 0 : antes, ms: 800, delay: 600 });
  const chama = useRef(new Animated.Value(0)).current;
  const brilho = useRef(new Animated.Value(0)).current;
  const marco = MARCOS[depois];

  useEffect(() => {
    if (reduce) return;
    const a = Animated.loop(Animated.sequence([Animated.timing(chama, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(chama, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    const b = Animated.loop(Animated.sequence([Animated.timing(brilho, { toValue: 1, duration: 800, useNativeDriver: true }), Animated.timing(brilho, { toValue: 0, duration: 800, useNativeDriver: true })]));
    a.start(); b.start();
    return () => { a.stop(); b.stop(); };
  }, [reduce, chama, brilho]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, padding: 24, alignItems: "center", justifyContent: "center" }}>
      <Animated.View importantForAccessibility="no" accessibilityElementsHidden style={{ transform: [{ scale: chama.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }, { rotate: chama.interpolate({ inputRange: [0, 1], outputRange: ["-3deg", "3deg"] }) }] }}><Icone nome={perdida ? "chamaApagada" : "chama"} cor={colors.fire} tam={130} /></Animated.View>
      <Text accessibilityLabel={`${depois} dias de ofensiva`} style={{ fontSize: 72, fontWeight: "900", color: perdida ? colors.muted : colors.fire, marginTop: -6 }}>{numero}</Text>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: "900", color: colors.ink, textAlign: "center" }}>
        {perdida ? "Você recomeçou a sequência!" : marco ?? `${depois} ${depois === 1 ? "dia" : "dias"} de ofensiva!`}
      </Text>
      <Text style={{ color: colors.body, textAlign: "center", marginTop: 8, lineHeight: 21 }}>
        {perdida ? "A sequência anterior acabou, mas hoje começou uma nova. Bora com tudo!" : "Estude um pouquinho todo dia para a chama não apagar."}
      </Text>

      {atividade && (
        <View accessible accessibilityLabel={`Semana: ${atividade.map(a => `${letra(a.date)} ${a.xp > 0 ? "estudou" : "não estudou"}`).join(", ")}`} style={{ flexDirection: "row", gap: 8, marginTop: 26 }}>
          {atividade.map((dia, i) => {
            const hoje = i === atividade.length - 1, feito = dia.xp > 0;
            return (
              <View key={dia.date} style={{ alignItems: "center", gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "800", color: colors.muted }}>{letra(dia.date)}</Text>
                <Animated.View style={{ width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: feito ? colors.fire : colors.surface, borderWidth: 2, borderColor: feito ? colors.fire : colors.inputBorder, transform: [{ scale: hoje && !reduce ? brilho.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) : 1 }] }}>
                  {feito ? <Icone nome="check" cor={colors.cream} tam={20} /> : null}
                </Animated.View>
              </View>
            );
          })}
        </View>
      )}

      <View style={{ marginTop: 20 }}><Mascote estado={perdida ? "triste" : "animado"} size={120} /></View>
      <Button title="Continuar" kind="lime" onPress={onContinuar} style={{ alignSelf: "stretch", marginTop: 10 }} />
      {!perdida && marco && <Confetti quantidade={50} />}
    </View>
  );
}
