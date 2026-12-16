# Registros de decisão (ADR)

Cada arquivo registra uma decisão de arquitetura: o contexto, o que foi decidido e o que isso custa. Uma ADR aceita não é editada. Se a decisão mudar, escreva uma nova que a substitui e marque a antiga como "Substituída por ADR NNNN".

| ADR                                             | Decisão                                         | Status                                     |
| ----------------------------------------------- | ----------------------------------------------- | ------------------------------------------ |
| [0001](0001-nextjs-monolito.md)                 | Next.js como monólito com Server Actions        | Aceita                                     |
| [0002](0002-postgres-drizzle.md)                | PostgreSQL com Drizzle ORM                      | Aceita                                     |
| [0003](0003-autenticacao-propria.md)            | Autenticação própria com cookie selado          | Aceita                                     |
| [0004](0004-pontuacao-como-extrato.md)          | Pontuação como extrato de lançamentos           | Aceita                                     |
| [0005](0005-armazenamento-local-de-arquivos.md) | Arquivos no disco local, atrás de uma interface | Aceita, revisar antes do deploy serverless |
| [0006](0006-gitflow-conventional-commits.md)    | Gitflow e Conventional Commits                  | Aceita                                     |
| [0007](0007-rls-sem-policies.md)                | RLS ligado sem policies no Supabase             | Aceita                                     |
| [0008](0008-pnpm.md)                            | pnpm como gerenciador de pacotes                | Aceita                                     |
| [0009](0009-fuso-de-cada-pessoa.md)             | Horários no fuso de cada pessoa                 | Aceita                                     |

Para uma nova, copie [template.md](template.md) com o próximo número.
