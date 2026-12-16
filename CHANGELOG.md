# Changelog

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [versionamento semântico](https://semver.org/lang/pt-BR/).

## Em desenvolvimento

- A home ganhou uma lente interativa e um laboratório para comparar quatro filtros e inspecionar pixels em RGB na íris ou em uma imagem local.
- Login, cadastro e troca de senha permitem conferir a senha digitada.
- Portal e administração compartilham navegação móvel com foco contido e fechamento por Escape.
- Páginas de erro e de endereço inexistente oferecem recuperação em português.
- Administradoras bloqueiam e desbloqueiam contas pelo painel. O bloqueio derruba as sessões abertas e tira a pessoa do ranking, do diretório e dos sorteios.
- Administradoras criam contas pelo painel com senha provisória e escolhem entre somente admin e admin e participante.
- `pnpm db:seed --email … [--participante | --somente-admin]` cria ou promove uma admin direto no banco.
- Nova tela de entrar e criar conta, com a nebulosa da home numa ocular.

## [0.1.0] - 2026-12-10

### Adicionado

- Cadastro, login e perfil com curso, LinkedIn e bio.
- Agenda, calendário mensal e página de evento com link para o Google Agenda.
- Materiais de aula (arquivos e links) e documentos gerais, com download só para quem está logada.
- Check-in por código, presença marcada pela admin, lançamento manual de pontos e ranking.
- Feed da comunidade com comentários e lista para troca de LinkedIn.
- Sorteios com critérios (pontos mínimos, presença em evento) e resultado público.
- Área administrativa para eventos, materiais, sorteios e participantes.
