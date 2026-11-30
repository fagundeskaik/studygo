import { ReactNode, useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Ellipse, Path, Rect } from "react-native-svg";
import { colors } from "../theme";
import { useReduceMotion } from "../hooks/motion";
import { useGame } from "../services/game";

// Robozinho do StudyGo, desenhado em SVG e dividido em camadas que se mexem separadas
// (corpo respirando, olhos piscando, braços, antena). Respeita "reduzir movimento".
export type EstadoMascote = "parado" | "feliz" | "animado" | "triste" | "pensando" | "dormindo";
const W = 320, H = 280;
const LIME = "#8fd8ff", NAVY = "#172550";

export function Mascote({ estado = "parado", size = 110, acessorio }: { estado?: EstadoMascote; size?: number; acessorio?: string | null }) {
  const reduce = useReduceMotion();
  const game = useGame();
  const item = acessorio === undefined ? game.equipped : acessorio; // acessório comprado na loja
  const w = size, h = (size * H) / W, k = size / W;
  const breathe = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const armR = useRef(new Animated.Value(0)).current;
  const armL = useRef(new Animated.Value(0)).current;
  const jump = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    [breathe, armR, armL, jump, sway, tick].forEach(v => v.setValue(0));
    blink.setValue(1);
    if (reduce) return;
    const running: Animated.CompositeAnimation[] = [];
    const loop = (anim: Animated.CompositeAnimation) => { const l = Animated.loop(anim); running.push(l); l.start(); };
    const to = (v: Animated.Value, value: number, ms: number, easing = Easing.inOut(Easing.quad)) => Animated.timing(v, { toValue: value, duration: ms, easing, useNativeDriver: true });
    const seq = Animated.sequence;
    const slow = estado === "dormindo";
    loop(seq([to(breathe, 1, slow ? 2600 : 1700), to(breathe, 0, slow ? 2600 : 1700)]));
    if (!slow) loop(seq([Animated.delay(2800), to(blink, 0.1, 90), to(blink, 1, 110)]));
    loop(seq([to(sway, 1, estado === "pensando" ? 600 : 1800), to(sway, 0, estado === "pensando" ? 600 : 1800)]));
    if (estado === "feliz") {
      loop(seq([to(armR, 1, 330), to(armR, 0, 330), to(armR, 1, 330), to(armR, 0, 330), Animated.delay(900)]));
      loop(seq([to(jump, 1, 260, Easing.out(Easing.quad)), to(jump, 0, 260, Easing.in(Easing.quad)), Animated.delay(1800)]));
    }
    if (estado === "animado") {
      loop(seq([to(jump, 1, 230, Easing.out(Easing.quad)), to(jump, 0, 230, Easing.in(Easing.quad))]));
      loop(seq([to(armR, 1, 180), to(armR, 0, 180)]));
      loop(seq([to(armL, 1, 180), to(armL, 0, 180)]));
    }
    if (estado === "animado" || estado === "pensando" || estado === "dormindo") loop(to(tick, 3, 1800, Easing.linear));
    return () => running.forEach(a => a.stop());
  }, [estado, reduce, breathe, blink, armR, armL, jump, sway, tick]);

  const deg = (v: Animated.Value, a: string, b: string) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const triste = estado === "triste";
  const jumpY = jump.interpolate({ inputRange: [0, 1], outputRange: [0, -(estado === "animado" ? 22 : 10) * (size / 110)] });
  const rightArm = estado === "animado" ? deg(armR, "-12deg", "18deg") : deg(armR, "0deg", "-34deg");
  const leftArm = estado === "animado" ? deg(armL, "12deg", "-18deg") : deg(armL, "0deg", "0deg");
  const antenna = deg(sway, "-4deg", "4deg");
  const eyeShift = estado === "pensando" ? [{ translateX: 8 * k }, { translateY: -8 * k }] : [];

  const layer = (children: ReactNode, style?: object) => (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: 0, width: w, height: h }, style]}>
      <Svg width={w} height={h} viewBox={`0 0 ${W} ${H}`}>{children}</Svg>
    </Animated.View>
  );
  const at = (x: number, y: number) => ({ position: "absolute" as const, left: x * k, top: y * k });
  const dotOpacity = (i: number) => tick.interpolate({ inputRange: [i, i + 0.5, i + 1], outputRange: [0.2, 1, 0.2], extrapolate: "clamp" });
  const twinkle = tick.interpolate({ inputRange: [0, 1.5, 3], outputRange: [0.25, 1, 0.25] });

  const happyEyes = <Path d="m117 118 13 12-13 12m79-24-13 12 13 12" fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
  const closedEyes = <Path d="M117 134q13 11 26 0M183 134q13 11 26 0" fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" />;
  const round = (r: number) => (<><Ellipse cx={130} cy={131} rx={r} ry={r} fill={LIME} /><Ellipse cx={196} cy={131} rx={r} ry={r} fill={LIME} /></>);
  const eyes = estado === "feliz" || estado === "animado" ? happyEyes : estado === "dormindo" ? closedEyes : round(triste ? 6 : estado === "pensando" ? 8 : 9);
  const mouth = (() => {
    const stroke = { fill: "none", stroke: NAVY, strokeWidth: 7, strokeLinecap: "round" as const };
    if (estado === "animado") return <Path d="M137 188q23 34 46 0z" fill={NAVY} />;
    if (estado === "feliz") return <Path d="M141 195q18 16 37 0" {...stroke} />;
    if (triste) return <Path d="M141 207q18-16 37 0" {...stroke} />;
    if (estado === "pensando") return <Path d="M148 199h24" {...stroke} />;
    if (estado === "dormindo") return <Path d="M150 199q10 6 20 0" {...stroke} />;
    return <Path d="M146 197q14 10 28 0" {...stroke} />;
  })();

  return (
    <Animated.View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: w, height: h, transform: [{ translateY: jumpY }] }}>
      {layer(<><Ellipse cx={159} cy={253} rx={98} ry={12} fill="#162452" opacity={0.1} /><Path d="M117 224l-13 27m102-27 16 27" stroke={colors.limb} strokeWidth={19} strokeLinecap="round" /></>)}
      {layer(<Path d="M78 116L39 79" stroke={colors.limb} strokeWidth={19} strokeLinecap="round" />, { transformOrigin: "24% 41%", transform: [{ rotate: triste ? "-85deg" : "0deg" }, { rotate: leftArm }] })}
      {layer(<Path d="M238 112l42-37" stroke={colors.limb} strokeWidth={19} strokeLinecap="round" />, { transformOrigin: "74% 40%", transform: [{ rotate: triste ? "85deg" : "0deg" }, { rotate: rightArm }] })}
      <Animated.View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "50% 83%", transform: [{ scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }}>
        {layer(<><Rect x={73} y={56} width={173} height={177} rx={58} fill={LIME} /><Rect x={92} y={92} width={133} height={78} rx={32} fill={NAVY} /></>)}
        {layer(<Path d="M108 57c14-38 60-44 83-7" fill="none" stroke={colors.limb} strokeWidth={8} strokeLinecap="round" />, { transformOrigin: "47% 20%", transform: [{ rotate: triste ? "24deg" : "0deg" }, { rotate: antenna }] })}
        {layer(eyes, { transformOrigin: "51% 47%", transform: [...eyeShift, { scaleY: blink }] })}
        {layer(mouth)}
        {item === "oculos" && layer(<><Rect x={106} y={102} width={48} height={58} rx={16} fill="none" stroke="#ffcc33" strokeWidth={7} /><Rect x={172} y={102} width={48} height={58} rx={16} fill="none" stroke="#ffcc33" strokeWidth={7} /><Path d="M154 128h18" stroke="#ffcc33" strokeWidth={7} strokeLinecap="round" /></>)}
        {item === "bone" && layer(<><Path d="M80 78q79-58 158 0z" fill="#4f7cff" stroke="#2c4fcc" strokeWidth={5} strokeLinejoin="round" /><Path d="M80 78h-24q6 12 26 12z" fill="#2c4fcc" /></>)}
        {item === "coroa" && layer(<Path d="M118 62l8-30 20 18 14-26 14 26 20-18 8 30z" fill="#ffcc33" stroke="#b88400" strokeWidth={5} strokeLinejoin="round" />)}
        {triste && layer(<Path d="M238 72q12 20 0 28q-12-8 0-28z" fill="#7fc8ff" />)}
        {estado === "pensando" && [0, 1, 2].map(i => (
          <Animated.View key={i} style={[at(196 + i * 24, 22), { width: 9 * k * 3, height: 9 * k * 3, borderRadius: 20, backgroundColor: colors.limb, opacity: dotOpacity(i) }]} />
        ))}
        {estado === "dormindo" && [["Z", 244, 40, 26], ["z", 274, 14, 18]].map(([ch, x, y, fs]) => (
          <Animated.Text key={String(ch)} style={[at(Number(x), Number(y)), { fontSize: Number(fs) * k * 3, fontWeight: "800", color: colors.limb, opacity: tick.interpolate({ inputRange: [0, 1.5, 3], outputRange: [0, 1, 0] }), transform: [{ translateY: tick.interpolate({ inputRange: [0, 3], outputRange: [0, -26 * k * 3] }) }] }]}>{String(ch)}</Animated.Text>
        ))}
        {estado === "animado" && [[20, 50, "#a5a0ff", 16], [280, 100, "#ff9ec4", 16], [10, 150, "#ffc27a", 14], [290, 180, LIME, 14], [50, 225, "#7fc8ff", 14]].map(([x, y, c, s], i) => (
          <Animated.View key={i} style={[at(Number(x), Number(y)), { width: Number(s) * k * 3, height: Number(s) * k * 3, borderRadius: i % 2 ? 3 : 20, backgroundColor: String(c), opacity: twinkle }]} />
        ))}
        {layer(<><Ellipse cx={265} cy={35} rx={18} ry={18} fill="#a5a0ff" /><Path d="M41 184v22m-11-11h22" stroke="#a5a0ff" strokeWidth={6} strokeLinecap="round" /></>)}
      </Animated.View>
    </Animated.View>
  );
}
