// Catálogo do avatar cartoon: cores livres e estilos (alguns custam gemas ou são exclusivos do Premium).
export type AvatarConfig = {
  pele: number; cabelo: string; corCabelo: number; olhos: string; corOlhos: number; sobrancelha: string;
  boca: string; oculos: string; roupa: string; corRoupa: number; fundo: number;
};
export const AVATAR_PADRAO: AvatarConfig = { pele: 1, cabelo: "curto", corCabelo: 1, olhos: "normal", corOlhos: 2, sobrancelha: "normal", boca: "sorriso", oculos: "nenhum", roupa: "camiseta", corRoupa: 2, fundo: 0 };

export const PELES = ["#ffdbb4", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#5c3a21"];
export const CORES_CABELO = ["#2b1b12", "#5a3825", "#a0522d", "#d9a441", "#e8e1d3", "#c0392b", "#3b6fe0", "#8b5cf6", "#ec4899", "#10b981"];
export const CORES_OLHOS = ["#2b1b12", "#5a3825", "#2e6fdb", "#2e8b57", "#7a5cff", "#6b7280"];
export const CORES_ROUPA = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#111827", "#f3f4f6"];
export const FUNDOS = ["#cfe8a8", "#bfdcff", "#ffd9b3", "#e6d4ff", "#ffc9d6", "#c9f2ea", "#fff0a8", "#d5d8e0"];

export type Opcao = { id: string; nome: string; preco: number; premium?: boolean };
export type CampoEstilo = "cabelo" | "olhos" | "sobrancelha" | "boca" | "oculos" | "roupa";
export const OPCOES: Record<CampoEstilo, Opcao[]> = {
  cabelo: [
    { id: "curto", nome: "Curto", preco: 0 }, { id: "longo", nome: "Longo", preco: 0 }, { id: "cacheado", nome: "Cacheado", preco: 0 }, { id: "careca", nome: "Careca", preco: 0 },
    { id: "topete", nome: "Topete", preco: 30 }, { id: "rabo", nome: "Rabo de cavalo", preco: 40 }, { id: "coque", nome: "Coque", preco: 40 }, { id: "afro", nome: "Black power", preco: 50 }, { id: "moicano", nome: "Moicano", preco: 60, premium: true },
  ],
  olhos: [
    { id: "normal", nome: "Normais", preco: 0 }, { id: "feliz", nome: "Felizes", preco: 0 }, { id: "cilios", nome: "Cílios", preco: 20 }, { id: "estrela", nome: "Estrela", preco: 50, premium: true },
  ],
  sobrancelha: [{ id: "normal", nome: "Normal", preco: 0 }, { id: "grossa", nome: "Grossa", preco: 0 }, { id: "fina", nome: "Fina", preco: 0 }, { id: "brava", nome: "Marcante", preco: 15 }],
  boca: [{ id: "sorriso", nome: "Sorriso", preco: 0 }, { id: "aberto", nome: "Feliz", preco: 0 }, { id: "neutra", nome: "Neutra", preco: 0 }, { id: "lingua", nome: "Língua", preco: 20 }],
  oculos: [{ id: "nenhum", nome: "Sem óculos", preco: 0 }, { id: "redondo", nome: "Redondo", preco: 30 }, { id: "quadrado", nome: "Quadrado", preco: 30 }, { id: "sol", nome: "De sol", preco: 60 }],
  roupa: [
    { id: "camiseta", nome: "Camiseta", preco: 0 }, { id: "moletom", nome: "Moletom", preco: 40 }, { id: "social", nome: "Social", preco: 60 },
    { id: "jaqueta", nome: "Jaqueta", preco: 80 }, { id: "heroi", nome: "Herói", preco: 120, premium: true },
  ],
};
export const chaveItem = (campo: CampoEstilo, id: string) => `${campo}:${id}`;
export const precoDe = (campo: CampoEstilo, id: string) => OPCOES[campo].find(o => o.id === id);
