import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Icone } from "./Icones";
import { Text } from "./Text";
import { falar, pararVoz } from "../services/voz";
import { colors } from "../theme";

// Botão "Ouvir": lê o texto em voz alta (usa a velocidade escolhida em Configurações).
export function SpeakButton({ text, label = "Ouvir" }: { text: string; label?: string }) {
  const [falando, setFalando] = useState(false);
  useEffect(() => () => { pararVoz(); }, []);
  function alternar() {
    if (falando) { pararVoz(); setFalando(false); return; }
    setFalando(true);
    falar(text, () => setFalando(false));
  }
  return (
    <Pressable onPress={alternar} hitSlop={8} accessibilityRole="button" accessibilityLabel={falando ? "Parar leitura em voz alta" : `${label} em voz alta`}
      style={{ alignSelf: "flex-start", minHeight: 44, justifyContent: "center", backgroundColor: colors.pillBg, paddingHorizontal: 14, borderRadius: 12, marginTop: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Icone nome={falando ? "parar" : "falante"} cor={colors.pillText} tam={20} /><Text style={{ color: colors.pillText, fontWeight: "800", fontSize: 13 }}>{falando ? "Parar" : label}</Text></View>
    </Pressable>
  );
}
