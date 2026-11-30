# StudyGo

Plataforma mobile first de aprendizado de Análise e Desenvolvimento de Sistemas, desenvolvida como MVP de TCC. Lições curtas, exercícios com feedback, progresso persistido e plano Premium.

## Executar

Requer **Node.js 22.13 ou superior** e npm. SQLite é fornecido pelo Node, sem instalar servidor de banco.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev -- --hostname 127.0.0.1
```

Abra http://localhost:3000 e crie uma conta. Não existem usuários/senhas padrão. O banco nasce automaticamente em `data/studygo.sqlite`; recarregar ou reiniciar mantém os dados. O demo não movimenta dinheiro.

## Entregas

- Cadastro, login, sessão HttpOnly, logout e recuperação de senha.
- Lógica gratuita: 9 lições em 3 módulos, com 27 exercícios.
- Banco de dados e desenvolvimento web Premium: 3 lições cada.
- Teoria, respostas com explicação e retomada das questões resolvidas.
- Sequência de desbloqueio, XP, níveis, streak por dia de São Paulo, meta e medalhas.
- Dashboard, trilhas, progresso, perfil e planos responsivos.
- Premium por 30 dias: **compra avulsa de R$ 19,90, sem cobrança recorrente**.
- Checkout Mercado Pago e webhook autenticado, com confirmação idempotente e estorno.

## Demonstração do TCC

1. Cadastre um usuário fictício e abra a primeira lição.
2. Leia a teoria, erre uma questão e apresente o feedback; depois resolva corretamente.
3. Conclua: 30 XP, streak e progresso. Repetir não duplica XP.
4. Mostre uma trilha Premium bloqueada, acesse Planos e simule uma compra.
5. O checkout local permite aprovar/rejeitar explicitamente, sem cartão ou dinheiro.
6. Após aprovação, entre na trilha Premium. Recarregue e faça logout/login para mostrar persistência.

`DEMO_PAYMENTS=true` e `DEMO_EMAIL=true` são modos locais explícitos. Ambos são bloqueados em `NODE_ENV=production`. Na recuperação local, o link aparece na tela; nenhum e-mail é enviado. A simulação não comprova integração externa real.

## Mercado Pago

Configure `APP_URL` com uma origem pública HTTPS, `MERCADO_PAGO_ACCESS_TOKEN` e `MERCADO_PAGO_WEBHOOK_SECRET`; desative `DEMO_PAYMENTS`. Comece com credenciais/contas e cartões de teste apropriados ao Checkout Pro via Preferences.

No painel, habilite notificações `payment` para `https://SEU-DOMINIO/api/payments/webhook`. O segredo deve corresponder ao painel. O retorno do checkout **não libera Premium**: somente a consulta autenticada após validar assinatura, valor, moeda e referência. Dados de cartão não são coletados/armazenados pelo StudyGo.

Não coloque tokens em variáveis `NEXT_PUBLIC_*`, commits ou frontend. O navegador não define preço, XP ou usuário que recebe os benefícios.

- [Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/overview)
- [Webhooks](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/additional-content/notifications/webhooks)
- [Compras de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/integration-test/test-purchases)

Pagamentos externos não foram executados sem credenciais. Antes de uso público, valide aprovação, rejeição, pendência e estorno no ambiente do provedor. O modelo é compra de acesso por período, não assinatura recorrente.

## E-mail e recuperação

Desative `DEMO_EMAIL` e configure `RESEND_API_KEY`, `EMAIL_FROM` de domínio verificado e `APP_URL`. Tokens expiram em 30 minutos, só funcionam uma vez e revogam sessões ao redefinir. Sem configuração fora do demo, a API retorna indisponibilidade.

## Validação

```powershell
npm test
npm run lint
npm run typecheck
npm run build
npm start -- --hostname 127.0.0.1
```

Os testes usam bancos em memória e simulam apenas o gateway externo. Cobrem auth, recuperação, isolamento, progresso, paywall, XP/streak, HTTP e pagamentos. Typecheck inclui geração de tipos de rotas do Next.js.

## Organização e deploy

`app/` contém rotas; `components/`, interface; `lib/content.ts`, currículo; `lib/store.ts`, regras; `lib/db.ts`, banco; `lib/auth.ts`, `lib/http.ts` e `lib/api.ts`, segurança/contratos; `lib/payments.ts`, gateway; `tests/`, regressões.

Veja [arquitetura](docs/architecture.md), [design](docs/design.md) e [plano](docs/implementation-plan.md).

Deploy exige **processo Node com disco persistente e uma instância**. SQLite deste MVP não deve ser publicado em funções serverless com filesystem temporário. Para esse modelo ou múltiplas instâncias, migre a camada de dados para banco remoto. Faça backup consistente do SQLite, considerando WAL, e mantenha o banco fora do diretório público.

`TRUST_PROXY=true` só deve ser usado se o proxy confiável substituir `x-forwarded-for`. Sem ele, o rate limit compartilha bucket por operação e limita também tentativas por e-mail.

Aplicação web responsiva; sem app nativo, execução arbitrária de código, IA, ranking ou comunidade. Módulos Premium são introduções, não uma formação completa de ADS. O autor/orientação ainda precisa avaliar a adequação pedagógica do conteúdo.
