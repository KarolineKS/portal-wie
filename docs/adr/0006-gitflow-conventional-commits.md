# 0006. Gitflow e Conventional Commits

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

O grupo troca de pessoas a cada semestre e publica versões em datas combinadas (início de semestre, eventos). É preciso saber o que está em produção e voltar uma versão com segurança.

## Decisão

Gitflow com `main` (produção, tags `vX.Y.Z`) e `develop` (integração), branches `feature/*`, `bugfix/*`, `release/*` e `hotfix/*`, sempre com merge commit (`--no-ff`). A configuração fica versionada em `.gitflow`. Commits atômicos em Conventional Commits, validados pelo commitlint.

## Alternativas consideradas

- **GitHub Flow (só `main` + features):** mais simples, mas sem um lugar para estabilizar a versão antes da data.
- **Trunk-based:** pede feature flags e CI mais maduro do que o grupo tem hoje.

## Consequências

- Cada versão em produção tem tag e changelog.
- Mais branches para quem está começando. O [CONTRIBUTING.md](../../CONTRIBUTING.md) tem os comandos.
- Se o grupo passar a publicar várias vezes por semana, reavaliar para GitHub Flow.
