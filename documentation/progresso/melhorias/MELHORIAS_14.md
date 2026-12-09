# Melhorias — M261 a M280

> Detalhamento das melhorias **M261–M280**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 261 — Página Serviços Externos com Downloads e Guia de Instalação

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: criar uma página que liste e detalhe tudo o que o sistema oferece para o usuário instalar (extensões, script de letras do Spotify, agente e os dois programas novos enviados pelo usuário), com download de cada um e explicação de como funciona e como instalar.
- **Solução**:
  - página `/servicos-externos` (item "Serviços externos" no menu lateral, liberada para qualquer usuário logado) com um cartão por serviço: resumo, botão de download, e abas **Como funciona**, **Como instalar** (requisitos e passos com comandos copiáveis) e **Atualizar e remover**;
  - seis serviços: extensão CirqueiraX — YouTube Music, YT Music Spotify Skin, Letra na barra, Agente de prints, **CirqueiraX Shot** e **ClipV** (os dois últimos entraram no repositório nas pastas `cirqueirashot/` e `clipv/`, cada um com `VERSAO`);
  - seção "Sem nada para baixar aqui": histórico do YouTube Music feito pelo servidor e Syncthing;
  - o build do Vite passou a gerar `public/build/ferramentas/` (`cirqueirax-shot-<versão>.tar.gz`, `cirqueirax-clipv-<versão>.tar.gz` e `cirqueirax-agente-<versão>.zip`), sem `.env`, `.venv`, `__pycache__`, `.pyc` e logs; as versões vêm dos arquivos `VERSAO`, e os textos das extensões reaproveitam os já usados na página de música;
  - `librsvg2-common` entrou na lista de pacotes dos instaladores do Shot e do ClipV (sem ele o Shot não abre em instalações sem o carregador de SVG).
- **Validação**: build do front gerou os três pacotes e o conteúdo bate com as pastas do repositório; os instaladores do Shot e do ClipV rodaram a partir dos pacotes num Ubuntu 24.04 com tela virtual (ClipV gravou duas cópias no histórico; o Shot abriu a tela cheia; o instalador passou a instalar o carregador de SVG sozinho); página renderizada no Chromium com o tema escuro (aba "Como funciona"); tsc e Biome sem erros nos arquivos novos.
- **Não testado**: as abas "Como instalar" e "Atualizar e remover" no navegador, Linux Mint com Cinnamon (applet do ClipV e atalhos do Shot), os passos do agente no Windows, macOS e WSL2, e o download pelo site em produção.
- **Arquivos**:
  - `web/features/servicos-externos/` (novo), `web/App.tsx`, `web/layouts/{Sidebar,Header}.tsx`
  - `.tooling/frontend/vite.config.js`
  - `cirqueirashot/`, `clipv/`, `agente/VERSAO`
  - `documentation/funcionalidades/SERVICOS_EXTERNOS.md`
