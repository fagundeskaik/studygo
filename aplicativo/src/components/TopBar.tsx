import { useEffect, useRef } from "react";
import { Animated, Pressable, View } from "react-native";
import { useGame } from "../services/game";
import { useReduceMotion } from "../hooks/motion";
import { colors } from "../theme";
import { Icone, NomeIcone } from "./Icones";
import { UserView } from "../types";
import { Text } from "./Text";

// Número que "pula" quando o valor muda (sequência, XP, gemas, vidas).
function Stat({ icone, value, label }: { icone: NomeIcone; value: number; label: string }) {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    if (reduce) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.4, duration: 140, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  }, [value, reduce, scale]);
  return (
    <Animated.View accessible accessibilityLabel={`${label}: ${value}`} style={{ flexDirection: "row", alignItems: "center", gap: 4, transform: [{ scale }] }}>
      <Icone nome={icone} cor={colors.ink} tam={20} />
      <Text style={{ fontWeight: "800", fontSize: 14, color: colors.ink }}>{value}</Text>
    </Animated.View>
  );
}

export function TopBar({ user, onOpenShop }: { user: UserView; onOpenShop?: () => void }) {
  const game = useGame();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.surface }}>
      <Text accessibilityRole="header" accessibilityLabel="StudyGo" style={{ fontSize: 18, fontWeight: "800", color: colors.olive, letterSpacing: -0.8 }}>Study<Text style={{ color: colors.olive }}>Go</Text></Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Stat icone="chama" value={user.streak} label="Sequência de dias" />
        <Stat icone="raio" value={user.xp} label="Pontos de experiência" />
        <Pressable onPress={onOpenShop} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Abrir loja. ${game.gems} gemas, ${game.lives} vidas`} style={{ flexDirection: "row", gap: 12 }}>
          <Stat icone="gemaCor" value={game.gems} label="Gemas" />
          {user.isPremium ? <View accessible accessibilityLabel="Vidas ilimitadas, benefício Premium" style={{ flexDirection: "row", alignItems: "center", gap: 3 }}><Icone nome="coracao" cor={colors.ink} tam={20} /><Icone nome="infinito" cor={colors.ink} tam={20} /></View> : <Stat icone="coracao" value={game.lives} label="Vidas" />}
        </Pressable>
      </View>
    </View>
  );
}
