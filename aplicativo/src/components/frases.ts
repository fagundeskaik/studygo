// Frases curtas do robô.
export const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
export const ACERTOS = ["Muito bem!", "Isso aí!", "Mandou bem!", "Perfeito!", "Boa, continue assim!"];
export const ERROS = ["Quase! Leia a explicação.", "Tudo bem errar: é assim que se aprende.", "Calma, você consegue!", "Ainda não, mas está perto."];
export function mensagemFinal(precisao: number) {
  if (precisao === 100) return "Perfeito! Nenhum erro. Você é demais!";
  if (precisao >= 70) return "Ótimo resultado! Cada lição te deixa mais forte.";
  return "Você terminou! Revisar ajuda a fixar: continue firme.";
}
