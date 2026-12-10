## O que muda

<!-- Descreva a mudança e o motivo. Link para a issue, se houver: Closes #123 -->

## Tipo

- [ ] feature (`feature/*` → `develop`)
- [ ] bugfix (`bugfix/*` → `develop`)
- [ ] release (`release/*` → `main` + `develop`)
- [ ] hotfix (`hotfix/*` → `main` + `develop`)

## Checklist

- [ ] `pnpm lint`, `pnpm typecheck` e `pnpm test` passam
- [ ] Migrations geradas com `pnpm db:generate` (se mudou o schema)
- [ ] Testei manualmente o fluxo afetado
- [ ] Atualizei `docs/` se mudou arquitetura, schema, segurança ou operação
- [ ] Escrevi uma ADR em `docs/adr/` se tomei uma decisão de arquitetura
