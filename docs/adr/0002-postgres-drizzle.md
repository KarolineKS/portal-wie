# 0002. PostgreSQL com Drizzle ORM

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

Os dados são relacionais (eventos, presenças, pontos, sorteios) e algumas regras precisam valer no banco: presença única, pontos de evento uma vez só, sorteio único. O grupo quer hospedagem gerenciada barata ou gratuita.

## Decisão

PostgreSQL, hospedado no Supabase em produção. Drizzle ORM para schema, consultas e migrations em SQL versionado (`drizzle/`).

## Alternativas consideradas

- **Prisma:** gera cliente e engine própria, migrations menos legíveis, e o modelo de consultas esconde o SQL.
- **SQL puro:** sem tipos derivados do schema.
- **Banco de documentos (Firestore, MongoDB):** as regras de unicidade e as somas do ranking ficariam no código.

## Consequências

- O schema TypeScript é a fonte de verdade e as migrations são SQL revisável no PR.
- Restrições importantes ficam no banco (chaves, índices únicos, transações).
- O Drizzle não desfaz migrations. Uma reversão é uma migration nova.
