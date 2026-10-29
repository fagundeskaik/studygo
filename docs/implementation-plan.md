# StudyGo Implementation Plan

**Goal:** MVP funcional e demonstrável do TCC.
**Architecture:** Next.js full stack com SQLite persistente e integração Mercado Pago.
**Spec:** docs/design.md
**Constraints:** português, mobile first, Node >=22.13, sem commits/publicação, modo demo explícito, servidor controla XP/acesso.

## 1. Conteúdo e contratos
- [ ] Definir tipos em lib/types.ts: UserView, Track, Lesson, ExercisePublic, ProgressView, LessonView.
- [ ] Conteúdo em lib/content.ts com três trilhas, lógica completa e exercícios explicados. Respostas certas só no servidor.
- [ ] Testar ids únicos, conteúdos completos e respostas válidas.

## 2. Backend e dados
- [ ] Testes primeiro: senha/sessão, isolamento, progressão, idempotência de XP, Premium, pagamento, recuperação.
- [ ] lib/db.ts: schema e SQLite; lib/auth.ts: scrypt/cookies; lib/service.ts: jornadas; lib/payments.ts: checkout/webhook.
- [ ] API: GET /api/me, GET /api/tracks, GET /api/lessons/[id], POST /api/lessons/[id]/answer {exerciseId,answer}, POST /api/lessons/[id]/complete, GET /api/progress.
- [ ] API auth: POST /api/auth/register {name,email,password}, login {email,password}, logout, forgot {email}, reset {token,password}.
- [ ] API pagamento: POST /api/checkout, POST /api/payments/demo {paymentId}, GET /api/payments/[id], POST /api/payments/webhook.
- [ ] Respostas JSON: sucesso objeto, erro {error:string}; consumidor nunca envia XP/price/userId para conceder privilégios.

## 3. Interface
- [ ] Landing e autenticação, shell dashboard, trilhas, lições, progresso, perfil e planos.
- [ ] Fetch autenticado, loading/errors, feedback e conclusão; checkout demo com estados e aviso explícito.
- [ ] Visual desktop e mobile, SVGs e CSS sem assets pagos/dependências desnecessárias.

## 4. Integração e entrega
- [ ] Testes de API com servidor real e sessão/cookies.
- [ ] npm test, npm run lint, npm run typecheck, npm run build.
- [ ] Browser: cadastro/login, lição, XP, planos/pagamento e Premium em mobile e desktop.
- [ ] Self-review e revisão independente. README, .env.example, arquitetura e limitações.

## Review focus
- Reenvio e concorrência de conclusão/pagamento não duplicam benefícios.
- Trilha/módulo bloqueado não vaza conteúdo/respostas.
- Usuário não acessa dados de outro usuário.
- Recuperação inválida/expirada/reutilizada não altera senha.
- Conteúdo/checkout indisponível mostra erro compreensível.
