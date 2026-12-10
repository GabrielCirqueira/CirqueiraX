# Documentação

Índice da documentação do CirqueiraX. IA: comece por [guias/PARA-IA.md](guias/PARA-IA.md).

| Pasta | Para quê |
| :--- | :--- |
| [guias/](guias/) | Como o time (e a IA) deve escrever código: pastas, nomenclatura, UI, nova funcionalidade |
| [funcionalidades/](funcionalidades/) | Como funcionam os processos e regras de negócio de cada módulo do sistema |
| [stack/](stack/) | Arquitetura técnica: frontend, backend, autenticação, processamento assíncrono |
| [ops/](ops/) | Como operar o repositório: Docker, deploy, Makefile, CLI, lint |
| [progresso/](progresso/) | Roadmap, índice de tópicos e melhorias pontuais |

---

## Funcionalidades e Processos do Sistema

| Arquivo | Descrição |
| :--- | :--- |
| [funcionalidades/FUNCIONALIDADES_DO_SISTEMA.md](funcionalidades/FUNCIONALIDADES_DO_SISTEMA.md) | **Guia para o cliente**: todas as páginas e funcionalidades em linguagem simples |
| [funcionalidades/CIRQUEIRAX.md](funcionalidades/CIRQUEIRAX.md) | Visão técnica geral: arquitetura, páginas, ciclo da mídia e modelo de dados |
| [funcionalidades/MUSICA.md](funcionalidades/MUSICA.md) | Página Música: Spotify e YouTube Music juntos, decisões, regras de dados e pendências |
| [funcionalidades/SPOTIFY.md](funcionalidades/SPOTIFY.md) | Spotify: conexão, coleta, importação do histórico, regras de cálculo e Cápsula Sonora |
| [funcionalidades/LIMITE_SPOTIFY.md](funcionalidades/LIMITE_SPOTIFY.md) | Cota do Spotify: quem consulta, ritmos, proteções, bloqueios e como investigar |
| [funcionalidades/YOUTUBE_MUSIC.md](funcionalidades/YOUTUBE_MUSIC.md) | YouTube Music: coleta pelo cookie, extensão do navegador, Takeout e identificação |
| [funcionalidades/YOUTUBE_PLAYER.md](funcionalidades/YOUTUBE_PLAYER.md) | Página de teste do player oficial do YouTube na rede do trabalho |
| [funcionalidades/MULTIUSUARIO.md](funcionalidades/MULTIUSUARIO.md) | Vários usuários: o que é de cada conta, pastas, Google Fotos por pessoa e como adicionar alguém |
| [funcionalidades/PERMISSOES.md](funcionalidades/PERMISSOES.md) | Permissões por funcionalidade, papéis ADM/usuário, `/usuarios` e `/perfil` |
| [guias/GUIA_SINCRONIZACAO_ECOSSISTEMA.md](guias/GUIA_SINCRONIZACAO_ECOSSISTEMA.md) | **Manual do ecossistema**: sincronização, Google Fotos, Celular (Syncthing-Fork) e Agente PC |
| [guias/GUIA_PDF_LIVRO_AUDIO.md](guias/GUIA_PDF_LIVRO_AUDIO.md) | **Guia do PDF para áudio**: como o Livro para Áudio lê o PDF e como escrever um para ouvir com clareza |
| [funcionalidades/DASHBOARD.md](funcionalidades/DASHBOARD.md) | Painel inicial: completo para ADM, início pessoal para usuário comum |
| [funcionalidades/CENTRAL_MIDIAS.md](funcionalidades/CENTRAL_MIDIAS.md) | Biblioteca unificada, abas, filtros, ações em lote e atalhos |
| [funcionalidades/DOWNLOADS_VIDEOS.md](funcionalidades/DOWNLOADS_VIDEOS.md) | Download de vídeos, fila, estratégias por plataforma, triagem e horários em lote |
| [funcionalidades/DOWNLOADS_AUDIO.md](funcionalidades/DOWNLOADS_AUDIO.md) | Download de MP3, player, estados e retenção de 7 dias |
| [funcionalidades/PRINTS.md](funcionalidades/PRINTS.md) | Ingestão de screenshots e galeria de prints |
| [funcionalidades/EDITOR_IMAGEM.md](funcionalidades/EDITOR_IMAGEM.md) | Editor de imagem, ferramentas, atalhos e salvamento como nova mídia |
| [funcionalidades/PRONUNCIA.md](funcionalidades/PRONUNCIA.md) | Inglês & Pronúncia: tradução PT/EN com DeepL, histórico, ciclo de correção, banco e API |
| [funcionalidades/MOTOR_PRONUNCIA.md](funcionalidades/MOTOR_PRONUNCIA.md) | Motor de pronúncia: resolvedores, modos Simples, Clara e Fala natural, versão do motor |
| [funcionalidades/LETRAS_MUSICA.md](funcionalidades/LETRAS_MUSICA.md) | Aba Tocando agora: letra sincronizada com pronúncia, Spotify e YouTube Music, LRCLIB |
| [funcionalidades/LETRA_PAINEL.md](funcionalidades/LETRA_PAINEL.md) | Letra na barra de tarefas do Linux: instalação, token por aparelho, API e comandos |
| [funcionalidades/SERVICOS_EXTERNOS.md](funcionalidades/SERVICOS_EXTERNOS.md) | Página de serviços externos: extensões, Letra na barra, agente, CirqueiraX Shot e ClipV, com downloads e instalação |
| [funcionalidades/EDITOR_MIDIAS.md](funcionalidades/EDITOR_MIDIAS.md) | Editor de mídias: fotos e vídeos na mesma tela, ajustes em lote, corte de vídeo e envio ao Google Fotos |
| [funcionalidades/LIVROS_AUDIO.md](funcionalidades/LIVROS_AUDIO.md) | Livros em áudio: PDF narrado por voz neural, leitor sincronizado e progresso |
| [funcionalidades/EXTRAIR_TEXTO.md](funcionalidades/EXTRAIR_TEXTO.md) | Extrair texto de imagem direto no navegador, sem servidor |
| [funcionalidades/AZURE_DEVOPS.md](funcionalidades/AZURE_DEVOPS.md) | Azure DevOps: árvore de work items em cascata, filtros, detalhes e exportação |
| [funcionalidades/NOTIFICACOES.md](funcionalidades/NOTIFICACOES.md) | Notificações de atualização (popup do que mudou) |
| [funcionalidades/POOL_IA.md](funcionalidades/POOL_IA.md) | Rodízio de provedores de IA, pausas e uso por funcionalidade |
| [funcionalidades/UPLOAD_MANUAL.md](funcionalidades/UPLOAD_MANUAL.md) | Upload pela web, formatos, limites e duplicados |
| [funcionalidades/AGENTE.md](funcionalidades/AGENTE.md) | Agente de prints em Python, instalação por sistema e comandos |
| [funcionalidades/GOOGLE_FOTOS.md](funcionalidades/GOOGLE_FOTOS.md) | OAuth, envio, álbuns, duplicados e histórico de envios |
| [funcionalidades/SYNCTHING.md](funcionalidades/SYNCTHING.md) | Pasta sincronizada, integração e réplica no Android |
| [funcionalidades/CATEGORIAS_E_REGRAS.md](funcionalidades/CATEGORIAS_E_REGRAS.md) | Categorias, regras de origem, distribuição e troca de categoria |
| [funcionalidades/TRANSCRICOES.md](funcionalidades/TRANSCRICOES.md) | Transcrição de áudios e vídeos (até 2 GB) com Whisper local, fila ao vivo, correção com IA, exportação e áudio apagado em 7 dias |
| [funcionalidades/RETENCAO_E_LIMPEZA.md](funcionalidades/RETENCAO_E_LIMPEZA.md) | Limpeza de vídeos, expiração de áudios (MP3 e transcrições) e rebaixar |

---

## Stack Técnica

| Arquivo | Quando abrir |
| :--- | :--- |
| [stack/FRONTEND.md](stack/FRONTEND.md) | React 19, Chakra UI v3, paleta cirqueira, TanStack Query, Zustand e rotas |
| [stack/BACKEND.md](stack/BACKEND.md) | Symfony 7.3, PHP 8.4, DefaultController, services, DTOs e serializers |
| [stack/AUTH.md](stack/AUTH.md) | Autenticação dupla: JWT RS256 para usuários web e TokenAgenteAuthenticator para agentes |
| [stack/MESSENGER.md](stack/MESSENGER.md) | Filas assíncronas do Messenger, mensagens, handlers e workers no Supervisor |

---

## Guias e Padrões de Código

| Arquivo | Quando abrir |
| :--- | :--- |
| [guias/PARA-IA.md](guias/PARA-IA.md) | **Comece aqui.** Passo a passo de como escrever código neste repo |
| [guias/Estruturação.md](guias/Estruturação.md) | Detalhe: pastas, layout (`Box`/`Text`), checklist de PR |
| [guias/DESIGN.md](guias/DESIGN.md) | Tokens visuais e componentes de UI |
| [guias/NOVA-FUNCIONALIDADE.md](guias/NOVA-FUNCIONALIDADE.md) | Passo a passo para uma tela/feature nova |
| [guias/GUIA-GERAL.md](guias/GUIA-GERAL.md) | Compêndio longo de padrões (consulta) |

---

## Ops e Infraestrutura

| Arquivo | Quando abrir |
| :--- | :--- |
| [ops/DOCKER.md](ops/DOCKER.md) | Compose, imagens, portas (`ports.env`) e storage externo |
| [ops/DEPLOY.md](ops/DEPLOY.md) | Produção, Nginx reverse proxy, SSL e deploy automático |
| [ops/DEPLOY_PRODUCAO.md](ops/DEPLOY_PRODUCAO.md) | Arquitetura real de produção na VPS, Syncthing, migração segura e atualizações contínuas |
| [ops/MAKEFILE.md](ops/MAKEFILE.md) | Comandos `make …` disponíveis |
| [ops/CLI.md](ops/CLI.md) | Scripts de console e automação |
| [ops/FORMATTING.md](ops/FORMATTING.md) | Biome e PHP-CS-Fixer |

---

## Referência e Progresso

| Arquivo | Quando abrir |
| :--- | :--- |
| [stack/DOCUMENTACAO_TECNICA.md](stack/DOCUMENTACAO_TECNICA.md) | Enciclopédia: env, portas, versionamento e regras de arquitetura |
| [progresso/README.md](progresso/README.md) | Histórico de roadmap e melhorias pontuais |
