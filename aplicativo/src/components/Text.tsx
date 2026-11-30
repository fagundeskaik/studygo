import { Text as RNText, StyleSheet, TextProps } from "react-native";
import { useGameOptional } from "../services/game";

// Text do app: aplica o "Tamanho do texto" escolhido em Configurações (1x, 1,15x ou 1,3x).
export function Text({ style, ...props }: TextProps) {
  const escala = useGameOptional()?.textScale ?? 1;
  if (escala === 1) return <RNText style={style} {...props} />;
  const flat = StyleSheet.flatten(style) || {};
  const tamanho = (flat.fontSize ?? 14) * escala;
  const linha = flat.lineHeight ? flat.lineHeight * escala : undefined;
  return <RNText style={[flat, { fontSize: tamanho }, linha ? { lineHeight: linha } : null]} {...props} />;
}
