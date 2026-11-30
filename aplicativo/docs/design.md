# StudyGo — MVP do TCC

Autorização: implementar o escopo discutido, conforme “mete marcha ai, pode fazer tudao”. Sem publicar, cobrar dinheiro real ou criar commits.

## Produto
Plataforma mobile first de aprendizado de ADS, em português. Jornada: cadastrar → escolher trilha → estudar lição → responder exercícios → feedback → concluir e persistir XP/progresso → comprar acesso Premium.

## Arquitetura
Next.js App Router + React + Tailwind. API no servidor, SQLite via node:sqlite (Node >=22.13), sessões opacas em cookie HttpOnly e senhas scrypt. Fonte de conteúdo curada e versionada no código, registros de uso em banco. Não executar código do aluno.

## Escopo
Landing, dashboard, trilhas, lição interativa, progresso, perfil, planos, login/cadastro, logout e recuperação por token. Uma trilha de lógica completa e módulos Premium de banco de dados/web. Gamificação: XP, níveis, streak por dia em America/Sao_Paulo e medalhas derivadas de conquistas. Repetições não duplicam XP. Servidor corrige e exige exercícios corretos antes de concluir.

## Pagamentos
Premium por 30 dias, compra avulsa, sem promessa de recorrência. Preço de demonstração R$19,90. Checkout Pro Mercado Pago, webhook autenticado e conferência do pagamento via API, valor/moeda/referência. Idempotência por pagamento. Demo explicitamente ativada em ambiente local, sem dinheiro real e proibida em produção. Ausência de credenciais em produção gera erro, nunca liberação automática.

## UX
Azul escuro/índigo com acentos lima, cartões claros e ilustrações vetoriais próprias. Navegação lateral desktop e inferior mobile. Estados vazios/loading/erro, foco e motion reduzido. Conteúdo Premium protegido no servidor, respostas corretas nunca expostas antes da tentativa.

## Segurança e operação
Queries parametrizadas, validação de inputs, same-origin para mutações, rate limit em login/recuperação/cadastro, senha nunca retornada, sessão expira. APP_URL configurada para checkout e recuperação; tokens de recuperação locais visíveis só em modo demo, entrega real por Resend com credenciais. SQLite requer processo Node e disco persistente; não usar deploy serverless sem banco externo. Testes com bancos temporários.

## Critérios de aceitação
Novo usuário termina lição e conserva progresso após recarregar; resposta errada exibe explicação; repetir lição não duplica XP; usuário gratuito não acessa conteúdo Premium; pagamento confirmado libera acesso por 30 dias; webhook repetido não estende acesso; rejeitado não libera; fluxo utilizável a 390px e desktop; testes, lint, typecheck e build passam.
