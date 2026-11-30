import Svg, { Circle, Ellipse, Path, Polygon, Rect } from "react-native-svg";

// Ícones desenhados em SVG (nada de emoji). Dois tipos:
//  - de traço: usam a cor recebida em `cor` (acompanham o tema claro/escuro);
//  - coloridos: ilustrações planas com cores próprias (gema, chama, coração, troféu...).
export type NomeIcone =
  | "pele" | "cabelo" | "olhos" | "sobrancelha" | "boca" | "oculos" | "roupa" | "fundo" | "foto" | "galeria" | "gema" | "cadeado" | "estrela" | "check" | "dado" | "desfazer" | "lixeira"
  | "casa" | "halter" | "usuario" | "voltar" | "fechar" | "falante" | "parar" | "repetir" | "infinito" | "lupa" | "banco" | "documento" | "clique" | "escudo" | "globo" | "bussola" | "regua"
  | "trofeuLinha" | "pacote" | "calculadora" | "lampada" | "peca" | "livro" | "bandeira" | "codigo" | "lapis" | "relogio"
  | "chama" | "chamaApagada" | "raio" | "coracao" | "gemaCor" | "trofeu" | "presente" | "estrelaCor" | "medalhaOuro" | "medalhaPrata" | "medalhaBronze" | "foguete" | "alvo" | "capelo"
  | "cometa" | "paleta" | "coroa" | "bone" | "oculosSol" | "sacola" | "livros";

export function Icone({ nome, cor, tam = 24, espessura = 2 }: { nome: NomeIcone; cor: string; tam?: number; espessura?: number }) {
  const traco = { stroke: cor, strokeWidth: espessura, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  let desenho;
  switch (nome) {
    // ---------- de traço ----------
    case "pele": desenho = <Path d="M12 3.2 C12 3.2 5.5 10.2 5.5 14.5 a6.5 6.5 0 0 0 13 0 C18.5 10.2 12 3.2 12 3.2Z" {...traco} />; break;
    case "cabelo": desenho = <Path d="M4.5 16 V13 C4.5 7.5 7.8 4 12 4 C16.2 4 19.5 7.5 19.5 13 V16 H17 V12.5 C14 12.5 10.8 11 9.6 8 C8.6 10.4 7.4 11.8 7 12.5 V16Z" {...traco} />; break;
    case "olhos": desenho = <><Path d="M2.5 12 C5 7.5 8.5 6 12 6 C15.5 6 19 7.5 21.5 12 C19 16.5 15.5 18 12 18 C8.5 18 5 16.5 2.5 12Z" {...traco} /><Circle cx={12} cy={12} r={3} {...traco} /></>; break;
    case "sobrancelha": desenho = <Path d="M3.5 14.5 Q12 3.5 20.5 14.5" {...traco} strokeWidth={espessura + 1} />; break;
    case "boca": desenho = <Path d="M4.5 10 Q12 21 19.5 10" {...traco} />; break;
    case "oculos": desenho = <><Circle cx={7} cy={13} r={4.2} {...traco} /><Circle cx={17} cy={13} r={4.2} {...traco} /><Path d="M11.2 12.6 H12.8 M2.8 11.5 L3.8 8.5 M21.2 11.5 L20.2 8.5" {...traco} /></>; break;
    case "roupa": desenho = <Path d="M8.5 4 L3.5 7.5 L6 11 L8 9.8 V20 H16 V9.8 L18 11 L20.5 7.5 L15.5 4 C14.8 6 9.2 6 8.5 4Z" {...traco} />; break;
    case "fundo": case "galeria": desenho = <><Rect x={3.5} y={4.5} width={17} height={15} rx={3} {...traco} /><Circle cx={9} cy={10} r={1.8} {...traco} /><Path d="M4 18 L10 12.5 L14 16 L16.5 13.5 L20 17" {...traco} /></>; break;
    case "foto": desenho = <><Path d="M3.5 8 A2 2 0 0 1 5.5 6 H8 L9.5 4 H14.5 L16 6 H18.5 A2 2 0 0 1 20.5 8 V17.5 A2 2 0 0 1 18.5 19.5 H5.5 A2 2 0 0 1 3.5 17.5Z" {...traco} /><Circle cx={12} cy={12.5} r={3.5} {...traco} /></>; break;
    case "gema": desenho = <Path d="M7 4 H17 L21 9.5 L12 20.5 L3 9.5Z M3 9.5 H21 M9 9.5 L12 20.5 L15 9.5 M9 9.5 L7 4 M15 9.5 L17 4" {...traco} />; break;
    case "cadeado": desenho = <><Rect x={5} y={10.5} width={14} height={9.5} rx={2.5} {...traco} /><Path d="M8 10.5 V8 a4 4 0 0 1 8 0 V10.5" {...traco} /></>; break;
    case "estrela": desenho = <Path d="M12 3.5 L14.6 9 L20.5 9.7 L16.2 13.8 L17.4 19.7 L12 16.8 L6.6 19.7 L7.8 13.8 L3.5 9.7 L9.4 9Z" {...traco} />; break;
    case "check": desenho = <Path d="M5 12.5 L10 17.5 L19 7" {...traco} strokeWidth={espessura + 1} />; break;
    case "dado": desenho = <><Rect x={4} y={4} width={16} height={16} rx={4} {...traco} /><Circle cx={9} cy={9} r={1} fill={cor} /><Circle cx={15} cy={15} r={1} fill={cor} /><Circle cx={12} cy={12} r={1} fill={cor} /><Circle cx={15} cy={9} r={1} fill={cor} /><Circle cx={9} cy={15} r={1} fill={cor} /></>; break;
    case "desfazer": desenho = <><Path d="M8 5 L4 9 L8 13" {...traco} /><Path d="M4 9 H14 a5 5 0 0 1 0 10 H8" {...traco} /></>; break;
    case "lixeira": desenho = <Path d="M4.5 7 H19.5 M9.5 7 V4.5 H14.5 V7 M6.5 7 L7.3 19.5 H16.7 L17.5 7 M10 11 V16 M14 11 V16" {...traco} />; break;
    case "casa": desenho = <Path d="M4 11 L12 4 L20 11 V20 H14.5 V14.5 H9.5 V20 H4Z" {...traco} />; break;
    case "halter": desenho = <Path d="M3 10 V14 M6 8 V16 M18 8 V16 M21 10 V14 M6 12 H18" {...traco} strokeWidth={espessura + 0.6} />; break;
    case "usuario": desenho = <><Circle cx={12} cy={8} r={4} {...traco} /><Path d="M4.5 20 C5 15.5 8 14 12 14 C16 14 19 15.5 19.5 20" {...traco} /></>; break;
    case "voltar": desenho = <Path d="M19 12 H5 M11 6 L5 12 L11 18" {...traco} />; break;
    case "fechar": desenho = <Path d="M6 6 L18 18 M18 6 L6 18" {...traco} strokeWidth={espessura + 0.5} />; break;
    case "falante": desenho = <><Path d="M4 10 V14 H8 L13 18 V6 L8 10Z" {...traco} /><Path d="M16 9.5 C17.5 11 17.5 13 16 14.5 M18.5 7 C21 10 21 14 18.5 17" {...traco} /></>; break;
    case "parar": desenho = <Rect x={7} y={7} width={10} height={10} rx={2} {...traco} fill={cor} />; break;
    case "repetir": desenho = <Path d="M4 12 A8 8 0 0 1 18.5 7.5 M20 4 V8.5 H15.5 M20 12 A8 8 0 0 1 5.5 16.5 M4 20 V15.5 H8.5" {...traco} />; break;
    case "infinito": desenho = <Path d="M7.5 8.5 C4.5 8.5 4.5 15.5 7.5 15.5 C11 15.5 13 8.5 16.5 8.5 C19.5 8.5 19.5 15.5 16.5 15.5 C13 15.5 11 8.5 7.5 8.5Z" {...traco} />; break;
    case "lupa": desenho = <><Circle cx={10.5} cy={10.5} r={6} {...traco} /><Path d="M15 15 L20 20" {...traco} /></>; break;
    case "banco": desenho = <><Path d="M5 6.5 C5 4.8 8 4 12 4 C16 4 19 4.8 19 6.5 C19 8.2 16 9 12 9 C8 9 5 8.2 5 6.5Z" {...traco} /><Path d="M5 6.5 V17.5 C5 19.2 8 20 12 20 C16 20 19 19.2 19 17.5 V6.5 M5 12 C5 13.7 8 14.5 12 14.5 C16 14.5 19 13.7 19 12" {...traco} /></>; break;
    case "documento": desenho = <Path d="M6 3.5 H14 L18 7.5 V20.5 H6Z M14 3.5 V7.5 H18 M9 12 H15 M9 15.5 H15" {...traco} />; break;
    case "clique": desenho = <Path d="M6 4 L18 11 L12 12.5 L9.5 19Z" {...traco} />; break;
    case "escudo": desenho = <><Path d="M12 3.5 L19 6 V12 C19 16.5 16 19.5 12 21 C8 19.5 5 16.5 5 12 V6Z" {...traco} /><Path d="M9 12 L11 14 L15 10" {...traco} /></>; break;
    case "globo": desenho = <><Circle cx={12} cy={12} r={8.5} {...traco} /><Path d="M3.5 12 H20.5 M12 3.5 C9 7 9 17 12 20.5 M12 3.5 C15 7 15 17 12 20.5" {...traco} /></>; break;
    case "bussola": desenho = <><Circle cx={12} cy={12} r={8.5} {...traco} /><Path d="M15.5 8.5 L13.5 13.5 L8.5 15.5 L10.5 10.5Z" {...traco} /></>; break;
    case "regua": desenho = <Path d="M3.5 15.5 L15.5 3.5 L20.5 8.5 L8.5 20.5Z M7 12 L9.5 14.5 M10 9 L12.5 11.5 M13 6 L15.5 8.5" {...traco} />; break;
    case "trofeuLinha": desenho = <Path d="M7 4 H17 V10 A5 5 0 0 1 7 10Z M7 5.5 H4 V8 A3 3 0 0 0 7 11 M17 5.5 H20 V8 A3 3 0 0 1 17 11 M12 15 V18 M9.5 18 H14.5 M8 20.5 H16" {...traco} />; break;
    case "pacote": desenho = <Path d="M12 3.5 L20 7.5 V16.5 L12 20.5 L4 16.5 V7.5Z M4 7.5 L12 11.5 L20 7.5 M12 11.5 V20.5" {...traco} />; break;
    case "calculadora": desenho = <><Rect x={5} y={3.5} width={14} height={17} rx={2.5} {...traco} /><Rect x={8} y={6.5} width={8} height={3} rx={0.8} {...traco} /><Circle cx={9} cy={13.5} r={0.9} fill={cor} /><Circle cx={12} cy={13.5} r={0.9} fill={cor} /><Circle cx={15} cy={13.5} r={0.9} fill={cor} /><Circle cx={9} cy={17} r={0.9} fill={cor} /><Circle cx={12} cy={17} r={0.9} fill={cor} /><Circle cx={15} cy={17} r={0.9} fill={cor} /></>; break;
    case "lampada": desenho = <Path d="M9.5 18 H14.5 M10 21 H14 M12 3.5 C8.5 3.5 6.5 6 6.5 8.8 C6.5 11 7.8 12.3 9 13.8 C9.6 14.6 9.8 15.3 9.8 16 H14.2 C14.2 15.3 14.4 14.6 15 13.8 C16.2 12.3 17.5 11 17.5 8.8 C17.5 6 15.5 3.5 12 3.5Z" {...traco} />; break;
    case "peca": desenho = <Path d="M5 8.5 H9.5 A2 2 0 1 1 13.5 8.5 H19 V13 A2 2 0 1 0 19 17 V20.5 H5Z" {...traco} />; break;
    case "livro": desenho = <Path d="M4 5.5 C6.5 4.2 9.5 4.2 12 6 C14.5 4.2 17.5 4.2 20 5.5 V18.5 C17.5 17.2 14.5 17.2 12 19 C9.5 17.2 6.5 17.2 4 18.5Z M12 6 V19" {...traco} />; break;
    case "bandeira": desenho = <Path d="M6 21 V4 M6 5 H18 L15.5 9 L18 13 H6" {...traco} />; break;
    case "codigo": desenho = <Path d="M8.5 8 L4.5 12 L8.5 16 M15.5 8 L19.5 12 L15.5 16 M13.5 6 L10.5 18" {...traco} />; break;
    case "lapis": desenho = <Path d="M4 20 L5 15.5 L16.5 4 L20 7.5 L8.5 19Z M14.5 6 L18 9.5" {...traco} />; break;
    case "relogio": desenho = <><Circle cx={12} cy={12.5} r={8.2} {...traco} /><Path d="M12 7.5 V12.5 L15.5 14.5" {...traco} /></>; break;
    // ---------- coloridos ----------
    case "chama": desenho = <><Path d="M12 2.5 C13 6 17.5 8 17.5 13.5 A5.5 5.5 0 0 1 6.5 13.5 C6.5 11 8 9.5 9 8 C9.5 9.5 10.5 10 11 9.5 C11.5 7 11 4.5 12 2.5Z" fill="#ff7a1a" /><Path d="M12 11 C12.8 13 14.5 13.8 14.5 16 A2.5 2.5 0 0 1 9.5 16 C9.5 14.5 11 13.5 12 11Z" fill="#ffd23f" /></>; break;
    case "chamaApagada": desenho = <><Path d="M12 2.5 C13 6 17.5 8 17.5 13.5 A5.5 5.5 0 0 1 6.5 13.5 C6.5 11 8 9.5 9 8 C9.5 9.5 10.5 10 11 9.5 C11.5 7 11 4.5 12 2.5Z" fill="#9aa3ad" /><Path d="M12 11 C12.8 13 14.5 13.8 14.5 16 A2.5 2.5 0 0 1 9.5 16 C9.5 14.5 11 13.5 12 11Z" fill="#c9cfd6" /></>; break;
    case "raio": desenho = <><Path d="M13.5 2.5 L5.5 13.5 H11 L10 21.5 L18.5 10 H13Z" fill="#ffc826" /><Path d="M13.5 2.5 L11 13.5 H11 L10 21.5 L12.5 11 H8.5Z" fill="#ffe27a" opacity={0.7} /></>; break;
    case "coracao": desenho = <><Path d="M12 20.5 C5 15.5 3 12 3 8.8 A4.8 4.8 0 0 1 12 6.5 A4.8 4.8 0 0 1 21 8.8 C21 12 19 15.5 12 20.5Z" fill="#ef4b5f" /><Ellipse cx={7.6} cy={8.6} rx={1.7} ry={1.1} fill="#ffffff" opacity={0.45} transform="rotate(-30 7.6 8.6)" /></>; break;
    case "gemaCor": desenho = <><Path d="M7 4 H17 L21.5 9.5 L12 21 L2.5 9.5Z" fill="#36c5f0" /><Path d="M7 4 L9.5 9.5 H2.5Z" fill="#8fe3ff" /><Path d="M7 4 H17 L14.5 9.5 H9.5Z" fill="#5fd3f7" /><Path d="M17 4 L21.5 9.5 H14.5Z" fill="#1fa9d6" /><Path d="M2.5 9.5 H9.5 L12 21Z" fill="#2bb4e0" /><Path d="M9.5 9.5 H14.5 L12 21Z" fill="#1b9dcb" /><Path d="M14.5 9.5 H21.5 L12 21Z" fill="#1389b5" /></>; break;
    case "trofeu": desenho = <><Path d="M7 4 H17 V10 A5 5 0 0 1 7 10Z" fill="#ffc233" /><Path d="M7 5.5 H4 V8 A3 3 0 0 0 7 11 M17 5.5 H20 V8 A3 3 0 0 1 17 11" stroke="#e59a00" strokeWidth={1.8} fill="none" strokeLinecap="round" /><Rect x={10.5} y={14.5} width={3} height={3.2} fill="#e59a00" /><Rect x={7.5} y={17.5} width={9} height={3} rx={1} fill="#c27a00" /><Path d="M9 5.5 V9.5" stroke="#ffe27a" strokeWidth={1.6} strokeLinecap="round" /></>; break;
    case "presente": desenho = <><Rect x={4} y={10} width={16} height={10.5} rx={2} fill="#8b7cf2" /><Rect x={3} y={7} width={18} height={4} rx={1.5} fill="#6f5fe0" /><Rect x={10.8} y={7} width={2.4} height={13.5} fill="#ffd23f" /><Path d="M12 7 C9 2.5 5.5 4.5 8 6.5 C9 7 11 7 12 7 C13 7 15 7 16 6.5 C18.5 4.5 15 2.5 12 7Z" fill="#ffd23f" /></>; break;
    case "estrelaCor": desenho = <Polygon points="12,2.8 14.8,8.6 21.2,9.4 16.5,13.8 17.8,20.2 12,17 6.2,20.2 7.5,13.8 2.8,9.4 9.2,8.6" fill="#ffc826" />; break;
    case "medalhaOuro": case "medalhaPrata": case "medalhaBronze": {
      const disco = nome === "medalhaOuro" ? "#ffc233" : nome === "medalhaPrata" ? "#c3ccd6" : "#d98a4e";
      const borda = nome === "medalhaOuro" ? "#e59a00" : nome === "medalhaPrata" ? "#8f9aa6" : "#a8612c";
      desenho = <><Path d="M8 2.5 H11 L13.4 9 H10.4Z M16 2.5 H13 L10.6 9 H13.6Z" fill="#ef4b5f" /><Circle cx={12} cy={15} r={6.3} fill={disco} stroke={borda} strokeWidth={1.4} /><Circle cx={12} cy={15} r={3.6} fill="none" stroke={borda} strokeWidth={1.2} opacity={0.7} /></>;
      break;
    }
    case "foguete": desenho = <><Path d="M12 2.5 C16 5 17 9.5 15.5 14 H8.5 C7 9.5 8 5 12 2.5Z" fill="#e8eef5" /><Circle cx={12} cy={9} r={1.9} fill="#36c5f0" /><Path d="M8.5 11.5 L5 15 V18 L8.5 15.5Z M15.5 11.5 L19 15 V18 L15.5 15.5Z" fill="#ef4b5f" /><Path d="M10 15.5 H14 L12 21Z" fill="#ff9a1a" /></>; break;
    case "alvo": desenho = <><Circle cx={12} cy={12} r={9} fill="#ef4b5f" /><Circle cx={12} cy={12} r={6.3} fill="#ffffff" /><Circle cx={12} cy={12} r={3.6} fill="#ef4b5f" /><Circle cx={12} cy={12} r={1.3} fill="#ffffff" /></>; break;
    case "capelo": desenho = <><Path d="M12 5 L22 9.5 L12 14 L2 9.5Z" fill="#3b4b7a" /><Path d="M6 12 V16 C6 17.5 9 19 12 19 C15 19 18 17.5 18 16 V12 L12 14.8Z" fill="#5368a3" /><Path d="M20 10.5 V16" stroke="#ffc233" strokeWidth={1.6} strokeLinecap="round" /></>; break;
    case "cometa": desenho = <><Path d="M13 11 L4 20 M11 8 L3 12 M16 13 L12 21" stroke="#ff9a1a" strokeWidth={2} strokeLinecap="round" /><Circle cx={16.2} cy={8} r={4.4} fill="#ffc233" /></>; break;
    case "paleta": desenho = <><Path d="M12 3.5 C6.8 3.5 3 7.2 3 12 C3 16.8 6.8 20.5 12 20.5 C13.6 20.5 14.2 19.4 13.6 18.2 C13 17 13.6 15.6 15.2 15.6 H17.5 C19.6 15.6 21 14.2 21 12 C21 7.2 17.2 3.5 12 3.5Z" fill="#f6d9a8" /><Circle cx={8} cy={10} r={1.6} fill="#ef4b5f" /><Circle cx={12} cy={7.5} r={1.6} fill="#36c5f0" /><Circle cx={16.5} cy={10} r={1.6} fill="#8b7cf2" /><Circle cx={7.6} cy={14.5} r={1.6} fill="#4cc38a" /></>; break;
    case "coroa": desenho = <><Path d="M4 18 L3 8 L8.5 12 L12 5 L15.5 12 L21 8 L20 18Z" fill="#ffc233" /><Rect x={4} y={17.5} width={16} height={3} rx={1.2} fill="#e59a00" /><Circle cx={12} cy={13.5} r={1.3} fill="#ef4b5f" /></>; break;
    case "bone": desenho = <><Path d="M4 15 C4 9 8 6.5 12 6.5 C16 6.5 20 9 20 15Z" fill="#4f7cff" /><Path d="M3 15 H22 C22 17 20 18.2 18 18.2 H8 C5 18.2 3 17 3 15Z" fill="#2c4fcc" /><Circle cx={12} cy={6.2} r={1.3} fill="#2c4fcc" /></>; break;
    case "oculosSol": desenho = <><Rect x={3} y={9} width={8} height={6.5} rx={2.6} fill="#1f2937" /><Rect x={13} y={9} width={8} height={6.5} rx={2.6} fill="#1f2937" /><Path d="M11 11 H13 M3 10.5 L1.8 8.5 M21 10.5 L22.2 8.5" stroke="#1f2937" strokeWidth={1.6} strokeLinecap="round" /><Path d="M5 11 L7 11 M15 11 L17 11" stroke="#ffffff" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} /></>; break;
    case "sacola": desenho = <><Path d="M5.5 8 H18.5 L19.5 20.5 H4.5Z" fill="#f472b6" /><Path d="M9 10 V7 A3 3 0 0 1 15 7 V10" stroke="#d6479a" strokeWidth={2} fill="none" strokeLinecap="round" /></>; break;
    case "livros": desenho = <><Rect x={3.5} y={6} width={5} height={14} rx={1.2} fill="#8b7cf2" /><Rect x={9.5} y={4} width={5} height={16} rx={1.2} fill="#36c5f0" /><Path d="M16 7.5 L20 6.5 L22.5 18.5 L18.5 19.5Z" fill="#ffc233" /></>; break;
  }
  return <Svg width={tam} height={tam} viewBox="0 0 24 24">{desenho}</Svg>;
}
