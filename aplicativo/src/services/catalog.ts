import type { NomeIcone } from "../components/Icones";
// Itens da loja e missões diárias. Tudo guardado no celular (a API não tem loja nem missões).
export const PRECO_VIDAS = 20;
export const ACESSORIOS = [
  { id: "oculos", nome: "Óculos escuros", preco: 40, icone: "oculosSol" as NomeIcone },
  { id: "bone", nome: "Boné azul", preco: 60, icone: "bone" as NomeIcone },
  { id: "coroa", nome: "Coroa dourada", preco: 100, icone: "coroa" as NomeIcone },
];
export const MISSOES = [
  { id: "xp", titulo: "Ganhe 20 XP hoje", meta: 20, gemas: 10, icone: "raio" as NomeIcone },
  { id: "licao", titulo: "Conclua 1 lição", meta: 1, gemas: 10, icone: "livros" as NomeIcone },
  { id: "acertos", titulo: "Acerte 5 exercícios", meta: 5, gemas: 15, icone: "alvo" as NomeIcone },
];
