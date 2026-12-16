# Operação

Como publicar, manter e recuperar o portal em produção.

## Ambientes

| Ambiente | Branch                   | Banco                             | Observação                        |
| -------- | ------------------------ | --------------------------------- | --------------------------------- |
| Local    | qualquer                 | Postgres no Docker (`pnpm db:up`) | `.env` a partir do `.env.example` |
| Produção | `main`, por tag `vX.Y.Z` | Supabase                          | Variáveis no painel da hospedagem |

## Variáveis de ambiente

| Variável              | Obrigatória | Descrição                                                                                                              |
| --------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | sim         | Conexão usada pelo portal. No Supabase, o Transaction pooler (porta 6543).                                             |
| `DIRECT_URL`          | no Supabase | Conexão para migrations: Session pooler ou direta (porta 5432).                                                        |
| `SESSION_SECRET`      | sim         | 32+ caracteres. `openssl rand -base64 32`.                                                                             |
| `UPLOAD_DIR`          | não         | Pasta dos arquivos. Padrão `./storage/uploads`.                                                                        |
| `UPLOAD_MAX_MB`       | não         | Limite por arquivo. Padrão 20. O limite das Server Actions é 25 MB, então não passe de 24.                             |
| `UPLOAD_VIDEO_MAX_MB` | não         | Limite dos arquivos enviados pelo envio de materiais, inclusive vídeos. Padrão 2048 (2 GB). Confira o espaço em disco. |
| `SEED_ADMIN_*`        | só no seed  | E-mail, senha e nome da primeira admin.                                                                                |

O portal valida as variáveis quando usa o banco pela primeira vez e para com uma mensagem clara se faltar alguma.

## Publicar uma versão

1. `git flow release start X.Y.Z` a partir da `develop`.
2. Atualize `version` no `package.json` e o `CHANGELOG.md`.
3. Rode `pnpm lint && pnpm typecheck && pnpm test && pnpm build` e o checklist manual de [testing.md](testing.md#teste-manual-antes-de-uma-release).
4. `git flow release finish X.Y.Z` e `git push origin main develop --tags`.
5. **Antes** de subir o código novo, aplique as migrations: `pnpm db:migrate` com o `.env` de produção.
6. Publique a tag na hospedagem e confira login, agenda e download de um material.

As migrations vão antes do código porque o código novo pode depender da coluna nova. Por isso as migrations precisam ser compatíveis com a versão anterior (veja [data-model.md](data-model.md#mudando-o-schema)).

## Voltar uma versão

Publique de novo a tag anterior. Se a versão com problema rodou uma migration, avalie se a versão anterior funciona com o schema novo antes de voltar. O Drizzle não desfaz migrations sozinho: escreva uma migration nova que reverte a mudança.

## Tarefas comuns

**Dar acesso de admin:** Admin → Equipe e participantes → Equipe → Adicionar à equipe, escolhendo **Somente administradora** ou **Administradora e participante**. Para quem já está na lista, troque o papel na própria lista. Para a primeira admin, ou se ninguém consegue entrar como admin, rode `pnpm db:seed --email ana@exemplo.com --participante` (ou `--somente-admin`) com o `.env` do banco certo. Veja [Primeira admin](../README.md#primeira-admin).

**Tirar o acesso de alguém:** em Admin → Equipe e participantes, clique em **Bloquear** na linha da pessoa. As sessões abertas caem na hora, a conta não entra mais e sai do ranking, do diretório e dos sorteios. **Desbloquear** devolve o acesso com a mesma senha. Para tirar só o papel de admin, troque o papel na lista. Ninguém bloqueia nem rebaixa a própria conta.

**Trocar o `SESSION_SECRET`:** troque a variável e reinicie. Todas as sessões caem e todo mundo entra de novo. Faça isso se o segredo vazar.

**Esqueceram a senha:** ainda não há fluxo. Uma admin pode gerar um hash novo com `node -e 'console.log(require("bcryptjs").hashSync("senha-nova",12))'` e atualizar `users.password_hash`.

## Gravações do Google Meet

A gravação fica no Drive de quem gravou, na pasta **Meet Recordings**, e nasce visível só para a organização da conta. Para publicar no portal:

1. Abra o vídeo no Drive, **Compartilhar** → Acesso geral: **Qualquer pessoa com o link** (Leitor).
2. **Copiar link** e colar em Gravação, na página do evento (admin ou área da palestrante).

O portal aceita os formatos `drive.google.com/file/d/…`, `open?id=…` e `uc?id=…` e toca o vídeo na página da aula. Se o link continuar restrito, o player mostra "pedir acesso" e a página oferece "Abrir no Google Drive". O link da sala (`meet.google.com/…`) é recusado com uma explicação.

## Vídeos enviados do computador

Vídeos sobem direto para o disco do servidor (`UPLOAD_DIR`), sem passar pelo limite das Server Actions, e tocam na página da aula com avanço e retrocesso (requisições com `Range`). Uma aula de 1 h em 720p ocupa algo entre 300 MB e 1 GB. Acompanhe o espaço livre. Se ficar apertado, prefira publicar as gravações do Meet pelo link do Drive.

## Backup

- **Banco:** o Supabase faz backup diário nos planos pagos. No plano gratuito, rode um `pg_dump` agendado usando `DIRECT_URL`:
  `pg_dump "$DIRECT_URL" --format=custom --file=wie-$(date +%F).dump`
- **Arquivos:** com armazenamento local, faça backup da pasta `UPLOAD_DIR` junto com o banco. Um sem o outro deixa materiais sem arquivo ou arquivos órfãos.
- **Teste a restauração** pelo menos uma vez por semestre num banco descartável: `pg_restore --clean --dbname "$URL_DE_TESTE" wie-AAAA-MM-DD.dump`.

## Monitoramento

Ainda não há monitoramento além dos logs da hospedagem. O mínimo recomendado está em [tech-debt.md](tech-debt.md).
