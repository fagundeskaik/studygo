import { Image, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from "react-native-svg";
import { AVATAR_PADRAO, AvatarConfig, CORES_CABELO, CORES_OLHOS, CORES_ROUPA, FUNDOS, PELES } from "../services/avatar";
import { useGame } from "../services/game";

const TRACO = "#3d2418";
const pegar = <T,>(lista: T[], i: number) => lista[Math.max(0, Math.min(i, lista.length - 1))];

// Avatar cartoon desenhado em SVG. modo "rosto" mostra só o rosto (perfil); "completo" mostra busto com roupa (editor).
export function AvatarDesenho({ config = AVATAR_PADRAO, size = 96, modo = "rosto" }: { config?: AvatarConfig; size?: number; modo?: "rosto" | "completo" }) {
  const pele = pegar(PELES, config.pele), cabelo = pegar(CORES_CABELO, config.corCabelo), iris = pegar(CORES_OLHOS, config.corOlhos), roupa = pegar(CORES_ROUPA, config.corRoupa), fundo = pegar(FUNDOS, config.fundo);
  const linha = { stroke: TRACO, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const cab = { fill: cabelo, stroke: TRACO, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  // Cabelos desenhados para COBRIR o topo da cabeça (o rosto é uma elipse com topo em y=38).
  const frente = {
    curto: <Path d="M48 90 C42 44 66 24 100 24 C134 24 158 44 152 90 C150 74 140 60 120 57 C108 68 88 64 76 57 C58 62 50 76 48 90Z" {...cab} />,
    topete: <Path d="M48 90 C38 36 70 6 112 16 C148 24 160 50 152 90 C150 74 142 60 124 54 C106 62 84 58 72 70 C58 72 50 80 48 90Z" {...cab} />,
    cacheado: <G {...cab}><Circle cx={100} cy={34} r={22} /><Circle cx={72} cy={42} r={19} /><Circle cx={128} cy={42} r={19} /><Circle cx={54} cy={62} r={15} /><Circle cx={146} cy={62} r={15} /><Circle cx={50} cy={84} r={11} /><Circle cx={150} cy={84} r={11} /><Circle cx={86} cy={56} r={13} /><Circle cx={114} cy={56} r={13} /><Circle cx={66} cy={60} r={11} /><Circle cx={134} cy={60} r={11} /></G>,
    moicano: <><Path d="M52 86 C50 54 72 42 100 42 C128 42 150 54 148 86 C144 66 126 54 100 54 C74 54 56 66 52 86Z" fill={cabelo} opacity={0.45} /><Path d="M84 62 C82 34 90 12 100 6 C110 12 118 34 116 62 C108 55 92 55 84 62Z" {...cab} /></>,
  } as Record<string, JSX.Element>;
  const estiloFrente = config.cabelo === "careca" ? null : frente[config.cabelo] ?? frente.curto;
  const atras = ({
    longo: <Path d="M44 96 C38 34 66 20 100 20 C134 20 162 34 156 96 L162 172 Q100 186 38 172Z" {...cab} />,
    rabo: <Path d="M136 44 C176 32 200 76 184 128 C172 104 160 92 146 86Z" {...cab} />,
    coque: <Circle cx={100} cy={23} r={17} {...cab} />,
    afro: <Circle cx={100} cy={68} r={64} {...cab} />,
  } as Record<string, JSX.Element>)[config.cabelo] ?? null;
  const frenteExtra = config.cabelo === "longo" || config.cabelo === "rabo" || config.cabelo === "coque" || config.cabelo === "afro" ? frente.curto : null;

  // Rosto "fofo": olhos coloridos com brilho (sem branco arregalado), sobrancelhas suaves e boca pequena.
  const olho = (cx: number, lado: number) => {
    const cy = 98;
    if (config.olhos === "feliz") return <Path d={`M${cx - 9} ${cy + 3} Q${cx} ${cy - 9} ${cx + 9} ${cy + 3}`} fill="none" {...linha} strokeWidth={3.6} />;
    return (
      <G>
        {config.olhos === "estrela"
          ? <Polygon points={`${cx},${cy - 12} ${cx + 3.5},${cy - 4} ${cx + 12},${cy - 4} ${cx + 5},${cy + 2} ${cx + 8},${cy + 11} ${cx},${cy + 6} ${cx - 8},${cy + 11} ${cx - 5},${cy + 2} ${cx - 12},${cy - 4} ${cx - 3.5},${cy - 4}`} fill="#ffcc33" stroke={TRACO} strokeWidth={1.8} strokeLinejoin="round" />
          : <><Ellipse cx={cx} cy={cy} rx={9.5} ry={11.5} fill={iris} /><Ellipse cx={cx} cy={cy + 1} rx={5.2} ry={6.4} fill="#1b1410" /><Circle cx={cx - 3.2} cy={cy - 3.6} r={3.3} fill="#ffffff" /><Circle cx={cx + 3.6} cy={cy + 4} r={1.7} fill="#ffffff" /></>}
        <Path d={`M${cx - 11} ${cy - 4} Q${cx} ${cy - 15} ${cx + 11} ${cy - 4}`} fill="none" stroke={TRACO} strokeWidth={3.2} strokeLinecap="round" />
        {config.olhos === "cilios" && <Path d={`M${cx + lado * 11} ${cy - 6} l${lado * 5} -3 M${cx + lado * 12} ${cy - 1} l${lado * 6} -1`} fill="none" stroke={TRACO} strokeWidth={2.4} strokeLinecap="round" />}
      </G>
    );
  };
  const sobr = (cx: number, lado: number) => {
    const grossura = config.sobrancelha === "grossa" ? 5.5 : config.sobrancelha === "fina" ? 2.2 : 3.6;
    // "brava" virou "marcante": só uma leve inclinação, nada de cara fechada.
    const d = config.sobrancelha === "brava" ? `M${cx - 10} ${lado < 0 ? 77 : 74} Q${cx} 71 ${cx + 10} ${lado < 0 ? 74 : 77}` : `M${cx - 10} 76 Q${cx} 70 ${cx + 10} 76`;
    return <Path d={d} fill="none" stroke={cabelo === "#e8e1d3" ? "#8a8271" : cabelo} strokeWidth={grossura} strokeLinecap="round" opacity={0.9} />;
  };
  const boca = ({
    sorriso: <Path d="M89 123 Q100 133 111 123" fill="none" {...linha} strokeWidth={3} />,
    aberto: <><Path d="M88 120 Q100 125 112 120 Q111 138 100 138 Q89 138 88 120Z" fill="#8b2c3b" stroke={TRACO} strokeWidth={2.4} strokeLinejoin="round" /><Path d="M93 133 Q100 128 107 133 Q104 138 100 138 Q96 138 93 133Z" fill="#ff8fa3" /></>,
    neutra: <Path d="M92 127 Q100 130 108 127" fill="none" {...linha} strokeWidth={3} />,
    lingua: <><Path d="M89 123 Q100 133 111 123" fill="none" {...linha} strokeWidth={3} /><Path d="M96 130 Q96 141 102 141 Q108 141 107 129Z" fill="#ff8fa3" stroke={TRACO} strokeWidth={1.8} strokeLinejoin="round" /></>,
  } as Record<string, JSX.Element>)[config.boca] ?? null;
  const oculos = ({
    redondo: <G fill="none" stroke="#1f2937" strokeWidth={3.5}><Circle cx={79} cy={96} r={16} /><Circle cx={121} cy={96} r={16} /><Path d="M95 96 L105 96" /></G>,
    quadrado: <G fill="none" stroke="#1f2937" strokeWidth={3.5}><Rect x={62} y={82} width={32} height={26} rx={7} /><Rect x={106} y={82} width={32} height={26} rx={7} /><Path d="M94 94 L106 94" /></G>,
    sol: <G stroke="#111" strokeWidth={3}><Rect x={60} y={82} width={36} height={26} rx={9} fill="#111827" /><Rect x={104} y={82} width={36} height={26} rx={9} fill="#111827" /><Path d="M96 92 L104 92" fill="none" /><Path d="M68 88 L76 88" stroke="#ffffff" opacity={0.6} /></G>,
  } as Record<string, JSX.Element>)[config.oculos] ?? null;

  const gola = ({
    camiseta: <Path d="M80 148 Q100 170 120 148Z" fill={pele} {...linha} strokeWidth={2.5} />,
    moletom: <><Path d="M66 150 Q100 188 134 150 Q124 160 100 162 Q76 160 66 150Z" fill="rgba(0,0,0,0.25)" stroke={TRACO} strokeWidth={2} /><Path d="M92 166 L92 186 M108 166 L108 186" stroke="#f3f4f6" strokeWidth={3} strokeLinecap="round" /></>,
    social: <><Path d="M80 148 L100 174 L90 150Z M120 148 L100 174 L110 150Z" fill="#ffffff" stroke={TRACO} strokeWidth={2} /><Path d="M96 174 L104 174 L109 198 L100 204 L91 198Z" fill="#c0392b" stroke={TRACO} strokeWidth={2} /></>,
    jaqueta: <><Path d="M100 150 L100 205" stroke="#e5e7eb" strokeWidth={4} /><Path d="M76 148 L100 160 L124 148" fill="none" stroke={TRACO} strokeWidth={3} /></>,
    heroi: <><Path d="M80 148 Q100 168 120 148Z" fill={pele} {...linha} strokeWidth={2.5} /><Polygon points="100,166 105,178 118,178 108,186 112,198 100,190 88,198 92,186 82,178 95,178" fill="#ffd84d" stroke={TRACO} strokeWidth={2} /></>,
  } as Record<string, JSX.Element>)[config.roupa] ?? null;

  // "rosto" aproxima na cabeça; "completo" mostra o busto inteiro.
  const caixa = modo === "rosto" ? "22 4 156 156" : "0 0 200 200"; // "rosto" inclui o topo do cabelo
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", backgroundColor: fundo }}>
      <Svg width={size} height={size} viewBox={caixa}>
        <Rect x={-10} y={-10} width={220} height={220} fill={fundo} />
        {atras}
        <Path d="M22 205 Q26 148 100 146 Q174 148 178 205Z" fill={roupa} stroke={TRACO} strokeWidth={3} />
        <Rect x={86} y={120} width={28} height={36} rx={12} fill={pele} stroke={TRACO} strokeWidth={3} />
        {gola}
        <Ellipse cx={53} cy={98} rx={8} ry={12} fill={pele} {...linha} strokeWidth={2.5} />
        <Ellipse cx={147} cy={98} rx={8} ry={12} fill={pele} {...linha} strokeWidth={2.5} />
        <Ellipse cx={100} cy={92} rx={47} ry={54} fill={pele} {...linha} />
        {frenteExtra}
        {estiloFrente}
        <Circle cx={66} cy={112} r={9} fill="#ff8fa3" opacity={0.4} /><Circle cx={134} cy={112} r={9} fill="#ff8fa3" opacity={0.4} />
        {sobr(79, -1)}{sobr(121, 1)}
        {olho(79, -1)}{olho(121, 1)}
        <Path d="M98 108 Q100 111 103 108" fill="none" stroke={TRACO} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
        {boca}
        {oculos}
      </Svg>
    </View>
  );
}

// Avatar do usuário: usa a foto escolhida (se houver) ou o boneco cartoon.
export function Avatar({ size = 96, modo = "rosto", forcarDesenho }: { size?: number; modo?: "rosto" | "completo"; forcarDesenho?: boolean }) {
  const game = useGame();
  if (game.foto && game.usarFoto && !forcarDesenho) {
    return <Image accessibilityLabel="Sua foto de perfil" source={{ uri: game.foto }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: "#d5d8e0" }} />;
  }
  return <View accessible accessibilityLabel="Seu avatar"><AvatarDesenho config={game.avatar} size={size} modo={modo} /></View>;
}
