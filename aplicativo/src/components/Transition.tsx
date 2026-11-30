import { ReactNode, useEffect, useRef } from "react";
import { Animated } from "react-native";
import { useReduceMotion } from "../hooks/motion";

// Entrada suave (fade + subida) a cada troca de tela; o `key` do pai refaz a animação.
export function Transition({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();
  const value = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) { value.setValue(1); return; }
    Animated.timing(value, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [reduce, value]);
  return <Animated.View style={{ flex: 1, opacity: value, transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>{children}</Animated.View>;
}
