import { useEffect, useRef } from "react";
import { Animated, ScrollView, View } from "react-native";
import { Confetti } from "../components/Confetti";
import { mensagemFinal } from "../components/frases";
import { Icone, NomeIcone } from "../components/Icones";
import { Mascote } from "../components/Mascote";
import { Button, Gemas } from "../components/ui";
import { useCountUp, useReduceMotion } from "../hooks/motion";
import { colors } from "../theme";
import { Text } from "../components/Text";

function Cartao({ icone, titulo, valor, indice }: { icone: NomeIcone; titulo: string; valor: string; indice: number }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => { if (!reduce) Animated.timing(v, { toValue: 1, duration: 380, delay: 350 + indice * 260, useNativeDriver: true }).start(); }, [reduce, v, indice]);
  return (
    <Animated.View accessible accessibilityLabel={`${titulo}: ${valor}`} style={{ flex: 1, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }], backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 5, borderRadius: 16, padding: 12, alignItems: "center" }}>
      <Icone nome={icone} cor={colors.muted} tam={30} />
      <Text style={{ fontSize: 22, fontWeight: "900", color: colors.ink, marginTop: 4 }}>{valor}</Text>
      <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "700", marginTop: 2 }}>{titulo}</Text>
    </Animated.View>
  );
}

// Tela final: confete, robô comemorando, XP contando de 0 até o valor, precisão, tempo e mensagem.
export function ResultadoLicao({ xp, gemas, precisao, tempoSeg, jaConcluida, onContinuar }: { xp: number; gemas: number; precisao: number; tempoSeg: number; jaConcluida: boolean; onContinuar: () => void }) {
  const xpContado = useCountUp(xp);
  const min = Math.floor(tempoSeg / 60), seg = tempoSeg % 60;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView contentContainerStyle={{ padding: 24, alignItems: "center", flexGrow: 1, justifyContent: "center" }}>
        <Mascote estado="animado" size={190} />
        <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: "900", color: colors.ink, textAlign: "center", marginTop: 6 }}>{jaConcluida ? "Conhecimento reforçado!" : "Lição concluída!"}</Text>
        <Text style={{ color: colors.body, textAlign: "center", marginTop: 8, lineHeight: 21 }}>{mensagemFinal(precisao)}</Text>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 24, alignSelf: "stretch" }}>
          <Cartao indice={0} icone="raio" titulo="XP ganho" valor={`+${xpContado}`} />
          <Cartao indice={1} icone="alvo" titulo="Precisão" valor={`${precisao}%`} />
          <Cartao indice={2} icone="relogio" titulo="Tempo" valor={`${min}:${String(seg).padStart(2, "0")}`} />
        </View>
        {gemas > 0 && <View style={{ marginTop: 18 }}><Gemas valor={`+${gemas}`} prefixo="Você ganhou" tam={22} estilo={{ fontWeight: "800", color: colors.ink, fontSize: 16 }} /></View>}
      </ScrollView>
      <View style={{ padding: 20 }}><Button title="Continuar" kind="lime" onPress={onContinuar} /></View>
      {!jaConcluida && <Confetti />}
    </View>
  );
}
