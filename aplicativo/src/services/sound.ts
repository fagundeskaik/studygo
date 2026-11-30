import { createAudioPlayer, AudioPlayer } from "expo-audio";

// Sons curtos das lições (opcionais: liga/desliga em Configurações). Qualquer falha é silenciosa.
const sources = {
  acerto: require("../../assets/sounds/acerto.wav"),
  erro: require("../../assets/sounds/erro.wav"),
  fim: require("../../assets/sounds/fim.wav"),
  toque: require("../../assets/sounds/toque.wav"),
  escolha: require("../../assets/sounds/escolha.wav"),
  moeda: require("../../assets/sounds/moeda.wav"),
};
export type SomNome = keyof typeof sources;
let enabled = true;
const players: Partial<Record<SomNome, AudioPlayer>> = {};

export function setSoundEnabled(value: boolean) { enabled = value; }
export function playSound(name: SomNome) {
  if (!enabled) return;
  try {
    let player = players[name];
    if (!player) { player = createAudioPlayer(sources[name]); players[name] = player; }
    Promise.resolve(player.seekTo(0)).catch(() => undefined);
    player.play();
  } catch { /* sem áudio neste aparelho */ }
}
