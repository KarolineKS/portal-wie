# Como contribuir

## Fluxo de branches (Gitflow)

O repositório usa [Gitflow](https://nvie.com/posts/a-successful-git-branching-model/). A configuração fica versionada no arquivo `.gitflow`, então quem tiver o [git-flow-next](https://git-flow.sh) instalado já começa com os mesmos nomes de branch.

| Branch      | Sai de    | Volta para         | Para quê                                                                                           |
| ----------- | --------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| `main`      | -         | -                  | Código em produção. Só recebe merge de `release/*` e `hotfix/*`. Cada merge gera uma tag `vX.Y.Z`. |
| `develop`   | `main`    | -                  | Integração do que vai para a próxima versão.                                                       |
| `feature/*` | `develop` | `develop`          | Funcionalidades novas.                                                                             |
| `bugfix/*`  | `develop` | `develop`          | Correções que ainda não estão em produção.                                                         |
| `release/*` | `develop` | `main` e `develop` | Preparar uma versão (ajustes finais, versão no `package.json`, changelog).                         |
| `hotfix/*`  | `main`    | `main` e `develop` | Correção urgente em produção.                                                                      |

Nunca faça commit direto em `main` ou `develop`. Proteja essas branches no GitHub (Settings → Branches) exigindo pull request e CI verde.

### Comandos do dia a dia

```bash
# nova funcionalidade
git flow feature start nome-curto
# ... commits ...
git push -u origin feature/nome-curto   # abra PR para develop

# nova versão
git flow release start 0.2.0
# atualize version no package.json e o CHANGELOG.md
git flow release finish 0.2.0
git push origin main develop --tags

# correção urgente em produção
git flow hotfix start 0.2.1
git flow hotfix finish 0.2.1
git push origin main develop --tags
```

Sem o git-flow instalado, o mesmo fluxo funciona com `git switch -c feature/nome develop` e pull requests.

## Mensagens de commit

Seguimos [Conventional Commits](https://www.conventionalcommits.org/pt-br/). O hook `commit-msg` (commitlint) bloqueia mensagens fora do padrão.

```
feat: permite anexar PDF aos materiais do evento
fix: corrige fuso horário no calendário
chore: atualiza dependências
docs: explica como rodar o seed
```

## Antes de abrir o PR

O hook `pre-commit` roda ESLint e Prettier nos arquivos alterados. Antes do PR, rode também:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

Se mudou `src/db/schema.ts`, gere a migration com `pnpm db:generate` e faça commit da pasta `drizzle/`.

Ao criar uma tabela nova, inclua `ALTER TABLE "nome" ENABLE ROW LEVEL SECURITY;` no fim da migration gerada. Sem isso, a tabela fica aberta na API pública do Supabase.
