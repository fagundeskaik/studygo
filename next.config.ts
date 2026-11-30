import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // studygo:redirects — com o app web em public/app, as páginas principais levam para ele.
  async redirects() {
    const pronto = fs.existsSync(path.join(process.cwd(), "public", "app", "index.html"));
    if (!pronto) return [];
    return ["/entrar", "/cadastro", "/aprender", "/trilhas", "/progresso", "/perfil", "/planos", "/licao/:id*"].map(source => ({ source, destination: "/app/index.html", permanent: false }));
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};

export default nextConfig;
