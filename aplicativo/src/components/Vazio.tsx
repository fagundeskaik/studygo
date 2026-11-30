import { View } from "react-native";
import { colors } from "../theme";
import { Button } from "./ui";
import { EstadoMascote, Mascote } from "./Mascote";
import { Text } from "./Text";

// Estado vazio amigável (com o robô): sem lista, sem rede, sem resultado.
export function Vazio({ estado = "parado", titulo, texto, acao, onAcao }: { estado?: EstadoMascote; titulo: string; texto?: string; acao?: string; onAcao?: () => void }) {
  return (
    <View style={{ alignItems: "center", padding: 28 }}>
      <Mascote estado={estado} size={140} />
      <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: "800", color: colors.ink, textAlign: "center", marginTop: 8 }}>{titulo}</Text>
      {texto ? <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8, lineHeight: 21 }}>{texto}</Text> : null}
      {acao && onAcao ? <Button title={acao} onPress={onAcao} style={{ marginTop: 20, alignSelf: "stretch" }} /> : null}
    </View>
  );
}
