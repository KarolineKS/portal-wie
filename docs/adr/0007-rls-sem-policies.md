# 0007. RLS ligado sem policies no Supabase

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

O Supabase publica todas as tabelas do schema `public` numa API REST acessível com a chave pública do projeto. O portal não usa essa API: acessa o banco direto pelo servidor. Deixá-la aberta exporia, entre outras coisas, o hash das senhas.

## Decisão

Ligar o Row Level Security em todas as tabelas e não criar nenhuma policy. Os papéis `anon` e `authenticated` ficam sem acesso. O portal conecta como dono das tabelas, que não passa pelo RLS.

## Alternativas consideradas

- **Desligar a API no painel do Supabase:** depende de uma configuração fora do repositório, fácil de esquecer num projeto novo.
- **Policies por usuária:** só faria sentido se o navegador acessasse o banco direto, o que não acontece.

## Consequências

- A proteção fica versionada numa migration e vale em qualquer projeto Supabase.
- Toda tabela nova precisa ligar o RLS na migration. Está no CONTRIBUTING e no [data-model.md](../data-model.md).
- Se um dia o portal usar o cliente do Supabase no navegador, será preciso escrever policies.
