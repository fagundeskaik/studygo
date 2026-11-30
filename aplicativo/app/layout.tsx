import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "StudyGo — seu próximo passo em tecnologia", description: "Aprenda lógica, banco de dados e desenvolvimento web em pequenas lições. Uma conquista de cada vez." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
