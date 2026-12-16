# 0009. Horários no fuso de cada pessoa

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

Participantes e palestrantes estão em estados com fusos diferentes (Acre, Amazonas, Brasília). Com o fuso fixo em `America/Sao_Paulo`, uma palestrante no Acre que cadastrava uma aula às 14h gravava 14h de Brasília, e quem estava no Acre via o horário errado.

## Decisão

O navegador grava o fuso IANA no cookie `wie_tz` (`<TimeZoneSync />`). O servidor lê esse cookie em `src/lib/timezone.ts` e usa o fuso para mostrar datas (`getDateFormat()`) e para interpretar o que a pessoa digita nos formulários de evento e de atividade (`eventSchemaIn`, `activitySchemaIn`). No banco tudo continua em UTC. Sem cookie, vale `America/Sao_Paulo`.

## Alternativas consideradas

- **Fuso no perfil da usuária:** exige uma configuração que quase ninguém faz, e não acompanha quem viaja.
- **Formatar as datas no cliente:** gera divergência de hidratação e piscada de horário, e não resolve a leitura do que é digitado.

## Consequências

- Na primeira visita a página aparece no fuso da organização e é atualizada uma vez com o fuso certo.
- Componentes que mostram data são Server Components `async`; um Client Component recebe a data já formatada.
- Certificados usam o fuso da organização, porque a data de emissão é da organização.
- O valor do cookie é validado com `Intl`; um fuso inválido cai no padrão.
