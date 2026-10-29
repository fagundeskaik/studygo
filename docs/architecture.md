# Arquitetura do StudyGo

```mermaid
flowchart LR
  A[Celular ou desktop] --> B[React / Next.js]
  B --> C[API no servidor]
  C --> D[(SQLite persistente)]
  C --> E[Conteúdo curado]
  C --> F[Mercado Pago]
  F -->|Webhook autenticado| C
  C --> G[Resend / recuperação de senha]
```

Frontend e backend estão no mesmo projeto; o browser não importa store, SQLite ou conteúdo com gabarito. `lib/types.ts` define contratos serializáveis. `app/api/[...path]/route.ts` encaminha ao dispatcher `lib/api.ts`, com runtime Node e cache desativado para dados pessoais.

| Tabela | Responsabilidade |
|---|---|
| users | Identidade, senha scrypt, XP e streak |
| sessions | Hash do token opaco e expiração |
| answers | Tentativas e resolução por usuário/exercício |
| completions | Conclusão única por usuário/lição, XP e dia local |
| payments | Cobrança, estado, referência externa e prazo |
| password_resets | Hash do token de recuperação e expiração |
| rate_limits | Contadores persistidos contra abuso |

Trilhas/módulos/lições são versionados em `lib/content.ts`. Estados de uso ficam no SQLite. O currículo fica revisável sem painel administrativo; IDs de lição precisam permanecer estáveis.

## Contratos

`GET /api/me`: dashboard. `/api/tracks`: percursos sem gabarito. `/api/lessons/:id`: conteúdo autorizado. `/api/progress`: estatísticas próprias.

`POST /api/lessons/:id/answer` recebe `exerciseId` e índice `answer`. O servidor corrige e registra a tentativa. `/complete` exige todas as questões resolvidas; transação insere conclusão única e soma XP.

`POST /api/checkout`: plano canônico. `/api/payments/demo`: simulação local explícita. `/api/payments/webhook`: autentica/consulta gateway. `GET /api/payments/:id`: somente cobrança do usuário logado.

Não confiar em userId, pontuação, preço ou Premium fornecidos pelo cliente. A concessão de acesso soma 30 dias por compra aprovada; estornos recalculam os períodos das compras restantes. Tentativas rejeitadas não vinculam permanentemente uma compra a uma transação do gateway.

## Segurança e operação

Senhas usam scrypt com salt aleatório. Sessões/recuperação usam tokens de 256 bits, armazenando só hashes. Cookie HttpOnly, SameSite=Lax e Secure em produção. Mutações de browser exigem JSON e mesma origem. Queries parametrizadas e payloads comuns limitados a 16 KB. Recuperação revoga sessões. Paywall e gabarito ficam no servidor; gamificação e pagamento são idempotentes.

Node >=22.13 e volume persistente são necessários. Esta versão SQLite atende uma instância de baixo volume. Antes de publicar: testar gateway/e-mail com credenciais, configurar HTTPS e backup/restore e revisar os requisitos de uso/privacidade com a orientação do TCC.
