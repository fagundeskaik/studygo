export type Mode = "light" | "dark" | "contrast";

const light = {
  navy: "#172550", strong: "#172550", primary: "#172550", onPrimary: "#ffffff", ink: "#1f2b49", muted: "#666d79",
  lime: "#7cd4fd", cream: "#f6f9fc", surface: "#ffffff", line: "#e1e8ee", white: "#ffffff", olive: "#0b6fa4",
  track: "#e6edf3", bar: "#1c8ac4", danger: "#a53b31", dangerBg: "#fff0ed", success: "#4e7244", successBg: "#eaf4e5",
  warn: "#856b38", warnBg: "#fcf3df", purple: "#7458cb", purpleBg: "#f0ecfc", purpleText: "#6f5fa9", soft: "#e9f4fb",
  tint: "#f0f7fc", notice: "#e6f2fb", selBg: "#e4f4fe", selBorder: "#1c8ac4", okBg: "#e9f4e5", okBorder: "#aed29f",
  tabOn: "#e1f3fd", tabOnText: "#0b6fa4", tabOff: "#64707d", pillBg: "#e0f2fe", pillText: "#0b5f8c",
  numBg: "#dcedf9", numLockBg: "#eeefeb", numDoneBg: "#dff0df", numText: "#0b6fa4", doneText: "#51724e",
  inputBorder: "#7f93a5", avatarBg: "#dcecf7", avatarText: "#0b5f8c", finishBg: "#e3f1fb", faint: "#66707d",
  eyebrow: "#58708a", body: "#6d7689", limb: "#172550", codeBg: "#172550",
  limeShade: "#3aa6e0", primaryShade: "#0b1330", lockBg: "#dde3e8", lockShade: "#b7c0c8", fire: "#b45309",
};
export type Palette = typeof light;

const dark: Palette = {
  navy: "#202b66", strong: "#eef1ff", primary: "#7cd4fd", onPrimary: "#172550", ink: "#eef1ff", muted: "#a3abc4",
  lime: "#7cd4fd", cream: "#0f1530", surface: "#182046", line: "#2a3366", white: "#ffffff", olive: "#7cd4fd",
  track: "#2a3366", bar: "#7cd4fd", danger: "#ffb4a9", dangerBg: "#4a2320", success: "#b9e3a8", successBg: "#1f3a22",
  warn: "#f0d38f", warnBg: "#40351a", purple: "#b9a9f5", purpleBg: "#2b2557", purpleText: "#b9a9f5", soft: "#26306a",
  tint: "#1d2658", notice: "#232d5c", selBg: "#2a3560", selBorder: "#7cd4fd", okBg: "#1f3a2a", okBorder: "#6fbf73",
  tabOn: "#26306a", tabOnText: "#7cd4fd", tabOff: "#8a93b3", pillBg: "#263060", pillText: "#7cd4fd",
  numBg: "#2c3668", numLockBg: "#252d5a", numDoneBg: "#24432f", numText: "#a5e0fd", doneText: "#8fd694",
  inputBorder: "#5d67b1", avatarBg: "#2c3668", avatarText: "#7cd4fd", finishBg: "#26335f", faint: "#8a93b3",
  eyebrow: "#9fb4c7", body: "#bcc4dd", limb: "#7886d6", codeBg: "#0a0f26",
  limeShade: "#38aef0", primaryShade: "#38aef0", lockBg: "#2f3870", lockShade: "#222a57", fire: "#ffb454",
};

// Alto contraste: fundo preto, texto branco e destaque amarelo (para baixa visão).
const contrast: Palette = {
  ...dark, cream: "#000000", surface: "#000000", ink: "#ffffff", strong: "#ffffff", body: "#ffffff", muted: "#e6e6e6", faint: "#d9d9d9", eyebrow: "#ffe45c",
  line: "#ffffff", inputBorder: "#ffffff", track: "#3a3a3a", bar: "#ffd400", lime: "#ffd400", olive: "#ffd400", primary: "#ffd400", onPrimary: "#000000", primaryShade: "#b39500", limeShade: "#b39500",
  navy: "#1a1a1a", tint: "#0d0d0d", notice: "#1a1a1a", selBg: "#262200", selBorder: "#ffd400", okBg: "#06200b", okBorder: "#59ff7a", successBg: "#06200b", success: "#7dffa0",
  dangerBg: "#2a0707", danger: "#ff9d9d", warnBg: "#2a2200", warn: "#ffe45c", tabOn: "#262200", tabOnText: "#ffd400", tabOff: "#e6e6e6", pillBg: "#1a1a1a", pillText: "#ffd400",
  numBg: "#1a1a1a", numLockBg: "#1a1a1a", numDoneBg: "#06200b", numText: "#ffd400", doneText: "#7dffa0", avatarBg: "#1a1a1a", avatarText: "#ffd400", finishBg: "#1a1a1a",
  lockBg: "#2b2b2b", lockShade: "#555555", fire: "#ffd400", limb: "#ffffff", codeBg: "#111111", purpleText: "#e0d4ff", purple: "#e0d4ff",
};

// Paleta mutável: o App troca os valores e remonta a árvore (key) para todas as telas relerem as cores.
export const colors: Palette = { ...light };
let current: Mode = "light";
export function setPalette(mode: Mode) {
  if (mode === current) return false;
  current = mode;
  Object.assign(colors, mode === "dark" ? dark : mode === "contrast" ? contrast : light);
  return true;
}

// Design system do StudyGo: raios, espaçamentos e cores de cada unidade da trilha.
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

// Cada unidade tem uma cor: `base` (bolinhas), `shade` (borda 3D) e `deep` (fundo do cabeçalho, texto branco com contraste AA).
export const unitColors = [
  { base: "#4fc3f7", shade: "#1f9bd1", deep: "#0e6a98" },
  { base: "#8b7cf2", shade: "#6556d6", deep: "#5a4bc4" },
  { base: "#f7a23a", shade: "#d27d17", deep: "#a35205" },
  { base: "#f472b6", shade: "#d6479a", deep: "#a8246d" },
];

export type ThemePref = "system" | "light" | "dark" | "contrast";
