import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import { useGameOptional } from "../services/game";

// Respeita a opção "reduzir movimento" do sistema: sem laços de animação quando ligada.
export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  const app = useGameOptional()?.reduceMotion ?? false; // opção do próprio app (Configurações)
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce || app;
}

// Fica `true` quando `active` dura mais que `ms` (ex.: API lenta).
export function useSlow(active: boolean, ms: number) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!active) return;
    const timer = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(timer);
  }, [active, ms]);
  return slow;
}

// Número que "conta" de `from` até `target` (efeito de contagem do XP e da ofensiva).
export function useCountUp(target: number, opts: { from?: number; ms?: number; delay?: number } = {}) {
  const { from = 0, ms = 900, delay = 400 } = opts;
  const reduce = useReduceMotion();
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (reduce) { setValue(target); return; }
    const v = new Animated.Value(from);
    const id = v.addListener(({ value: n }) => setValue(Math.round(n)));
    const anim = Animated.timing(v, { toValue: target, duration: ms, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    anim.start();
    return () => { v.removeListener(id); anim.stop(); };
  }, [target, from, ms, delay, reduce]);
  return value;
}
