# 0005. Arquivos no disco local, atrás de uma interface

- **Status:** Aceita, revisar antes do deploy serverless
- **Data:** 2026-12-10

## Contexto

A admin anexa slides e documentos às aulas. Ainda não foi escolhida a hospedagem, e o primeiro uso é local.

## Decisão

Gravar no disco (`UPLOAD_DIR`), com nome UUID gerado pelo servidor. Todo acesso passa por três funções em `lib/storage.ts`. O download sempre passa pela rota que confere a sessão, nunca por um link público.

## Alternativas consideradas

- **Supabase Storage / S3 desde o início:** exige credenciais e conta antes de poder testar.
- **Gravar no banco (bytea):** infla backups e o banco.

## Consequências

- Funciona em VPS, Docker com volume, Railway e Render.
- **Não funciona na Vercel nem em outro serverless**, onde o disco não persiste. Antes desse deploy, trocar `lib/storage.ts` para Supabase Storage com bucket privado e escrever a ADR que substitui esta.
- O backup precisa incluir a pasta de arquivos junto com o banco.
