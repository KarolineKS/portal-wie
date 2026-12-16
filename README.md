# Portal WIE Vision Academy

Portal do IEEE Women in Engineering. A organização publica os eventos e os materiais das aulas, e cada participante tem sua conta para acompanhar tudo.

## O que tem

- **Agenda e calendário**: eventos com data, local, link da sala online e botão "Adicionar ao Google Agenda".
- **Materiais**: depois da aula, a admin anexa arquivos (PDF, slides, planilhas, notebooks…) ou links (gravação, slides online). Também dá para publicar documentos gerais que não são de uma aula. Os arquivos só abrem para quem está logada.
- **Pontuação e ranking**: a participante faz check-in digitando o código que a organização mostra na aula (abre 30 min antes, fecha 24 h depois do fim). A admin também pode marcar presença na mão e lançar pontos avulsos.
- **Atividades**: a admin cria exercícios com prazo e pontos; a participante entrega arquivo, link ou texto; a admin aprova (os pontos entram no ranking) ou pede ajustes com um comentário.
- **Palestrantes**: a admin dá o papel de palestrante e escolhe quem palestra em cada aula. A palestrante tem sua área, publica slides e gravação das próprias palestras e responde às perguntas das participantes. Ela aparece com foto no site do evento.
- **Certificados**: a admin define as aulas que contam, o mínimo de presenças e a carga horária, e libera quando quiser. Quem cumpre o mínimo baixa o PDF, com a identidade do evento e um código que qualquer pessoa confere em `/certificado/<código>`.
- **Comunidade**: feed com insights, oportunidades, dúvidas e troca de LinkedIn, com comentários. Tem também uma lista de quem colocou o LinkedIn no perfil.
- **Sorteios**: a admin cria o sorteio (prêmio, número de ganhadoras, pontuação mínima, presença obrigatória num evento) e sorteia pelo portal. O resultado fica público para as participantes. Administradoras também concorrem quando cadastradas como participantes da turma.

## Stack

Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL com Drizzle ORM, sessão em cookie criptografado (iron-session), senhas com bcrypt, validação com Zod, testes com Vitest.

## Rodando localmente

Pré-requisitos: Node 22+, pnpm e Docker.

```bash
pnpm install
cp .env.example .env          # depois gere um SESSION_SECRET: openssl rand -base64 32
pnpm db:up                    # Postgres no Docker, porta 5434
pnpm db:migrate               # cria as tabelas
pnpm db:seed                  # cria a admin definida em SEED_ADMIN_* no .env
pnpm dev
```

Acesse http://localhost:3000, entre com o e-mail e a senha de `SEED_ADMIN_*` e clique em **Admin** no topo. As participantes criam a própria conta em `/cadastro`. Para criar outras admins, use **Admin → Equipe e participantes → Equipe**.

### Primeira admin

`pnpm db:seed` cria ou promove uma administradora direto no banco do `.env`:

```bash
pnpm db:seed                                          # usa SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD e SEED_ADMIN_NAME
pnpm db:seed --email ana@exemplo.com --nome "Ana"     # conta nova: gera e mostra uma senha provisória
pnpm db:seed --email ana@exemplo.com --participante   # admin e participante da turma
pnpm db:seed --email ana@exemplo.com --somente-admin  # só admin
```

Se o e-mail já tem conta, ela vira admin, é desbloqueada e a senha não muda. Sem `--participante` ou `--somente-admin`, quem já participava da turma continua participando. As próximas admins podem ser criadas no painel, onde também dá para trocar entre somente admin e admin e participante.

## Scripts

| Comando            | O que faz                                     |
| ------------------ | --------------------------------------------- |
| `pnpm dev`         | Servidor de desenvolvimento                   |
| `pnpm build`       | Build de produção                             |
| `pnpm lint`        | ESLint                                        |
| `pnpm typecheck`   | Gera os tipos das rotas e roda o `tsc`        |
| `pnpm test`        | Testes unitários (Vitest)                     |
| `pnpm format`      | Prettier                                      |
| `pnpm db:generate` | Gera migration a partir de `src/db/schema.ts` |
| `pnpm db:migrate`  | Aplica as migrations                          |
| `pnpm db:studio`   | Abre o Drizzle Studio para ver o banco        |
| `pnpm db:seed`     | Cria ou promove uma admin                     |

## Estrutura

```
src/
  app/
    (public)/      página inicial, login e cadastro
    (portal)/      área da participante (painel, agenda, calendário, materiais, comunidade, ranking, sorteios, perfil)
    admin/         área da organização
    api/arquivos/  download protegido dos materiais
  features/        regras, consultas e Server Actions por domínio (auth, events, materials, points, feed, raffles…)
  components/      componentes de interface compartilhados
  db/              schema e conexão do Drizzle
  lib/             sessão, camada de acesso (dal.ts), datas, uploads, env
  proxy.ts         redireciona para o login quem não tem sessão
drizzle/           migrations SQL versionadas
```

Toda página e Server Action protegida chama `requireUser()` ou `requireAdmin()` de `src/lib/dal.ts`. O papel da usuária vem sempre do banco, nunca do cookie. O `proxy.ts` é só uma checagem rápida para redirecionar ao login.

Datas são salvas em UTC e exibidas no fuso `America/Sao_Paulo` (`src/lib/dates.ts`).

## Textos do evento

Nome, chamada, público-alvo, link do grupo de WhatsApp e Instagram ficam em `src/features/site/config.ts`. Edite ali para atualizar o site.

## Logo

`public/brand/logo.png` é o logo completo, usado na página inicial e no login. `public/brand/mark.png` é só a íris, usada no topo e nos ícones (`src/app/icon.png`, `apple-icon.png` e `favicon.ico`). Para trocar o logo, substitua esses arquivos mantendo os nomes.

## Deploy

Precisa de um Postgres e das variáveis do `.env.example`. Rode `pnpm db:migrate` contra o banco de produção antes de subir a versão.

### Vercel

1. Em **Add New → Project**, importe `KarolineKS/portal-wiee`. Use a branch de produção `main`, a raiz do repositório, o preset **Next.js** e Node.js **22.x**. O projeto usa pnpm e o comando de build é `pnpm build`.
2. Em **Environment Variables**, configure `DATABASE_URL` com o Transaction pooler do Supabase e `SESSION_SECRET` com um segredo estável de pelo menos 32 caracteres. Para gerar um segredo, use `openssl rand -base64 32`. Configure um banco separado para previews que precisem de dados.
3. Aplique as migrations pendentes uma vez com `pnpm db:migrate` em um ambiente com `DIRECT_URL` apontando para o Session pooler de produção. Depois do deploy, confira a home, o login e a agenda no domínio publicado.

O armazenamento atual de fotos, entregas e anexos usa o disco do servidor. Para abrir esses recursos na Vercel, é preciso conectar armazenamento privado de objetos e adaptar o envio de arquivos grandes. Materiais cadastrados por link externo já funcionam sem disco.

### Supabase

1. Crie o projeto em supabase.com, de preferência na região São Paulo (`sa-east-1`).
2. Em **Connect**, copie as duas URLs para o `.env`, trocando `[YOUR-PASSWORD]` pela senha do banco e terminando com `?sslmode=require`:
   - `DATABASE_URL`: **Transaction pooler**, porta 6543. É a que o portal usa.
   - `DIRECT_URL`: **Session pooler**, porta 5432. É a que as migrations usam. Evite a conexão direta (`db.<ref>.supabase.co`): ela só tem IPv6 e falha em redes sem IPv6 (`EHOSTUNREACH`).
3. Rode `pnpm db:migrate` e crie a primeira admin com `pnpm db:seed` ([Primeira admin](#primeira-admin)).

O portal acessa o banco direto pelo servidor e não usa a API REST do Supabase. A migration `0004_enable_rls` liga o RLS em todas as tabelas sem nenhuma policy, então a API pública não lê nem grava nada, nem com a chave `anon`. O portal continua funcionando porque conecta como dono das tabelas.

Os uploads ficam no disco local (`UPLOAD_DIR`). Isso funciona num servidor com disco persistente (VPS, Docker com volume, Railway, Render). Em hospedagem serverless como a Vercel, o disco não persiste: troque a implementação de `src/lib/storage.ts` por S3, Cloudflare R2 ou Vercel Blob mantendo as mesmas três funções.

## Documentação técnica

Arquitetura, modelo de dados, segurança, testes, operação e decisões de arquitetura estão em [docs/](docs/README.md).

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md): Gitflow, Conventional Commits e checklist de PR.
