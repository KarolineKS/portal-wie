# 0004. Pontuação como extrato de lançamentos

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

Pontos vêm de presença em eventos e de lançamentos manuais da organização, e valem para sorteios. Erros acontecem e precisam ser corrigidos sem perder o histórico.

## Decisão

Uma tabela `point_entries` com valor, motivo, evento (quando houver) e autora. O total é a soma. Correção é um lançamento negativo. Um índice único parcial impede que a mesma presença gere pontos duas vezes.

## Alternativas consideradas

- **Coluna `points` em `users`:** mais rápida de ler, mas perde o motivo de cada ponto e fica sujeita a corrida entre duas atualizações.

## Consequências

- Toda pontuação é auditável e a participante vê o próprio extrato.
- O ranking faz um `SUM` com `GROUP BY`. Para centenas de participantes é instantâneo; com muito mais, criar uma view materializada.
- Mudar os pontos de um evento depois não altera quem já fez check-in.
