import * as Speech from "expo-speech";

// Leitor em voz alta (útil para baixa visão e dislexia). `autoLer` lê lições e respostas sem precisar tocar.
let autoLer = false;
let velocidade = 1;

export function configurarVoz(opcoes: { autoLer: boolean; velocidade: number }) {
  autoLer = opcoes.autoLer; velocidade = opcoes.velocidade;
  if (!autoLer) Speech.stop();
}
export function falar(texto: string, aoTerminar?: () => void) {
  try {
    Speech.stop();
    Speech.speak(texto, { language: "pt-BR", rate: velocidade, onDone: aoTerminar, onStopped: aoTerminar, onError: aoTerminar });
  } catch { aoTerminar?.(); }
}
export function lerAuto(texto: string) { if (autoLer) falar(texto); }
export function pararVoz() { try { Speech.stop(); } catch { /* sem voz */ } }
