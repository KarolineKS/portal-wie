# Segurança

O que o portal protege, de quem e como. Atualize este arquivo quando mudar autenticação, permissões, uploads ou dados pessoais.

## O que está em jogo

- Dados pessoais das participantes: nome, e-mail, curso, LinkedIn, bio (LGPD).
- Hash das senhas.
- Materiais das aulas, que só devem abrir para quem tem conta.
- A integridade da pontuação e dos sorteios, porque valem prêmio.

## Controles

| Ameaça                                                            | Controle                                                                                                                                                   | Onde                                |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Roubo de senha do banco                                           | bcrypt com custo 12                                                                                                                                        | `features/auth/password.ts`         |
| Descobrir quais e-mails têm conta pelo tempo de resposta do login | Compara com um hash falso quando o e-mail não existe                                                                                                       | `features/auth/actions.ts`          |
| Cookie de sessão adulterado                                       | Cookie selado e criptografado (iron-session), `httpOnly`, `secure` em produção, `sameSite=lax`, validade de 14 dias                                        | `lib/session.ts`                    |
| Participante virar admin                                          | O papel vem sempre do banco, nunca do cookie. Toda página e Server Action de admin chama `requireAdmin()`                                                  | `lib/dal.ts`                        |
| Chamar uma Server Action direto, sem a página                     | Cada action valida a sessão e os argumentos (Zod, `z.uuid()`) de novo                                                                                      | `features/*/actions.ts`             |
| CSRF                                                              | O Next compara `Origin` e `Host` em toda Server Action. O cookie é `sameSite=lax`                                                                          | Next.js                             |
| Open redirect depois do login                                     | `?next=` só aceita caminho interno                                                                                                                         | `lib/redirect.ts`                   |
| XSS por link                                                      | Links digitados pelas usuárias só aceitam `http` e `https`. O React escapa todo o texto                                                                    | `lib/validation.ts`                 |
| XSS por arquivo enviado                                           | Lista fechada de extensões (sem HTML e SVG). Só PDF, imagens e MP4 abrem no navegador; o resto é baixado. `X-Content-Type-Options: nosniff`                | `lib/uploads.ts`, `api/arquivos`    |
| Path traversal no download                                        | O nome no disco é um UUID gerado pelo servidor e validado por regex                                                                                        | `lib/storage.ts`                    |
| Upload grande abusivo                                             | Vídeos sobem por rota própria, gravados em fluxo e cortados ao passar de `UPLOAD_VIDEO_MAX_MB`; a rota confere sessão, permissão no evento e Origin (CSRF) | `app/api/uploads/material/route.ts` |
| Ver material sem conta                                            | O download confere a sessão antes de abrir o arquivo                                                                                                       | `app/api/arquivos/[id]/route.ts`    |
| Clickjacking                                                      | `X-Frame-Options: SAMEORIGIN`: só o próprio portal embute as páginas (prévia do PDF na aula)                                                               | `next.config.ts`                    |
| Acesso pela API pública do Supabase                               | RLS ligado em todas as tabelas, sem policies                                                                                                               | `drizzle/0004_enable_rls.sql`       |
| Sorteio manipulado ou repetido                                    | `crypto.randomInt`, linha travada na transação, só pode sortear uma vez                                                                                    | `features/raffles`                  |
| Segredos no repositório                                           | `.env*` no `.gitignore`. As variáveis são validadas na inicialização                                                                                       | `lib/env.ts`                        |

## Lacunas conhecidas

Estão priorizadas em [tech-debt.md](tech-debt.md):

- Não há limite de tentativas no login nem no cadastro.
- Qualquer pessoa cria conta. Não há confirmação de e-mail nem lista de convidadas.
- Não há recuperação de senha nem troca de senha pelo perfil.
- Encerrar a sessão no navegador não invalida o cookie em outro dispositivo (a sessão não fica no banco).
- Não há Content-Security-Policy.
- Não há log de auditoria das ações de admin, além de `created_by_id` nos pontos.
- Qualquer pessoa pode se cadastrar como palestrante (`/cadastro?como=palestrante`). Por isso a palestra que ela lança entra com `status = pending`: fica fora da agenda, do site público, do check-in e das perguntas até uma administradora aprovar. Ninguém se cadastra como admin; o schema do cadastro só aceita `member` ou `speaker`.
- Palestrantes corrigem entregas e abrem os arquivos só das atividades ligadas às aulas delas (`canReviewActivity` em `features/speakers/access.ts`). Atividades sem aula ficam só com a administração.
- Qualquer administradora pode tornar outra pessoa administradora ou criar a conta dela (`addStaff` em `features/members/admin-actions.ts`). A senha provisória é gerada com `crypto.randomInt` (12 caracteres, cerca de 69 bits), aparece uma única vez na tela e não é obrigatório trocá-la no primeiro acesso. Ninguém consegue mudar o próprio papel, então sempre sobra pelo menos uma administradora.

## Dados pessoais (LGPD)

- Só coletamos o necessário para o portal funcionar. LinkedIn e bio são opcionais.
- O LinkedIn aparece para todas as participantes logadas. O texto do perfil diz isso.
- Excluir a conta (hoje feito por uma admin no banco) apaga os dados da pessoa em cascata. Veja [data-model.md](data-model.md#o-que-acontece-ao-apagar).

## Como reportar um problema

Não abra issue pública. Fale direto com a coordenação técnica do grupo e descreva como reproduzir.
