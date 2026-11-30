import { Alert, FlatList, View } from "react-native";
import { Mascote } from "../components/Mascote";
import { Button, Gemas } from "../components/ui";
import { Icone } from "../components/Icones";
import { ACESSORIOS, PRECO_VIDAS } from "../services/catalog";
import { feedback } from "../services/feedback";
import { MAX_LIVES, useGame } from "../services/game";
import { colors } from "../theme";
import { Text } from "../components/Text";

// Loja: gemas compram vidas e acessórios para o robô (tudo guardado no celular).
export function ShopScreen({ onOpenAvatar, onOpenConquistas }: { onOpenAvatar: () => void; onOpenConquistas: () => void }) {
  const game = useGame();
  const cheias = game.lives >= MAX_LIVES;
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      data={ACESSORIOS} keyExtractor={a => a.id}
      ListHeaderComponent={
        <>
          <View accessible accessibilityLabel={`Você tem ${game.gems} gemas`} style={{ alignItems: "center", marginBottom: 14 }}>
            <Icone nome="gemaCor" cor={colors.ink} tam={56} />
            <Text accessibilityRole="header" style={{ fontSize: 30, fontWeight: "900", color: colors.ink }}>{game.gems}</Text>
            <Text style={{ color: colors.muted }}>gemas · ganhe em lições, missões e baús</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginBottom: 14, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: colors.inputBorder, backgroundColor: colors.surface }}>
            <Icone nome="coracao" cor={colors.ink} tam={38} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "800", color: colors.ink }}>Recarregar vidas</Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>{game.lives} de {MAX_LIVES} vidas</Text>
            </View>
            <Button title={cheias ? "Cheias" : "Recarregar"} gemas={cheias ? undefined : PRECO_VIDAS} kind="lime" disabled={cheias || game.gems < PRECO_VIDAS}
              onPress={() => { if (game.spendGems(PRECO_VIDAS)) { game.refillLives(); feedback.success(); } }} />
          </View>
          <View style={{ padding: 14, marginBottom: 14, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: colors.inputBorder, backgroundColor: colors.tint }}>
            <Text accessibilityRole="header" style={{ fontWeight: "900", color: colors.ink, fontSize: 16, marginBottom: 6 }}>Como ganhar gemas</Text>
            <Text style={{ color: colors.body, lineHeight: 22 }}>{"• Concluir lições: +5 (e +5 se não errar nada)\n• Recompensa diária: de 5 a 30, sobe a cada dia seguido\n• Missões do dia e conquistas\n• Baús e troféus da trilha\n• Subir de nível"}</Text>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <Button title="Conquistas" icone="medalhaOuro" kind="outline" onPress={onOpenConquistas} style={{ flex: 1, minHeight: 46 }} />
              <Button title="Avatar" icone="paleta" kind="lime" onPress={onOpenAvatar} style={{ flex: 1, minHeight: 46 }} />
            </View>
          </View>
          <Text accessibilityRole="header" style={{ fontWeight: "900", color: colors.ink, fontSize: 18, marginBottom: 10 }}>Acessórios do robô</Text>
        </>
      }
      renderItem={({ item }) => {
        const tem = game.owned.includes(item.id), usando = game.equipped === item.id;
        return (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12, marginBottom: 10, borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, borderColor: usando ? colors.selBorder : colors.inputBorder, backgroundColor: usando ? colors.selBg : colors.surface }}>
            <Mascote estado="parado" size={92} acessorio={item.id} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Icone nome={item.icone} cor={colors.ink} tam={22} /><Text style={{ fontWeight: "800", color: colors.ink }}>{item.nome}</Text></View>
              {tem ? <Text style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>{usando ? "Em uso" : "Você tem"}</Text> : <View style={{ marginTop: 2 }}><Gemas valor={item.preco} tam={16} estilo={{ color: colors.muted, fontSize: 13, fontWeight: "700" }} /></View>}
            </View>
            <Button title={usando ? "Tirar" : tem ? "Usar" : "Comprar"} kind={tem ? "outline" : "lime"} disabled={!tem && game.gems < item.preco}
              onPress={() => {
                if (tem) { game.equip(usando ? null : item.id); feedback.tap(); return; }
                if (game.buy(item.id, item.preco)) { feedback.success(); Alert.alert("Comprado!", `${item.nome} já está no seu robô.`); }
              }} />
          </View>
        );
      }}
    />
  );
}
