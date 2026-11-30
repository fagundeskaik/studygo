import * as Haptics from "expo-haptics";
import { playSound, setSoundEnabled } from "./sound";

// Vibração e sons opcionais. Nunca quebram o app se o aparelho não suportar.
let hapticsOn = true;
export function setFeedbackPrefs(prefs: { haptics: boolean; sound: boolean }) { hapticsOn = prefs.haptics; setSoundEnabled(prefs.sound); }
function run(fn: () => Promise<void>) {
  if (!hapticsOn) return;
  try { fn().catch(() => undefined); } catch { /* sem suporte */ }
}
export const feedback = {
  // Todo toque em botão faz um "pop" curto (se os sons estiverem ligados).
  tap: () => { run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)); playSound("toque"); },
  select: () => { run(() => Haptics.selectionAsync()); playSound("escolha"); },
  success: () => { run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); playSound("moeda"); },
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  acerto: () => { run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); playSound("acerto"); },
  erro: () => { run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)); playSound("erro"); },
  fim: () => { run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); playSound("fim"); },
};
