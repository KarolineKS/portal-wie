# 0003. Autenticação própria com cookie selado

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto

Só há login por e-mail e senha e dois papéis (participante e admin). O papel precisa ser checado no servidor em toda página e Server Action.

## Decisão

Senha com bcrypt (custo 12). Sessão num cookie selado e criptografado com iron-session, guardando só o `userId`, válida por 14 dias. O papel é lido do banco a cada requisição pela DAL (`lib/dal.ts`).

## Alternativas consideradas

- **Supabase Auth:** traz recuperação de senha e confirmação de e-mail, mas troca o modelo de usuárias e obriga a usar o cliente do Supabase em todo o app.
- **Auth.js / Better Auth:** mais peças (adaptadores, tabelas extras) para um único provedor de login.
- **JWT com o papel dentro:** promover ou rebaixar alguém só valeria quando o token expirasse.

## Consequências

- Pouco código, fácil de auditar, e o papel sempre atualizado.
- Recuperação de senha, limite de tentativas e confirmação de e-mail são nossos para construir (veja [tech-debt.md](../tech-debt.md)).
- Sem sessões no banco, não dá para derrubar um dispositivo específico. Se isso for preciso, criar a tabela `sessions` e escrever uma ADR que substitui esta.
