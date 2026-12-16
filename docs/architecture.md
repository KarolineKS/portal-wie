# Arquitetura

## Contexto

```mermaid
flowchart LR
  P[Participante] -->|navegador| App
  A[Administradora] -->|navegador| App
  subgraph App[Portal Next.js]
    Proxy[proxy.ts] --> RSC[Server Components]
    RSC --> DAL[lib/dal.ts]
    SA[Server Actions] --> DAL
    RH[Route Handler /api/arquivos] --> DAL
  end
  DAL --> DB[(PostgreSQL)]
  SA --> FS[(Armazenamento de arquivos)]
  RH --> FS
```

O portal é um único app Next.js. Não existe API separada: as páginas leem o banco em Server Components e as alterações passam por Server Actions. A única rota de API é o download de materiais, porque ela devolve um arquivo em vez de HTML.

## Camadas

| Camada           | Onde                                                                   | Responsabilidade                                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rotas            | `src/app`                                                              | Páginas, layouts e o route handler de arquivos. Só montam a tela a partir das consultas.                                                                         |
| Domínio          | `src/features/<domínio>`                                               | Por domínio: `schemas.ts` (validação Zod), `rules.ts` (regras puras), `queries.ts` (leitura), `actions.ts` / `admin-actions.ts` (Server Actions), `components/`. |
| Acesso           | `src/lib/dal.ts`                                                       | Lê a sessão e carrega a usuária do banco. Toda checagem de permissão passa por `requireUser()` e `requireAdmin()`.                                               |
| Infra            | `src/db`, `src/lib/session.ts`, `src/lib/storage.ts`, `src/lib/env.ts` | Conexão com o banco, cookie de sessão, arquivos e variáveis de ambiente.                                                                                         |
| UI compartilhada | `src/components`                                                       | Componentes sem regra de negócio.                                                                                                                                |

Regras de dependência:

- `app` pode importar de `features`, `lib`, `components` e `db`.
- `features` não importa de `app`. Um domínio pode usar o outro só pela API pública dele (`queries.ts`, `service.ts`).
- Regras de negócio ficam em `rules.ts` ou `draw.ts`, sem banco e sem Next, para serem testadas de forma unitária.
- Arquivos que só podem rodar no servidor importam `server-only`.

## Fluxo de uma requisição autenticada

```mermaid
sequenceDiagram
  participant B as Navegador
  participant X as proxy.ts
  participant S as Server Component / Action
  participant D as dal.ts
  participant P as Postgres
  B->>X: GET /eventos (cookie wie_session)
  alt sem cookie
    X-->>B: 307 /entrar?next=/eventos
  else com cookie
    X->>S: segue
    S->>D: requireUser()
    D->>D: unsealData(cookie)
    D->>P: SELECT usuária por id
    alt sessão inválida ou usuária removida
      D-->>B: redirect /entrar
    else ok
      D-->>S: { id, name, role }
      S->>P: consultas da página
      S-->>B: HTML em streaming
    end
  end
```

O `proxy.ts` faz só uma checagem rápida: tem cookie ou não. Ele não valida o cookie nem o papel. Quem decide é a DAL, chamada de novo em cada página e em cada Server Action, porque uma Server Action pode ser chamada direto, sem passar pela página.

## Renderização

O projeto usa Cache Components e Partial Prefetching do Next 16. A casca de cada página (layout, menu) é pré-renderizada, e o conteúdo que depende da sessão vem em streaming. Por isso:

- a leitura da sessão chama `connection()` antes de usar o relógio, senão o prerender falha;
- componentes que leem a URL no cliente (`usePathname`) ficam dentro de `<Suspense>`;
- nenhum dado de usuária é cacheado com `use cache`. Depois de uma alteração, as Server Actions chamam `revalidatePath("/", "layout")`.

## Datas

Tudo é gravado em UTC (`timestamp with time zone`). O que cada pessoa vê e digita está no fuso do navegador dela, lido do cookie `wie_tz` ([ADR 0009](adr/0009-fuso-de-cada-pessoa.md)); sem cookie, vale `America/Sao_Paulo`. A conversão fica em `src/lib/dates.ts` e `src/lib/timezone.ts`, testada inclusive na virada de dia.

## Arquivos

`src/lib/storage.ts` expõe três funções: `saveUpload`, `openUpload` e `deleteUpload`. Hoje elas gravam no disco local. Trocar por S3, R2 ou Supabase Storage é reescrever só esse arquivo. Veja a [ADR 0005](adr/0005-armazenamento-local-de-arquivos.md).
