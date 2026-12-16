# Dívida técnica e próximos passos

Lacunas conhecidas, em ordem de prioridade. Ao resolver uma, apague a linha e registre no `CHANGELOG.md`.

Prioridade: **P1** antes de abrir para todas as participantes; **P2** nas próximas versões; **P3** quando houver tempo.

## Segurança e contas

| Prio | Item                                        | Por quê                                                                                | Caminho sugerido                                                                        |
| ---- | ------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| P1   | Limite de tentativas no login e no cadastro | Hoje dá para testar senhas sem limite                                                  | Contar tentativas por IP e e-mail no Postgres ou num Redis; bloquear por alguns minutos |
| P1   | Controle de quem pode criar conta           | O cadastro público permite escolher participante ou palestrante                        | Definir com a organização quem pode entrar na turma e quem aprova palestrantes          |
| P1   | Recuperação de senha esquecida              | A troca já existe no perfil para quem sabe a senha atual                               | Token de uso único com validade curta, enviado por e-mail (Resend, SES)                 |
| P2   | Sessões no banco                            | Não dá para derrubar a sessão de um só dispositivo (o bloqueio da conta derruba todas) | Tabela `sessions`; o cookie guarda o id; o logout apaga a linha                         |
| P2   | Excluir conta pelo painel                   | Bloquear já dá pelo painel; excluir (pedido pela LGPD) só pelo banco                   | Apagar ou anonimizar a usuária e o que ela publicou                                     |
| P2   | Content-Security-Policy                     | Camada extra contra XSS                                                                | CSP com nonce no `proxy.ts` (guia `content-security-policy` do Next)                    |
| P3   | Log de auditoria das ações de admin         | Saber quem lançou ponto, sorteou ou apagou                                             | Tabela `audit_log` gravada nas `admin-actions`                                          |

## Qualidade

| Prio | Item                                          | Por quê                                                   | Caminho sugerido                                                                                          |
| ---- | --------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| P1   | Testes de integração do check-in e do sorteio | São os fluxos com prêmio e não têm teste contra o banco   | Veja [testing.md](testing.md#próximos-passos)                                                             |
| P2   | Testes ponta a ponta                          | Nenhum fluxo é testado no navegador automaticamente       | Playwright no CI com Postgres de serviço                                                                  |
| P2   | Navegação instantânea nas páginas logadas     | O modo dev avisa que a sessão é lida fora de `<Suspense>` | Ler a usuária num componente dentro de `<Suspense>` (guia `authentication-with-cache-components` do Next) |
| P3   | Paginação                                     | Feed, ranking e materiais carregam até um limite fixo     | Paginação por cursor (`created_at`, `id`)                                                                 |

## Operação

| Prio | Item                                    | Por quê                                                         | Caminho sugerido                                                                  |
| ---- | --------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| P1   | Persistência dos arquivos na hospedagem | Uploads dependem de disco local e precisam sobreviver ao deploy | Validar volume persistente e restauração ou usar armazenamento privado de objetos |
| P2   | Monitoramento de erros                  | Hoje um erro em produção só aparece no log                      | Sentry, ou `instrumentation.ts` com `onRequestError`                              |
| P2   | Backup automático testado               | Veja [operations.md](operations.md#backup)                      | Job agendado de `pg_dump` e restauração semestral                                 |
| P3   | Deploy de preview por PR                | Revisar mudanças antes do merge                                 | Preview da hospedagem + branch do Supabase                                        |

## Produto

Ideias que surgiram e não entraram na 0.1.0: notificação por e-mail antes do evento, exportar presenças em CSV, reações nos posts, inscrição com limite de vagas por evento.
