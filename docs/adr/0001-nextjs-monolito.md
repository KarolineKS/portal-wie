# 0001. Next.js como monólito com Server Actions

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

O portal é pequeno, mantido por voluntárias que trocam a cada semestre, e precisa de páginas públicas, área logada e painel de admin. Ter dois projetos (front e API) dobraria deploy, tipos e autenticação.

## Decisão

Um único app Next.js 16 com App Router. Leitura em Server Components, escrita em Server Actions. Route Handler só onde a resposta não é HTML (download de arquivos).

## Alternativas consideradas

- **SPA em React + API em Node/Express:** dois deploys e contrato de API para manter, sem ganho para este tamanho.
- **Next com API REST interna para tudo:** mais código e o mesmo servidor.

## Consequências

- Tipos de ponta a ponta sem gerar cliente de API.
- Cada Server Action é um endpoint público: precisa validar sessão e entrada sozinha (veja [security.md](../security.md)).
- Se surgir um app mobile, será preciso expor uma API. As regras já ficam em `features/`, então dá para reaproveitar.
