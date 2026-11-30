import { View } from "react-native";
import { Mascote } from "../components/Mascote";
import { Button } from "../components/ui";
import { PRECO_VIDAS } from "../services/catalog";
import { feedback } from "../services/feedback";
import { useGame } from "../services/game";
import { colors } from "../theme";
import { Text } from "../components/Text";

// Tela exibida quando as vidas acabam: explica como recuperar (esperar, gemas ou revisar lições já feitas).
export function SemVidas({ onVoltar, onRecarregou }: { onVoltar: () => void; onRecarregou: () => void }) {
  const game = useGame();
  const minutos = game.msToNextLife === null ? 15 : Math.max(1, Math.ceil(game.msToNextLife / 60000));
  const pode = game.gems >= PRECO_VIDAS;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, padding: 24, justifyContent: "center", alignItems: "center" }}>
      <Mascote estado="triste" size={170} />
      <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: "800", color: colors.ink, marginTop: 8, textAlign: "center" }}>Suas vidas acabaram</Text>
      <Text style={{ color: colors.body, textAlign: "center", marginTop: 10, lineHeight: 22 }}>
        Você ganha 1 vida a cada 15 minutos. A próxima chega em cerca de {minutos} min. Revisar lições que você já concluiu não gasta vidas.
      </Text>
      <View style={{ alignSelf: "stretch", marginTop: 28, gap: 12 }}>
        <Button title={pode ? "Recarregar tudo por" : `Faltam ${PRECO_VIDAS - game.gems} gemas para recarregar`} gemas={pode ? PRECO_VIDAS : undefined} kind="lime" disabled={!pode}
          onPress={() => { if (game.spendGems(PRECO_VIDAS)) { game.refillLives(); feedback.success(); onRecarregou(); } }} />
        <Button title="Voltar à trilha" kind="outline" onPress={onVoltar} />
      </View>
    </View>
  );
}
