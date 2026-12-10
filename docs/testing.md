# Testes

## Estratégia

| Nível         | Ferramenta                   | O que cobre                                                                           | Situação                    |
| ------------- | ---------------------------- | ------------------------------------------------------------------------------------- | --------------------------- |
| Unitário      | Vitest                       | Regras puras: datas e fuso, janela de check-in, códigos, sorteio, validações, uploads | 29 testes, rodam no CI      |
| Integração    | Vitest + Postgres            | Queries e Server Actions contra um banco real                                         | Não existe ainda            |
| Ponta a ponta | Playwright                   | Fluxos principais no navegador                                                        | Não existe ainda            |
| Estático      | ESLint, TypeScript, Prettier | Tipos, rotas tipadas, padrões do Next                                                 | Rodam no CI e no pre-commit |

Teste unitário vale para regra que dá para tirar do banco e do Next. Por isso as regras ficam em arquivos puros (`rules.ts`, `draw.ts`, `dates.ts`). Se uma regra nova depende do banco, prefira escrevê-la como função pura que recebe os dados, e teste essa função.

## Rodando

```bash
pnpm test          # uma vez
pnpm test:watch    # observando mudanças
```

Os testes ficam ao lado do código, com o nome `*.test.ts`.

## O que vale testar

- Toda regra de negócio nova em `rules.ts`.
- Todo schema Zod com regra além de "obrigatório" (datas, URLs, limites).
- Todo bug corrigido: escreva primeiro o teste que falha.
- Datas sempre com o fuso explícito e um caso perto da meia-noite.
- Aleatoriedade com a fonte injetada (veja `drawWinners`), para o teste ser determinístico.

## Próximos passos

Em ordem de valor, detalhados em [tech-debt.md](tech-debt.md):

1. **Integração do check-in e do sorteio.** São os fluxos que dão prêmio. Testar contra um Postgres temporário no CI (`services: postgres` no GitHub Actions) que: o código errado não dá ponto, o check-in repetido não duplica pontos, o sorteio respeita os critérios e não roda duas vezes.
2. **Permissões.** Uma participante chamando cada Server Action de admin precisa ser redirecionada.
3. **Ponta a ponta com Playwright** nos fluxos: cadastro e login, admin cria evento e anexa material, participante faz check-in, admin sorteia.

## Teste manual antes de uma release

- [ ] Cadastro, login e sair
- [ ] Admin cria evento com código; participante faz check-in e vê os pontos
- [ ] Admin anexa um PDF e um link; participante abre os dois; sem login o PDF não abre
- [ ] Calendário mostra o evento no dia certo
- [ ] Post e comentário no feed; apagar o próprio post
- [ ] Admin cria e faz um sorteio; participante vê o resultado
- [ ] Telas no celular
