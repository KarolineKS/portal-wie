# Modelo de dados

O schema fonte é `src/db/schema.ts`. As migrations geradas ficam em `drizzle/`.

```mermaid
erDiagram
  users ||--o{ events : "cria"
  users ||--o{ attendances : "tem"
  events ||--o{ attendances : "recebe"
  events ||--o{ materials : "tem"
  users ||--o{ point_entries : "ganha"
  events ||--o{ point_entries : "gera"
  users ||--o{ posts : "publica"
  posts ||--o{ comments : "recebe"
  users ||--o{ comments : "escreve"
  events ||--o{ raffles : "restringe"
  raffles ||--o{ raffle_winners : "sorteia"
  users ||--o{ raffle_winners : "ganha"

  users { uuid id PK
    text email UK
    text password_hash
    role role "member | speaker | admin"
    boolean admin_participant
    timestamptz blocked_at
    int session_version }
  events { uuid id PK
    timestamptz starts_at
    timestamptz ends_at
    int points
    text checkin_code }
  materials { uuid id PK
    uuid event_id FK "nulo = documento geral"
    material_kind kind "file | link" }
  attendances { uuid user_id PK
    uuid event_id PK
    attendance_method method "code | admin" }
  point_entries { uuid id PK
    uuid user_id FK
    int amount
    uuid event_id FK "nulo = lançamento manual" }
  posts { uuid id PK
    post_kind kind }
  comments { uuid id PK }
  raffles { uuid id PK
    int min_points
    uuid event_id FK
    int winners_count
    timestamptz drawn_at }
  raffle_winners { uuid raffle_id PK
    uuid user_id PK
    int position }
```

## Invariantes

Regras que o banco garante, e não só o código:

| Regra                                                | Como é garantida                                                                                   |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Um e-mail por conta                                  | `users.email` único. O e-mail é salvo em minúsculas pelo Zod.                                      |
| Uma presença por participante por evento             | Chave primária `(user_id, event_id)` em `attendances`.                                             |
| Os pontos de um evento entram uma vez só             | Índice único parcial `point_entries(user_id, event_id) WHERE event_id IS NOT NULL`.                |
| Presença e pontos andam juntos                       | `recordAttendance` e `removeAttendance` rodam numa transação.                                      |
| Sorteio acontece uma vez só                          | `drawRaffle` trava a linha com `SELECT … FOR UPDATE` e recusa se `drawn_at` já estiver preenchido. |
| A mesma pessoa não ganha duas vezes no mesmo sorteio | Chave primária `(raffle_id, user_id)` em `raffle_winners`.                                         |

## Pontuação como extrato

O total de pontos não é uma coluna. É a soma de `point_entries.amount` (`pointsTotal` em `features/points/queries.ts`). Cada lançamento guarda o motivo e quem lançou, então dá para auditar e corrigir com um lançamento negativo sem apagar histórico. Veja a [ADR 0004](adr/0004-pontuacao-como-extrato.md).

## O que acontece ao apagar

| Apagar  | Efeito                                                                                                                              |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Usuária | Apaga presenças, pontos, posts, comentários e vitórias em sorteios. Eventos e sorteios que ela criou ficam, sem autora.             |
| Evento  | Apaga materiais (e os arquivos do disco), presenças e os pontos daquele evento. Sorteios restritos a ele passam a valer para todas. |
| Post    | Apaga os comentários.                                                                                                               |
| Sorteio | Apaga as ganhadoras.                                                                                                                |

## Row Level Security

Todas as tabelas têm RLS ligado e nenhuma policy (migration `0004_enable_rls`). Isso fecha a API REST que o Supabase publica automaticamente. O portal conecta como dono das tabelas, que não passa pelo RLS. **Toda tabela nova precisa de `ALTER TABLE … ENABLE ROW LEVEL SECURITY` na migration.** Veja a [ADR 0007](adr/0007-rls-sem-policies.md).

## Mudando o schema

1. Altere `src/db/schema.ts`.
2. Rode `pnpm db:generate --name descricao-curta` e revise o SQL gerado.
3. Se criou tabela, acrescente a linha do RLS.
4. Rode `pnpm db:migrate` localmente e faça commit do schema e da pasta `drizzle/` juntos.

Evite migrations que quebram a versão no ar. Para renomear ou remover uma coluna, faça em duas releases: primeiro o código para de usar a coluna, depois a migration remove.

## Status do evento

`events.status` é `published` (padrão) ou `pending`. Palestras lançadas por palestrantes começam em `pending` e só aparecem para participantes depois que a organização aprova (migration `0010_event_status`). As consultas da agenda, do calendário, dos materiais recentes e do site filtram por `published`.
