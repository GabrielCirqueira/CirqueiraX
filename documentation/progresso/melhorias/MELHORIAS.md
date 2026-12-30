# Registro de Melhorias e Correções

> Histórico de melhorias pontuais, refinamentos de UI/UX e correções do cirqueiraX.

> [!IMPORTANT]
> Para registrar uma nova melhoria, siga o fluxo descrito em [README.md](README.md).
> Alterações de frontend → [FRONTEND.md](../../stack/FRONTEND.md). Alterações de backend → [BACKEND.md](../../stack/BACKEND.md).

> Os detalhes de cada melhoria estão nos arquivos desta pasta:
> - **M1–M20** → [MELHORIAS_1.md](MELHORIAS_1.md)
> - **M21–M40** → [MELHORIAS_2.md](MELHORIAS_2.md)
> - **M41–M60** → [MELHORIAS_3.md](MELHORIAS_3.md)
> - **M61–M80** → [MELHORIAS_4.md](MELHORIAS_4.md)
> - **M81–M100** → [MELHORIAS_5.md](MELHORIAS_5.md)
> - **M101–M120** → [MELHORIAS_6.md](MELHORIAS_6.md)
> - **M121–M140** → [MELHORIAS_7.md](MELHORIAS_7.md)
> - **M141–M160** → [MELHORIAS_8.md](MELHORIAS_8.md)
> - **M161–M180** → [MELHORIAS_9.md](MELHORIAS_9.md)
> - **M181–M200** → [MELHORIAS_10.md](MELHORIAS_10.md)
> - **M201–M220** → [MELHORIAS_11.md](MELHORIAS_11.md)
> - **M221–M240** → [MELHORIAS_12.md](MELHORIAS_12.md)
> - **M241–M260** → [MELHORIAS_13.md](MELHORIAS_13.md)
> - **M261–M280** → [MELHORIAS_14.md](MELHORIAS_14.md)
> - **M281–M300** → [MELHORIAS_15.md](MELHORIAS_15.md)

| ID | Melhoria / Tarefa | Status | Data | Detalhes |
|---|---|---|---|---|
| M1 | Autenticação por Email/Senha, Tela de Login e Comando CLI (`app:usuario:criar`) | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-1--autenticação-com-emailsenha-e-comando-cli-para-criação-de-usuários) |
| M2 | Correção de Erro 500 no Dashboard e Resiliência de Status do Daemon Syncthing | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-2--correção-de-erro-500-no-dashboard-e-status-syncthing) |
| M3 | Unicidade de Keys no Mapeamento de Categorias do Dashboard | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-3--unicidade-de-keys-na-listagem-de-categorias) |
| M4 | Correção de Prop `isDisabled` e Variantes de Botão em `CampoNovoLink` | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-4--adequação-de-propriedades-dom-em-camponovolink) |
| M5 | Reestruturação de Modais HeroUI / React Aria (`PressResponder`) em Downloads | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-5--reestruturação-de-modais-heroui-em-downloads-de-vídeo) |
| M6 | Instalação e Habilitação de `yt-dlp` e `ffmpeg` no Container para Download de Vídeos | ✅ Concluído | 28/09/2026 | [ver](MELHORIAS_1.md#melhoria-6--instalação-de-yt-dlp-e-ffmpeg-para-extração-e-download-de-vídeos) |
| M7 | Migração completa de HeroUI + Tailwind CSS para Chakra UI v3 | ✅ Concluído | 29/09/2026 | [ver](MELHORIAS_1.md#melhoria-7--migração-de-heroui--tailwind-css-para-chakra-ui-v3) |
| M8 | Visualização de Vídeo, Streaming com Range Headers, Prévia de Thumbnails e Download Direto | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-8--visualização-de-vídeo-streaming-com-range-headers-prévia-de-thumbnails-e-download-direto) |
| M9 | Correção do Componente Toaster e Layout de Notificações Chakra UI v3 | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-9--correção-do-componente-toaster-e-layout-de-notificações-chakra-ui-v3) |
| M10 | Campo Dedicado de Thumbnail na Entidade MediaItem e Migração de Banco | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-10--campo-dedicado-de-thumbnail-na-entidade-mediaitem-e-migração-de-banco) |
| M11 | Ajuste do `.gitignore` para Ignorar Mídias Baixadas e Storage em `devops/var/` | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-11--ajuste-do-gitignore-para-ignorar-mídias-baixadas-e-storage-em-devopsvar) |
| M12 | Refatoração de `MediaItemController` e `BaixarVideoDownloadService` com Clean Code e Use Case Dedicado | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-12--refatoração-de-mediaitemcontroller-e-baixarvideodownloadservice-com-clean-code-e-use-case-dedicado) |
| M13 | Modal Avançado de Edição de Metadados com Data, Horário, Duração, Thumbnail e Atalhos Rápidos | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-13--modal-avançado-de-edição-de-metadados-com-data-horário-duração-thumbnail-e-atalhos-rápidos) |
| M14 | Migração de Schema via Makefile, Backfill de Thumbnails e Correção de Erro 500 | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-14--migração-de-schema-via-makefile-backfill-de-thumbnails-e-correção-de-erro-500) |
| M15 | Detalhamento Completo dos Cards de Vídeo (Data, Horário, Tamanho e Extensão) | ✅ Concluído | 03/10/2026 | [ver](MELHORIAS_1.md#melhoria-15--detalhamento-completo-dos-cards-de-vídeo-data-horário-tamanho-e-extensão) |
| M16 | Extração Automática de Código OAuth2 no Comando de Autorização Google Fotos | ✅ Concluído | 04/10/2026 | [ver](MELHORIAS_1.md#melhoria-16--extração-automática-de-código-oauth2-no-comando-de-autorização-google-fotos) |
| M17 | Padronização de Importações Explícitas de Classes PHP (Zero FQCN Inline) | ✅ Concluído | 04/10/2026 | [ver](MELHORIAS_1.md#melhoria-17--padronização-de-importações-explícitas-de-classes-php-zero-fqcn-inline) |
| M18 | Padronização de Métodos de Verificação de Estado em Entidades e Enums (`is...`) | ✅ Concluído | 05/10/2026 | [ver](MELHORIAS_1.md#melhoria-18--padronização-de-métodos-de-verificação-de-estado-em-entidades-e-enums-is) |
| M19 | Execução Automática em Background dos Workers do Messenger e Scheduler via Supervisord | ✅ Concluído | 05/10/2026 | [ver](MELHORIAS_1.md#melhoria-19--execução-automática-em-background-dos-workers-do-messenger-e-scheduler-via-supervisord) |
| M20 | Correção de Erro 500 no Dashboard (`TypeError: Cannot access offset of type App\Enum\StatusMediaItem on array`) | ✅ Concluído | 05/10/2026 | [ver](MELHORIAS_1.md#melhoria-20--correção-de-erro-500-no-dashboard-typeerror-cannot-access-offset-of-type-appenumstatusmediaitem-on-array) |
| M21 | Status Explícito `sem_categoria` para Mídias Baixadas sem Categoria/Álbum | ✅ Concluído | 05/10/2026 | [ver](MELHORIAS_2.md#melhoria-21--status-explícito-sem_categoria-para-mídias-baixadas-sem-categoriaálbum) |
| M22 | Port do Sistema de Paleta OKLCH Brand, Tokens de Tema e Documentação Técnica | ✅ Concluído | 09/10/2026 | [ver](MELHORIAS_2.md#melhoria-22--port-do-sistema-de-paleta-oklch-brand-tokens-de-tema-e-documentação-técnica) |
| M23 | Redesenho da Central de Downloads com Alternador Grid/Lista e Componente Tabela | ✅ Concluído | 09/10/2026 | [ver](MELHORIAS_2.md#melhoria-23--redesenho-da-central-de-downloads-com-alternador-gridlista-e-componente-tabela) |
| M24 | Padronização da Paleta Cirqueira, Refinamento de UI de Autenticação e Sidebar Global | ✅ Concluído | 09/10/2026 | [ver](MELHORIAS_2.md#melhoria-24--padronização-da-paleta-cirqueira-refinamento-de-ui-de-autenticação-e-sidebar-global) |
| M25 | Ingestão Instantânea via Clipboard Global (Ctrl+V) e Detecção Automática de Mídias | ✅ Concluído | 10/10/2026 | [ver](MELHORIAS_2.md#melhoria-25--ingestão-instantânea-via-clipboard-global-ctrlv-e-detecção-automática-de-mídias) |
| M26 | Separação de Lógica no Frontend, Utilitários Declarativos e Regra de Componentes Limpos | ✅ Concluído | 10/10/2026 | [ver](MELHORIAS_2.md#melhoria-26--separação-de-lógica-no-frontend-utilitários-declarativos-e-regra-de-componentes-limpos) |
| M27 | Refatoração Global de Componentes com Lógica Extrema e Remoção de Dependência Externa | ✅ Concluído | 10/10/2026 | [ver](MELHORIAS_2.md#melhoria-27--refatoração-global-de-componentes-com-lógica-extrema-e-remoção-de-dependência-externa) |
| M28 | Migração Automática de Categorias Padrão, Resiliência de Armazenamento Local e Guia Syncthing | ✅ Concluído | 10/10/2026 | [ver](MELHORIAS_2.md#melhoria-28--migração-automática-de-categorias-padrão-resiliência-de-armazenamento-local-e-guia-syncthing) |
| M29 | Monitoramento de Aplicação, Métricas e Painel de Status Multiplataforma para o Agente | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-29--monitoramento-de-aplicação-métricas-e-painel-de-status-multiplataforma-para-o-agente) |
| M30 | Reestruturação e Modularização Limpa do Agente Python (`agente/core/`, `env/`, `scripts/`) | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-30--reestruturação-e-modularização-limpa-do-agente-python-agente) |
| M31 | Suíte de Comandos Utilitários do Terminal e Troca Dinâmica de Ambientes no Agente | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-31--suíte-de-comandos-utilitários-do-terminal-e-troca-dinâmica-de-ambientes-no-agente) |
| M32 | Suporte e Detecção Automática de WSL, PollingObserver para DrvFs e Instalador Dedicado | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-32--suporte-e-detecção-automática-de-wsl-pollingobserver-para-drvfs-e-instalador-dedicado) |
| M33 | Separação Estrita de Mídias: Módulo Exclusivo de Prints & Capturas (`/prints`) e Isolamento de Downloads | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-33--separação-estrita-de-mídias-módulo-exclusivo-de-prints--capturas-prints-e-isolamento-de-downloads) |
| M34 | Distribuição Temporal de Vídeos: Atalhos Retroativos Estilo Franky e Distribuição em Lote | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-34--distribuição-temporal-de-vídeos-atalhos-retroativos-estilo-franky-e-distribuição-em-lote) |
| M35 | Unificação de Pasta de Prints e Ajuste das 3 Categorias de Vídeos (Memes, Shingeki e One Piece) | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-35--unificação-de-pasta-de-prints-e-ajuste-das-3-categorias-de-vídeos-memes-shingeki-e-one-piece) |
| M36 | Redesign da Grade de Prints Estilo Google Fotos: Visual Limpo, Ações no Hover e Expansão Rápida | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-36--redesign-da-grade-de-prints-estilo-google-fotos-visual-limpo-ações-no-hover-e-expansão-rápida) |
| M37 | Detecção de Duplicatas e Sincronização Sob Demanda com Google Fotos | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-37--detecção-de-duplicatas-e-sincronização-sob-demanda-com-google-fotos) |
| M38 | Redesign da Central de Downloads com Layout Amplo e Cards de Vídeo Cinematográficos 16:9 | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-38--redesign-da-central-de-downloads-com-layout-amplo-e-cards-de-vídeo-cinematográficos-169) |
| M39 | Conformidade Estrita com o Design System: Eliminação de Hex/RGBA e Adoção Integral de `theme.ts` | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-39--conformidade-estrita-com-o-design-system-eliminação-de-hexrgba-e-adoção-integral-de-themets) |
| M40 | Alinhamento Integral de Fuso Horário Local (`America/Sao_Paulo`) no Backend Docker e Frontend | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_2.md#melhoria-40--alinhamento-integral-de-fuso-horário-local-americasao_paulo-no-backend-docker-e-frontend) |
| M41 | Redesign Completo da Central de Upload Manual & Triagem com Layout Amplo, Grade/Tabela e Ingestão via Clipboard | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_3.md#melhoria-41--redesign-completo-da-central-de-upload-manual--triagem-com-layout-amplo-prévia-em-gradetabela-e-ingestão-via-clipboard) |
| M42 | Atalhos Ágeis de Categorização em Lote (Fila e Triagem), Detecção de Capturas e Proteção Anti-Duplicação | ✅ Concluído | 11/10/2026 | [ver](MELHORIAS_3.md#melhoria-42--atalhos-ágeis-de-categorização-em-lote-fila-e-triagem-detecção-inteligente-de-capturas-e-garantia-estrita-anti-duplicação) |
| M43 | Central Unificada de Mídias (`/central-midias`) com Galeria Fluida Estilo Google Fotos para Todas as Mídias | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-43--central-unificada-de-mídias-central-midias-com-galeria-fluida-estilo-google-fotos-para-todas-as-mídias) |
| M44 | Resolução da Visibilidade de Prints do Agente e Downloads de Vídeos na Central de Mídias com Contadores e Miniaturas FFmpeg | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-44--resolução-da-visibilidade-de-prints-do-agente-e-downloads-de-vídeos-na-central-de-mídias-com-contadores-nas-abas-limite-de-60-itens-e-miniaturas-ffmpeg) |
| M45 | Correção de Layout Quebrado nos Botões de Abas da Central de Mídias e no Grid de Saúde do Ecossistema no Dashboard | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-45--correção-de-layout-quebrado-nos-botões-de-abas-da-central-de-mídias-e-no-grid-de-saúde-do-ecossistema-no-dashboard) |
| M46 | Resolução de Erros de Quota 429 no Google Fotos com Semáforo de Concorrência, Backoff Exponencial e Limpeza da Fila Operacional | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-46--resolução-de-erros-de-quota-429-no-google-fotos-com-semáforo-de-concorrência-backoff-exponencial-e-limpeza-da-fila-operacional) |
| M47 | Otimização Extrema de Performance: Eliminação de Gargalos Backend (DBAL Nativo), Resolução de N+1, Code-Splitting de Bundles e Ajuste de Polling | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-47--otimização-extrema-de-performance-eliminação-de-gargalos-backend-dbal-nativo-resolução-de-n1-code-splitting-de-bundles-e-ajuste-de-polling) |
| M48 | Transições Suaves e Microinterações Fluidas de Alta Performance (GPU Aceleradas) sem Perda de Fluidez | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-48--transições-suaves-e-microinterações-fluidas-de-alta-performance-gpu-aceleradas-sem-perda-de-fluidez) |
| M49 | Agendamento de Limpeza de Vídeos Antigos do Sistema (> 7 Dias), Novo Status `arquivo_removido`, Proteção Estrita da Pasta do Syncthing/Celular e Rebaixar com Preservação de Datas | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-49--agendamento-de-limpeza-de-vídeos-antigos-do-sistema--7-dias-novo-status-arquivo_removido-arquivo-removido-proteção-estrita-da-pasta-do-syncthingcelular-e-rebaixar-com-preservação-de-datas-e-metadados) |
| M50 | Painel de Métricas de Vídeos no Dashboard: Total Baixados no Sistema, Permanecem na VPS, Apagados Hoje e Espaço Liberado | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-50--painel-de-métricas-de-vídeos-no-dashboard-total-baixados-no-sistema-permanecem-na-vps-apagados-hoje-e-espaço-liberado) |
| M51 | Importação de Histórico de Vídeos da Franky, Enriquecimento em Lote de Thumbnails e Paginação Estendida (50 Itens) | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-51--importação-de-histórico-de-vídeos-da-franky-enriquecimento-em-lote-de-thumbnails-e-paginação-estendida-50-itens) |
| M52 | Infraestrutura Completa de SEO, Metadados Open Graph/Twitter Cards e Identidade Visual Flat Design (OG Banner 16:9 e Suíte Multiplataforma de Favicons) | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-52--infraestrutura-completa-de-seo-metadados-open-graphtwitter-cards-e-identidade-visual-flat-design-og-banner-169-e-suíte-multiplataforma-de-favicons) |
| M53 | Infraestrutura Docker de Produção: Cache Persistente de Miniaturas, Ferramentas de Mídia e Guia de Deploy VPS (`DEPLOY_PRODUCAO.md`) | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-53--infraestrutura-docker-de-produção-cache-persistente-de-miniaturas-ferramentas-de-mídia-e-guia-de-deploy-vps-deploy_producaomd) |
| M54 | Renderização de Barras de Ações em Lote via `<Portal>` Global contra Quebra de Layout | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-54--renderização-de-barras-de-ações-em-lote-via-portal-global-contra-quebra-de-layout) |
| M55 | Filtros e Seleção Rápida por Categoria (Todas, Sem Categoria, Com Categoria) na Central de Downloads | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-55--filtros-e-seleção-rápida-por-categoria-todas-sem-categoria-com-categoria-na-central-de-downloads) |
| M56 | Ajuste Fino de Layout e Prevenção de Quebra de Linha na Barra Flutuante de Ações em Lote | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-56--ajuste-fino-de-layout-e-prevenção-de-quebra-de-linha-na-barra-flutuante-de-ações-em-lote) |
| M57 | Redesign do Modal de Categorização em Lote de Downloads com Cards Visuais e Seleção Direta | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-57--redesign-do-modal-de-categorização-em-lote-de-downloads-com-cards-visuais-e-seleção-direta) |
| M58 | Guia Arquitetural e Operacional Completo do Ecossistema CirqueiraX (`GUIA_SINCRONIZACAO_ECOSSISTEMA.md`) | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-58--guia-arquitetural-e-operacional-completo-do-ecossistema-cirqueirax-guia_sincronizacao_ecossistemamd) |
| M59 | Fila Sequencial de Downloads com Suporte a Múltiplos Links Simultâneos e Painel Flutuante de Progresso | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-59--fila-sequencial-de-downloads-com-suporte-a-múltiplos-links-simultâneos-e-painel-flutuante-de-progresso) |
| M60 | Centralização Global de Todos os Modais do Sistema via `<Portal>` Desacoplados de Animações de Página | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_3.md#melhoria-60--centralização-global-de-todos-os-modais-do-sistema-via-portal-desacoplados-de-animações-de-página) |
| M61 | Deploy Automatizado Não-Bloqueante em `scripts/update.sh` com Detecção de TTY para Execuções Remotas | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-61--deploy-automatizado-não-bloqueante-em-scriptsupdatesh-com-detecção-de-tty-para-execuções-remotas) |
| M62 | Persistência do Volume de Downloads no Docker, Auto-Recuperação de Mídias Ausentes e Comando `app:media:rebaixar` | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-62--persistência-do-volume-de-downloads-no-docker-auto-recuperação-de-mídias-ausentes-e-comando-appmediarebaixar) |
| M63 | Comando CLI `app:google-fotos:enviar` para Sincronização Direta, Operação em Lote e Diagnóstico com Google Photos | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-63--comando-cli-appgoogle-fotosenviar-para-sincronização-direta-operação-em-lote-e-diagnóstico-com-google-photos) |
| M64 | Resiliência na Exclusão de Mídias, Correção de Permissões de Storage e Resolução do Erro React #130 na Fila de Downloads | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-64--resiliência-na-exclusão-de-mídias-correção-de-permissões-de-storage-e-resolução-do-erro-react-130-na-fila-de-downloads) |
| M65 | Fluxo Web Interativo de Autorização e Reconexão OAuth do Google Fotos com Alerta de Token Expirado e Modal Direto | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-65--fluxo-web-interativo-de-autorização-e-reconexão-oauth-do-google-fotos-com-alerta-de-token-expirado-e-modal-direto) |
| M66 | Bloqueio de Reenvio de Mídias Históricas da Franky para o Google Fotos e Comando de Limpeza | ✅ Concluído | 12/10/2026 | [ver](MELHORIAS_4.md#melhoria-66--bloqueio-de-reenvio-de-mídias-históricas-da-franky-para-o-google-fotos-e-comando-de-limpeza) |
| M67 | Inversão de Ordem e Reordenação Manual no Modal de Distribuição de Horários em Lote de Downloads | ✅ Concluído | 13/10/2026 | [ver](MELHORIAS_4.md#melhoria-67--inversão-de-ordem-e-reordenação-manual-no-modal-de-distribuição-de-horários-em-lote-de-downloads) |
| M68 | Injeção Automática de Metadados de Criação via FFmpeg (`creation_time`) e Timestamps no Arquivo Físico para Google Fotos | ✅ Concluído | 13/10/2026 | [ver](MELHORIAS_4.md#melhoria-68--injeção-automática-de-metadados-de-criação-via-ffmpeg-creation_time-e-timestamps-no-arquivo-físico-para-google-fotos) |
| M69 | Remoção de Blur e Animações de Página que Travavam Carregamento, Navegação e Popups | ✅ Concluído | 13/10/2026 | [ver](MELHORIAS_4.md#melhoria-69--remoção-de-blur-e-animações-de-página-que-travavam-carregamento-navegação-e-popups) |
| M70 | Ordenação da Central de Downloads pela Data de Exibição do Vídeo (Download ou Edição) | ✅ Concluído | 13/10/2026 | [ver](MELHORIAS_4.md#melhoria-70--ordenação-da-central-de-downloads-pela-data-de-exibição-do-vídeo-download-ou-edição) |
| M71 | Data de Criação do Download no Momento do Download, e não na Data de Publicação da Plataforma | ✅ Concluído | 14/10/2026 | [ver](MELHORIAS_4.md#melhoria-71--data-de-criação-do-download-no-momento-do-download-e-não-na-data-de-publicação-da-plataforma) |
| M72 | Suporte Nativo a Cookies para yt-dlp, Diagnóstico de Bloqueio Anti-Bot e Exibição de Mensagens Claras de Erro | ✅ Concluído | 15/10/2026 | [ver](MELHORIAS_4.md#melhoria-72--suporte-nativo-a-cookies-para-yt-dlp-diagnóstico-de-bloqueio-anti-bot-e-exibição-de-mensagens-claras-de-erro) |
| M73 | Resiliência da Fila de Downloads, Download + Extração de Metadados em Passo Único e Isolamento de Flags por Plataforma (TikTok / YouTube / X) | ✅ Concluído | 15/10/2026 | [ver](MELHORIAS_4.md#melhoria-73--resiliência-da-fila-de-downloads-download--extração-de-metadados-em-passo-único-e-isolamento-de-flags-por-plataforma-tiktok--youtube--x) |
| M74 | Sincronização de `metadata.horario` na Edição Individual de Metadados e Prioridade de Exibição de Hora nos Cards | ✅ Concluído | 15/10/2026 | [ver](MELHORIAS_4.md#melhoria-74--sincronização-de-metadatahorario-na-edição-individual-de-metadados-e-prioridade-de-exibição-de-hora-nos-cards) |
| M75 | Personalização de Modos de Visualização (Grade, Compacto, Galeria e Lista) e Atalhos de Densidade por Linha na Central de Downloads | ✅ Concluído | 16/10/2026 | [ver](MELHORIAS_4.md#melhoria-75--personalização-de-modos-de-visualização-grade-compacto-galeria-e-lista-e-atalhos-de-densidade-por-linha-na-central-de-downloads) |
| M76 | Rebaixamento Individual Síncrono com Feedback de Progresso e Mensagens de Erro Claras para Vídeos com Arquivo Removido | ✅ Concluído | 16/10/2026 | [ver](MELHORIAS_4.md#melhoria-76--rebaixamento-individual-síncrono-com-feedback-de-progresso-e-mensagens-de-erro-claras-para-vídeos-com-arquivo-removido) |
| M77 | Downloads do Instagram: Link sem Parâmetros de Rastreamento, Cookies Próprios, Retentativa e Mensagens Claras na Fila | ✅ Concluído | 17/10/2026 | [ver](MELHORIAS_4.md#melhoria-77--downloads-do-instagram-link-sem-parâmetros-de-rastreamento-cookies-próprios-retentativa-e-mensagens-claras-na-fila) |
| M78 | Download de Vídeos do X Marcados como Sensíveis via FxTwitter e Fila sem Links Duplicados | ✅ Concluído | 17/10/2026 | [ver](MELHORIAS_4.md#melhoria-78--download-de-vídeos-do-x-marcados-como-sensíveis-via-fxtwitter-e-fila-sem-links-duplicados) |
| M79 | Agente de Prints Independente no Windows, sem Depender do WSL | ✅ Concluído | 18/10/2026 | [ver](MELHORIAS_4.md#melhoria-79--agente-de-prints-independente-no-windows-sem-depender-do-wsl) |
| M80 | Envio dos Prints que Ficaram Pendentes Enquanto o Agente Estava Parado | ✅ Concluído | 18/10/2026 | [ver](MELHORIAS_4.md#melhoria-80--envio-dos-prints-que-ficaram-pendentes-enquanto-o-agente-estava-parado) |
| M81 | Remoção da Janela de CMD que Abria a Cada Minuto no Agente de Prints | ✅ Concluído | 18/10/2026 | [ver](MELHORIAS_5.md#melhoria-81--remoção-da-janela-de-cmd-que-abria-a-cada-minuto-no-agente-de-prints) |
| M82 | Um Print Deixa de Ser Enviado Três Vezes pelo Agente | ✅ Concluído | 18/10/2026 | [ver](MELHORIAS_5.md#melhoria-82--um-print-deixa-de-ser-enviado-três-vezes-pelo-agente) |
| M83 | Fila de Downloads Remove Itens Concluídos e Mantém Só Pendentes, em Download e com Erro | ✅ Concluído | 19/10/2026 | [ver](MELHORIAS_5.md#melhoria-83--fila-de-downloads-remove-itens-concluídos-e-mantém-só-pendentes-em-download-e-com-erro) |
| M84 | Prints Enviados ao Google Fotos com a Data de Captura e o Nome Real do Arquivo | ✅ Concluído | 21/10/2026 | [ver](MELHORIAS_5.md#melhoria-84--prints-enviados-ao-google-fotos-com-a-data-de-captura-e-o-nome-real-do-arquivo) |
| M85 | Histórico de Envios ao Google Fotos com Status, Conta, Tentativa e Erro | ✅ Concluído | 21/10/2026 | [ver](MELHORIAS_5.md#melhoria-85--histórico-de-envios-ao-google-fotos-com-status-conta-tentativa-e-erro) |
| M86 | Dashboard Redesenhado em Estilo Minimalista, sem Gradientes | ✅ Concluído | 21/10/2026 | [ver](MELHORIAS_5.md#melhoria-86--dashboard-redesenhado-em-estilo-minimalista-sem-gradientes) |
| M87 | Remover Categoria em Lote na Tela de Downloads | ✅ Concluído | 21/10/2026 | [ver](MELHORIAS_5.md#melhoria-87--remover-categoria-em-lote-na-tela-de-downloads) |
| M88 | Seleção em Intervalo com Shift na Tela de Downloads | ✅ Concluído | 21/10/2026 | [ver](MELHORIAS_5.md#melhoria-88--seleção-em-intervalo-com-shift-na-tela-de-downloads) |
| M89 | Editor de Imagem para Anotar Prints (Setas, Formas, Texto, Marcadores) | ✅ Concluído | 22/10/2026 | [ver](MELHORIAS_5.md#melhoria-89--editor-de-imagem-para-anotar-prints-setas-formas-texto-marcadores) |
| M90 | Editor de Imagem: Selecionar, Mover, Redimensionar e Ajustar Propriedades das Formas | ✅ Concluído | 22/10/2026 | [ver](MELHORIAS_5.md#melhoria-90--editor-de-imagem-selecionar-mover-redimensionar-e-ajustar-propriedades-das-formas) |
| M91 | Editor de Imagem Lembra as Últimas Configurações de Cada Ferramenta | ✅ Concluído | 22/10/2026 | [ver](MELHORIAS_5.md#melhoria-91--editor-de-imagem-lembra-as-últimas-configurações-de-cada-ferramenta) |
| M92 | Página de Downloads MP3 (Áudio Atrelado à Conta, Expira em 7 Dias) | ✅ Concluído | 22/10/2026 | [ver](MELHORIAS_5.md#melhoria-92--página-de-downloads-mp3-áudio-atrelado-à-conta-expira-em-7-dias) |
| M93 | Página de Downloads MP3 Redesenhada (Grade de Capas, Player Fixo, Cabeçalho com Contadores) | ✅ Concluído | 23/10/2026 | [ver](MELHORIAS_5.md#melhoria-93--página-de-downloads-mp3-redesenhada-grade-de-capas-player-fixo-cabeçalho-com-contadores) |
| M94 | Vídeos do YouTube Voltam a Baixar na Melhor Qualidade (Não Mais 360p) | ✅ Concluído | 23/10/2026 | [ver](MELHORIAS_5.md#melhoria-94--vídeos-do-youtube-voltam-a-baixar-na-melhor-qualidade-não-mais-360p) |
| M95 | Downloads de Vídeo Limitados a Full HD em H.264 (Arquivos Menores e Compatíveis) | ✅ Concluído | 23/10/2026 | [ver](MELHORIAS_5.md#melhoria-95--downloads-de-vídeo-limitados-a-full-hd-em-h264-arquivos-menores-e-compatíveis) |
| M96 | Leitor de Livros em Áudio Abre em Navegadores Mais Antigos e o Áudio Não Depende Mais do PDF | ✅ Concluído | 02/11/2026 | [ver](MELHORIAS_5.md#melhoria-96--leitor-de-livros-em-áudio-abre-em-navegadores-mais-antigos-e-o-áudio-não-depende-mais-do-pdf) |
| M97 | Progresso Real da Geração de Áudio no Painel de Livros | ✅ Concluído | 02/11/2026 | [ver](MELHORIAS_5.md#melhoria-97--progresso-real-da-geração-de-áudio-no-painel-de-livros) |
| M98 | Player do Livro em Áudio Volta a Aparecer (Consulta de Partes Retornava Vazio) | ✅ Concluído | 02/11/2026 | [ver](MELHORIAS_5.md#melhoria-98--player-do-livro-em-áudio-volta-a-aparecer-consulta-de-partes-retornava-vazio) |
| M99 | Player do Livro Toca Sem Quebrar a Tela | ✅ Concluído | 02/11/2026 | [ver](MELHORIAS_5.md#melhoria-99--player-do-livro-toca-sem-quebrar-a-tela) |
| M100 | Voz do Livro em Áudio no Idioma do Livro | 🟡 Publicado, falta validar | 02/11/2026 | [ver](MELHORIAS_5.md#melhoria-100--voz-do-livro-em-áudio-no-idioma-do-livro) |
| M101 | Apagar Livro Interrompe a Geração e Libera a Fila na Hora | 🟡 Publicado, falta validar | 02/11/2026 | [ver](MELHORIAS_6.md#melhoria-101--apagar-livro-interrompe-a-geração-e-libera-a-fila-na-hora) |
| M102 | Narração Sem Pausa em Toda Quebra de Linha | ✅ Concluída | 02/11/2026 | [ver](MELHORIAS_6.md#melhoria-102--narração-sem-pausa-em-toda-quebra-de-linha) |
| M103 | Redesign do Leitor em Formato de Livro 3D e Player Unificado no Tema do Sistema | ✅ Concluída | 02/11/2026 | [ver](MELHORIAS_6.md#melhoria-103--redesign-do-leitor-em-formato-de-livro-3d-e-player-unificado-no-tema-do-sistema) |
| M104 | Refazer Áudio Gerado Antes da Narração Corrigida | ✅ Concluída | 03/11/2026 | [ver](MELHORIAS_6.md#melhoria-104--refazer-áudio-gerado-antes-da-narração-corrigida) |
| M105 | Mostrar a Página e a Frase que Estão Sendo Lidas | 🟡 Publicado, falta validar | 03/11/2026 | [ver](MELHORIAS_6.md#melhoria-105--mostrar-a-página-e-a-frase-que-estão-sendo-lidas) |
| M106 | Destaque Preciso, com Transição e por Palavra ou Frase | 🟡 Publicado, falta validar | 03/11/2026 | [ver](MELHORIAS_6.md#melhoria-106--destaque-preciso-com-transição-e-por-palavra-ou-frase) |
| M107 | Escolher e Trocar a Voz do Narrador | 🟡 Publicado, falta validar | 03/11/2026 | [ver](MELHORIAS_6.md#melhoria-107--escolher-e-trocar-a-voz-do-narrador) |
| M108 | Destaque que Não se Perde e Play a Partir da Página Aberta | 🟡 Publicado, falta validar | 03/11/2026 | [ver](MELHORIAS_6.md#melhoria-108--destaque-que-não-se-perde-e-play-a-partir-da-página-aberta) |
| M109 | Narração Mais Limpa e Recursos de Escuta | 🟡 Publicado, falta validar | 04/11/2026 | [ver](MELHORIAS_6.md#melhoria-109--narração-mais-limpa-e-recursos-de-escuta) |
| M110 | Ler e Ouvir do Seu Jeito: Velocidade, Offline, Busca, Marcações e Capítulos | 🟡 Publicado, falta validar | 04/11/2026 | [ver](MELHORIAS_6.md#melhoria-110--ler-e-ouvir-do-seu-jeito-velocidade-offline-busca-marcações-e-capítulos) |
| M111 | Fila Inteligente, Estatísticas de Escuta, Voz Piper, Links Assinados e Painel de Livros | 🟡 Publicado, falta validar | 05/11/2026 | [ver](MELHORIAS_6.md#melhoria-111--fila-inteligente-estatísticas-de-escuta-voz-piper-links-assinados-e-painel-de-livros) |
| M112 | Ouvir Sem Internet Dentro do Sistema e Leitor Pensado para o Celular | 🟡 Publicado, falta validar | 05/11/2026 | [ver](MELHORIAS_6.md#melhoria-112--ouvir-sem-internet-dentro-do-sistema-e-leitor-pensado-para-o-celular) |
| M113 | Spotify Funcionando em Produção | 🟡 Publicado, falta validar | 05/11/2026 | [ver](MELHORIAS_6.md#melhoria-113--spotify-funcionando-em-produção) |
| M114 | Foto de Artistas Mais Ouvidos e Top 5 Músicas com Animação Expansível no Spotify | ✅ Concluído | 05/11/2026 | [ver](MELHORIAS_6.md#melhoria-114--foto-de-artistas-mais-ouvidos-e-top-5-músicas-com-animação-expansível-no-spotify) |
| M115 | Minutos Reais nas Músicas Coletadas pela API do Spotify | 🟡 Publicado, falta validar | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-115--minutos-reais-nas-músicas-coletadas-pela-api-do-spotify) |
| M116 | Página de Transcrição de Áudios | 🟡 Publicado, falta validar | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-116--página-de-transcrição-de-áudios) |
| M117 | Análises Completas do Spotify: Detalhes, Recordes, Hábitos, Descobertas e Resumo do Ano | 🟡 Publicado, falta validar | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-117--análises-completas-do-spotify-detalhes-recordes-hábitos-descobertas-e-resumo-do-ano) |
| M118 | Importação do Histórico Estendido Funcionando com Arquivos Grandes | ✅ Concluído | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-118--importação-do-histórico-estendido-funcionando-com-arquivos-grandes) |
| M119 | Tela de Importação do Spotify Presa em "Processando" | ✅ Concluído | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-119--tela-de-importação-do-spotify-presa-em-processando) |
| M120 | Métricas do Spotify Seguindo as Regras do Próprio Spotify | ✅ Concluído | 06/11/2026 | [ver](MELHORIAS_6.md#melhoria-120--métricas-do-spotify-seguindo-as-regras-do-próprio-spotify) |
| M121 | Redesign do Tema Escuro e Design System Inspirado no Spotify (Fundo Suave, Cards Matte Profundo, Badges em Pílula e Bordas Sutis) | ✅ Concluído | 06/11/2026 | [ver](MELHORIAS_7.md#melhoria-121--redesign-do-tema-escuro-e-design-system-inspirado-no-spotify-fundo-suave-cards-matte-profundo-badges-em-pílula-e-bordas-sutis) |
| M122 | Redesign do Dashboard Geral (Cards Individuais Elevados com Ícones, Barra de Ações Rápidas Expandida e Painéis Modernizados) | ✅ Concluído | 07/11/2026 | [ver](MELHORIAS_7.md#melhoria-122--redesign-do-dashboard-geral-cards-individuais-elevados-com-ícones-barra-de-ações-rápidas-expandida-e-painéis-modernizados) |
| M123 | Página para Extrair Texto de Imagens | ✅ Concluído | 07/11/2026 | [ver](MELHORIAS_7.md#melhoria-123--página-para-extrair-texto-de-imagens) |
| M124 | Top Artistas do Spotify Ordenado por Minutos Ouvidos | ✅ Concluído | 07/11/2026 | [ver](MELHORIAS_7.md#melhoria-124--top-artistas-do-spotify-ordenado-por-minutos-ouvidos) |
| M125 | Tempo do Spotify Exibido em Minutos com Horas no Tooltip | ✅ Concluído | 08/11/2026 | [ver](MELHORIAS_7.md#melhoria-125--tempo-do-spotify-exibido-em-minutos-com-horas-no-tooltip) |
| M126 | Músicas de Artistas e Álbuns no Ranking com Popup da Lista Completa | ✅ Concluído | 08/11/2026 | [ver](MELHORIAS_7.md#melhoria-126--músicas-de-artistas-e-álbuns-no-ranking-com-popup-da-lista-completa) |
| M127 | Sincronização do Spotify Mais Rápida e Sem Perder Músicas Atrasadas | ✅ Concluído | 08/11/2026 | [ver](MELHORIAS_7.md#melhoria-127--sincronização-do-spotify-mais-rápida-e-sem-perder-músicas-atrasadas) |
| M128 | Streams e Minutos Contam para Todos os Artistas da Música | ✅ Concluído | 08/11/2026 | [ver](MELHORIAS_7.md#melhoria-128--streams-e-minutos-contam-para-todos-os-artistas-da-música) |
| M129 | Transcrição de Vídeos, Limite de 2 GB e Correção do Texto com IA | ✅ Concluído | 09/11/2026 | [ver](MELHORIAS_7.md#melhoria-129--transcrição-de-vídeos-limite-de-2-gb-e-correção-do-texto-com-ia) |
| M130 | Página de Teste do Player do Spotify | ✅ Concluído | 10/11/2026 | [ver](MELHORIAS_7.md#melhoria-130--página-de-teste-do-player-do-spotify) |
| M131 | Cada Usuário com as Suas Mídias, Categorias e Google Fotos | 🟡 Publicado, falta validar | 10/11/2026 | [ver](MELHORIAS_7.md#melhoria-131--cada-usuário-com-as-suas-mídias-categorias-e-google-fotos) |
| M132 | Links Curtos `vt.tiktok.com` Aceitos no Download | ✅ Concluído | 10/11/2026 | [ver](MELHORIAS_7.md#melhoria-132--links-curtos-vttiktokcom-aceitos-no-download) |
| M133 | Busca de Artistas do Spotify pelas Músicas Mais Tocadas e Registro dos Bloqueios | 🟡 Publicado, falta validar | 10/11/2026 | [ver](MELHORIAS_7.md#melhoria-133--busca-de-artistas-do-spotify-pelas-músicas-mais-tocadas-e-registro-dos-bloqueios) |
| M134 | Página de Teste do Player do YouTube | 🟡 Publicado, falta validar | 10/11/2026 | [ver](MELHORIAS_7.md#melhoria-134--página-de-teste-do-player-do-youtube) |
| M135 | Conectar o YouTube Music com os Cabeçalhos Copiados do Chrome ou do Firefox | ✅ Concluído | 11/11/2026 | [ver](MELHORIAS_7.md#melhoria-135--conectar-o-youtube-music-com-os-cabeçalhos-copiados-do-chrome-ou-do-firefox) |
| M136 | Aviso de Cookie Cortado ao Conectar o YouTube Music | ✅ Concluído | 11/11/2026 | [ver](MELHORIAS_7.md#melhoria-136--aviso-de-cookie-cortado-ao-conectar-o-youtube-music) |
| M137 | Coleta do YouTube Music Resistente a Respostas Vazias e a Cada 30 s de Verdade | ✅ Concluído | 11/11/2026 | [ver](MELHORIAS_7.md#melhoria-137--coleta-do-youtube-music-resistente-a-respostas-vazias-e-a-cada-30-s-de-verdade) |
| M138 | Tempo Ouvido Correto na Música Tocando Agora e no Fuso Horário | ✅ Concluído | 11/11/2026 | [ver](MELHORIAS_7.md#melhoria-138--tempo-ouvido-correto-na-música-tocando-agora-e-no-fuso-horário) |
| M139 | Limite da Busca de Artistas do Spotify em Janela de 24 Horas | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_7.md#melhoria-139--limite-da-busca-de-artistas-do-spotify-em-janela-de-24-horas) |
| M140 | Capas das Músicas Aparecendo (Servidas pelo Sistema) | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_7.md#melhoria-140--capas-das-músicas-aparecendo-servidas-pelo-sistema) |
| M141 | Login Não Cai Mais a Cada Deploy | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-141--login-não-cai-mais-a-cada-deploy) |
| M142 | Notificações de Atualização com Popup e Sino | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-142--notificações-de-atualização-com-popup-e-sino) |
| M143 | Site Se Atualiza Sozinho Depois do Deploy | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-143--site-se-atualiza-sozinho-depois-do-deploy) |
| M144 | Documentação do YouTube Music Reescrita | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-144--documentação-do-youtube-music-reescrita) |
| M145 | Extensão do Navegador para o YouTube Music | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-145--extensão-do-navegador-para-o-youtube-music) |
| M146 | Extensão Captura Abas do YouTube Music Já Abertas (1.1.0) | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-146--extensão-captura-abas-do-youtube-music-já-abertas-110) |
| M147 | Página Música Só com Relatórios e Tela Gerenciar | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-147--página-música-só-com-relatórios-e-tela-gerenciar) |
| M148 | Tocando Agora do YouTube Music Igual ao do Spotify | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-148--tocando-agora-do-youtube-music-igual-ao-do-spotify) |
| M149 | Minutos por Plataforma nas Listas de Música | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-149--minutos-por-plataforma-nas-listas-de-música) |
| M150 | Versões da Música Agrupadas e Critério "por Streams" no Topo | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-150--versões-da-música-agrupadas-e-critério-por-streams-no-topo) |
| M151 | Rótulos Claros no Total da Retrospectiva | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-151--rótulos-claros-no-total-da-retrospectiva) |
| M152 | Top 5 Artistas, Músicas e Álbuns do Mês na Cápsula Sonora | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-152--top-5-artistas-músicas-e-álbuns-do-mês-na-cápsula-sonora) |
| M153 | Tela de Revisão de Música Refeita | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-153--tela-de-revisão-de-música-refeita) |
| M154 | Capas e Atalhos para os Vídeos na Revisão | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-154--capas-e-atalhos-para-os-vídeos-na-revisão) |
| M155 | Duplicadas: Botão "São Músicas Diferentes" e Detecção Mais Precisa | 🟡 Publicado, falta validar | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-155--duplicadas-botão-são-músicas-diferentes-e-detecção-mais-precisa) |
| M156 | Spotify e YouTube Music Separados na Retrospectiva do Ano | 🟡 Publicado, falta validar | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-156--spotify-e-youtube-music-separados-na-retrospectiva-do-ano) |
| M157 | Capas nas Versões da Música | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-157--capas-nas-versões-da-música) |
| M158 | Relatório da Importação do Takeout em Popup e Várias Importações em Fila | 🟡 Publicado, falta validar | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-158--relatório-da-importação-do-takeout-em-popup-e-várias-importações-em-fila) |
| M159 | IA Não Troca Mais as Músicas Entre Vídeos | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-159--ia-não-troca-mais-as-músicas-entre-vídeos) |
| M160 | Takeout Ignora o Histórico de Pesquisa | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_8.md#melhoria-160--takeout-ignora-o-histórico-de-pesquisa) |
| M161 | Importação do Takeout Não Quebra com Lives Muito Longas | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-161--importação-do-takeout-não-quebra-com-lives-muito-longas) |
| M162 | Capa nos Vídeos Vindos do Takeout | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-162--capa-nos-vídeos-vindos-do-takeout) |
| M163 | Capa e Links nas Músicas Sugeridas da Revisão | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-163--capa-e-links-nas-músicas-sugeridas-da-revisão) |
| M164 | Horário Certo nas Reproduções da Extensão e Fim das Duplicadas | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-164--horário-certo-nas-reproduções-da-extensão-e-fim-das-duplicadas) |
| M165 | "São Versões de Outra Música" nas Possíveis Duplicadas | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-165--são-versões-de-outra-música-nas-possíveis-duplicadas) |
| M166 | Cada Vídeo do YouTube Music Aparece Como Versão e Duplicadas Viram "Principal + Versão" | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-166--cada-vídeo-do-youtube-music-aparece-como-versão-e-duplicadas-viram-principal--versão) |
| M167 | Vistoria de Segurança: Papéis, Token na URL, Saída de Verdade e Cabeçalhos | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-167--vistoria-de-segurança-papéis-token-na-url-saída-de-verdade-e-cabeçalhos) |
| M168 | Linha do Tempo: Todos os Meses Lado a Lado | ✅ Concluído | 12/11/2026 | [ver](MELHORIAS_9.md#melhoria-168--linha-do-tempo-todos-os-meses-lado-a-lado) |
| M169 | Mapa de Horários Removido dos Hábitos | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-169--mapa-de-horários-removido-dos-hábitos) |
| M170 | Novas Descobertas Mais Compacta | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-170--novas-descobertas-mais-compacta) |
| M171 | Barras de Rolagem no Tema do Sistema | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-171--barras-de-rolagem-no-tema-do-sistema) |
| M172 | Fonte Ativa do YouTube Music (Extensão ou Cookies) e Extensão 1.3.0 Mais Precisa | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-172--fonte-ativa-do-youtube-music-extensão-ou-cookies-e-extensão-130-mais-precisa) |
| M173 | Popup da Música com Tocar no Spotify e no YouTube Music | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-173--popup-da-música-com-tocar-no-spotify-e-no-youtube-music) |
| M174 | Correção do Limite de Envios da Extensão (Pausado Falso e Troca de Música Lenta) | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-174--correção-do-limite-de-envios-da-extensão-pausado-falso-e-troca-de-música-lenta) |
| M175 | Imagem da Cápsula Sonora com Fontes, Modelos, Temas e Formatos | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-175--imagem-da-cápsula-sonora-com-fontes-modelos-temas-e-formatos) |
| M176 | Importação do "Minha atividade" do YouTube Sem Curtidas Contadas Como Reprodução | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-176--importação-do-minha-atividade-do-youtube-sem-curtidas-contadas-como-reprodução) |
| M177 | Minutos Estimados do YouTube Mais Realistas | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-177--minutos-estimados-do-youtube-mais-realistas) |
| M178 | Pool de IA Gratuita na Identificação de Músicas | ✅ Concluído | 13/11/2026 | [ver](MELHORIAS_9.md#melhoria-178--pool-de-ia-gratuita-na-identificação-de-músicas) |
| M179 | Extensão Visual Spotify no YouTube Music em Gerenciar | ✅ Concluído | 15/11/2026 | [ver](MELHORIAS_9.md#melhoria-179--extensão-visual-spotify-no-youtube-music-em-gerenciar) |
| M180 | Tutorial de Dados Retroativos do Spotify no Gerenciar | ✅ Concluído | 15/11/2026 | [ver](MELHORIAS_9.md#melhoria-180--tutorial-de-dados-retroativos-do-spotify-no-gerenciar) |
| M181 | Endurecimento de Segurança Multi-usuário | ✅ Concluído | 15/11/2026 | [ver](MELHORIAS_10.md#melhoria-181--endurecimento-de-segurança-multi-usuário) |
| M182 | Tutorial Spotify Recolhido e Só Histórico Ampliado | ✅ Concluído | 15/11/2026 | [ver](MELHORIAS_10.md#melhoria-182--tutorial-spotify-recolhido-e-só-histórico-ampliado) |
| M183 | Histórico das 15 Faixas Anteriores no Tocando Agora | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-183--histórico-das-15-faixas-anteriores-no-tocando-agora) |
| M184 | Catálogo de Artistas e Músicas Compartilhado Entre Usuários | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-184--catálogo-de-artistas-e-músicas-compartilhado-entre-usuários) |
| M185 | Página de Música Mais Rápida com Cache e Lazy Load | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-185--página-de-música-mais-rápida-com-cache-e-lazy-load) |
| M186 | Transferir e Vincular Playlists entre Spotify e YouTube Music | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-186--transferir-e-vincular-playlists-entre-spotify-e-youtube-music) |
| M187 | OAuth Web Dedicado para Playlists do YouTube | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-187--oauth-web-dedicado-para-playlists-do-youtube) |
| M188 | Reconexão do Spotify com Escopos de Playlist | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-188--reconexão-do-spotify-com-escopos-de-playlist) |
| M189 | Playlists do Spotify na API `items` (Migração 2026) | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-189--playlists-do-spotify-na-api-items-migração-2026) |
| M190 | Decisões de Vínculo e Atalhos de Seleção na Transferência | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-190--decisões-de-vínculo-e-atalhos-de-seleção-na-transferência) |
| M191 | Correções da Transferência de Playlists (Prévia, Pareamento e Progresso) | ✅ Concluído | 16/11/2026 | [ver](MELHORIAS_10.md#melhoria-191--correções-da-transferência-de-playlists-prévia-pareamento-e-progresso) |
| M192 | Página `/musica` em Abas com Novos Blocos de Análise | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-192--página-musica-em-abas-com-novos-blocos-de-análise) |
| M193 | Redesenho Visual das Abas de `/musica` (Capas, Gráficos e Tabela de Ranking) | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-193--redesenho-visual-das-abas-de-musica-capas-gráficos-e-tabela-de-ranking) |
| M194 | Carregamento Rápido de `/musica` (Cache sem Apagar, Índices e Cache no Navegador) | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-194--carregamento-rápido-de-musica-cache-sem-apagar-índices-e-cache-no-navegador) |
| M195 | Permissões por Funcionalidade e Tela de Gerenciar Usuários | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-195--permissões-por-funcionalidade-e-tela-de-gerenciar-usuários) |
| M196 | Dashboard Separado para Administrador e Usuário | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-196--dashboard-separado-para-administrador-e-usuário) |
| M197 | Google Fotos Só com Permissão `google_fotos` | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-197--google-fotos-só-com-permissão-google_fotos) |
| M198 | Perfil e Troca de Senha | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-198--perfil-e-troca-de-senha) |
| M199 | Rotas Explícitas de Login e Refresh | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-199--rotas-explícitas-de-login-e-refresh) |
| M200 | Docs Alinhadas e UI de Usuários | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_10.md#melhoria-200--docs-alinhadas-e-ui-de-usuários) |
| M201 | Ajuda Contextual nos Cards de `/musica` | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_11.md#melhoria-201--ajuda-contextual-nos-cards-de-musica) |
| M202 | Tooltip no Hover do Card (sem ícone ?) | ✅ Concluído | 17/11/2026 | [ver](MELHORIAS_11.md#melhoria-202--tooltip-no-hover-do-card-sem-ícone-) |
| M203 | Extensão do YouTube Music: Tempo Real, Pausa Certa e Identificação Imediata | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-203--extensão-do-youtube-music-tempo-real-pausa-certa-e-identificação-imediata) |
| M204 | YouTube Music Instantâneo no Painel | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-204--youtube-music-instantâneo-no-painel) |
| M205 | Visão Geral com Ranking de Hoje, Filtro Ontem e Top 50 na Cápsula | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-205--visão-geral-com-ranking-de-hoje-filtro-ontem-e-top-50-na-cápsula) |
| M206 | Revisão em Massa: Filtros, Lista Compacta, Lote e Atalhos | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-206--revisão-em-massa-filtros-lista-compacta-lote-e-atalhos) |
| M207 | Seletor de Período em Menu e Modal | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-207--seletor-de-período-em-menu-e-modal) |
| M208 | Música: Este Mês, Tocando Agora em Todas as Abas e Transições | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-208--música-este-mês-tocando-agora-em-todas-as-abas-e-transições) |
| M209 | Música: Imagem da Cápsula Personalizável e Seletor de Mês | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-209--música-imagem-da-cápsula-personalizável-e-seletor-de-mês) |
| M210 | Música: Novos Modelos de Imagem da Cápsula | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-210--música-novos-modelos-de-imagem-da-cápsula) |
| M211 | Música: Correções de Layout no Celular | ✅ Concluído | 23/11/2026 | [ver](MELHORIAS_11.md#melhoria-211--música-correções-de-layout-no-celular) |
| M212 | Usuários: Modal de Atividade por Usuário | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-212--usuários-modal-de-atividade-por-usuário) |
| M213 | Spotify: Importação Sem Fila de Vínculos Travada | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-213--spotify-importação-sem-fila-de-vínculos-travada) |
| M214 | Música: Capas e Fotos que Faltavam Após Importação | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-214--música-capas-e-fotos-que-faltavam-após-importação) |
| M215 | Música: Aviso de Bloqueio do Spotify no "Tocando Agora" | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-215--música-aviso-de-bloqueio-do-spotify-no-tocando-agora) |
| M216 | Música: Relatórios Mais Rápidos (Índices, Cache e Banco) | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-216--música-relatórios-mais-rápidos-índices-cache-e-banco) |
| M217 | YouTube Music: Vídeos Vinculados pelo Histórico e IA Sem Viés de Categoria | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-217--youtube-music-vídeos-vinculados-pelo-histórico-e-ia-sem-viés-de-categoria) |
| M218 | Editor de Imagem: Criar do Zero, Mais Formas, Cores e Texto | ✅ Concluído | 24/11/2026 | [ver](MELHORIAS_11.md#melhoria-218--editor-de-imagem-criar-do-zero-mais-formas-cores-e-texto) |
| M219 | Editor de Imagem: Selecionar de Novo, Copiar/Colar Itens e Novo Layout | ✅ Concluído | 25/11/2026 | [ver](MELHORIAS_11.md#melhoria-219--editor-de-imagem-selecionar-de-novo-copiarcolar-itens-e-novo-layout) |
| M220 | Inglês & Pronúncia: Tradução com Pronúncia em Português | ✅ Concluído | 25/11/2026 | [ver](MELHORIAS_11.md#melhoria-220--inglês--pronúncia-tradução-com-pronúncia-em-português) |
| M221 | Inglês & Pronúncia: Letra da Música Tocando no Spotify com Pronúncia | ✅ Concluído | 25/11/2026 | [ver](MELHORIAS_12.md#melhoria-221--inglês--pronúncia-letra-da-música-tocando-no-spotify-com-pronúncia) |
| M222 | Tocando Agora: Troca de Música Detectada em Segundos | ✅ Concluído | 25/11/2026 | [ver](MELHORIAS_12.md#melhoria-222--tocando-agora-troca-de-música-detectada-em-segundos) |
| M223 | Pronúncia Simples, do Jeito que a Gente Lê | ✅ Concluído | 25/11/2026 | [ver](MELHORIAS_12.md#melhoria-223--pronúncia-simples-do-jeito-que-a-gente-lê) |
| M224 | Spotify: Menos Consultas por Dia para Evitar Bloqueio | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-224--spotify-menos-consultas-por-dia-para-evitar-bloqueio) |
| M225 | Letra e Pronúncia também com o YouTube Music | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-225--letra-e-pronúncia-também-com-o-youtube-music) |
| M226 | Documentação Revisada e Novos Documentos de Fluxo | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-226--documentação-revisada-e-novos-documentos-de-fluxo) |
| M227 | Letra Sem Atraso para Trocar de Linha | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-227--letra-sem-atraso-para-trocar-de-linha) |
| M228 | Erro 500 no Tocando Agora da Pronúncia | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-228--erro-500-no-tocando-agora-da-pronúncia) |
| M229 | Unity Duplicada no Catálogo de Músicas | ✅ Concluído | 26/11/2026 | [ver](MELHORIAS_12.md#melhoria-229--unity-duplicada-no-catálogo-de-músicas) |
| M230 | Upload Manual em Partes, Vídeos Grandes e Fila com Filtros | ✅ Concluído | 28/11/2026 | [ver](MELHORIAS_12.md#melhoria-230--upload-manual-em-partes-vídeos-grandes-e-fila-com-filtros) |
| M231 | Facebook e Instagram nos Downloads, Conversa Colada e Baixar em .zip | ✅ Concluído | 28/11/2026 | [ver](MELHORIAS_12.md#melhoria-231--facebook-e-instagram-nos-downloads-conversa-colada-e-baixar-em-zip) |
| M232 | Data Certa no Upload, Data e Horário na Fila e WEBM no Google Fotos | ✅ Concluído | 28/11/2026 | [ver](MELHORIAS_12.md#melhoria-232--data-certa-no-upload-data-e-horário-na-fila-e-webm-no-google-fotos) |
| M233 | Vídeos Baixados Sempre Compatíveis com WhatsApp (H.264 + AAC) | ✅ Concluído | 28/11/2026 | [ver](MELHORIAS_12.md#melhoria-233--vídeos-baixados-sempre-compatíveis-com-whatsapp-h264--aac) |
| M234 | Editor de Vídeo (Cortar, Picotar, Ajustes de Cor, Horário e Google Fotos) | ✅ Concluído | 29/11/2026 | [ver](MELHORIAS_12.md#melhoria-234--editor-de-vídeo-cortar-picotar-ajustes-de-cor-horário-e-google-fotos) |
| M235 | Retrospectiva do Ano em Aba Própria, no Estilo Stories | ✅ Concluído | 02/12/2026 | [ver](MELHORIAS_12.md#melhoria-235--retrospectiva-do-ano-em-aba-própria-no-estilo-stories) |
| M236 | Azure DevOps: Árvore de Work Items com Filtros e Exportação | ✅ Concluído | 02/12/2026 | [ver](MELHORIAS_12.md#melhoria-236--azure-devops-árvore-de-work-items-com-filtros-e-exportação) |
| M237 | Azure DevOps: Copiar Tudo, Copiar Cada Item com os Filhos e Markdown Organizado | ✅ Concluído | 02/12/2026 | [ver](MELHORIAS_12.md#melhoria-237--azure-devops-copiar-tudo-copiar-cada-item-com-os-filhos-e-markdown-organizado) |
| M238 | Azure DevOps: Filtros de Tipo, Responsável, Sprint e Tag com Seleção Múltipla | ✅ Concluído | 02/12/2026 | [ver](MELHORIAS_12.md#melhoria-238--azure-devops-filtros-de-tipo-responsável-sprint-e-tag-com-seleção-múltipla) |
| M239 | Editor de Vídeo: Aba Efeitos, Tom da Imagem, Fundo Desfocado, Som Melhorado, Carimbo de Data e Dividir em Partes | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_12.md#melhoria-239--editor-de-vídeo-aba-efeitos-tom-da-imagem-fundo-desfocado-som-melhorado-carimbo-de-data-e-dividir-em-partes) |
| M240 | Editor de Vídeo: Cores da Exportação Iguais às da Edição (HDR e Contraste) | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_12.md#melhoria-240--editor-de-vídeo-cores-da-exportação-iguais-às-da-edição-hdr-e-contraste) |
| M241 | Editor de Vídeo: Aba Estilos com Intensidade, Novos Estilos, Negativo, Moldura, Texto e Equalizador | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_13.md#melhoria-241--editor-de-vídeo-aba-estilos-com-intensidade-novos-estilos-negativo-moldura-texto-e-equalizador) |
| M242 | Downloads do YouTube: Runtime JavaScript (Deno) para o yt-dlp | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_13.md#melhoria-242--downloads-do-youtube-runtime-javascript-deno-para-o-yt-dlp) |
| M243 | Editor de Imagem: Aba Ajustes com Filtros, Estilos Prontos, Efeitos e Moldura | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_13.md#melhoria-243--editor-de-imagem-aba-ajustes-com-filtros-estilos-prontos-efeitos-e-moldura) |
| M244 | Editor de Imagem: Ajustes Salvos e Edição de Várias Fotos com Exportação em ZIP ou para Categoria | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_13.md#melhoria-244--editor-de-imagem-ajustes-salvos-e-edição-de-várias-fotos-com-exportação-em-zip-ou-para-categoria) |
| M245 | Azure DevOps: Marcar Itens e Copiar ou Exportar Só os Marcados | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_13.md#melhoria-245--azure-devops-marcar-itens-e-copiar-ou-exportar-só-os-marcados) |
| M246 | Azure DevOps: Copiar Item com Filhos Respeita os Filtros | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_13.md#melhoria-246--azure-devops-copiar-item-com-filhos-respeita-os-filtros) |
| M247 | Livros em Áudio: Guia de Como Escrever um PDF para Ouvir | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-247--livros-em-áudio-guia-de-como-escrever-um-pdf-para-ouvir) |
| M248 | Letra da Música na Barra de Tarefas do Linux | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-248--letra-da-música-na-barra-de-tarefas-do-linux) |
| M249 | Deploy de Produção Mais Rápido e Sem Segredos na Imagem | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-249--deploy-de-produção-mais-rápido-e-sem-segredos-na-imagem) |
| M250 | Letra na Barra: Token Conferido, Posição à Esquerda e Applet Novo | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-250--letra-na-barra-token-conferido-posição-à-esquerda-e-applet-novo) |
| M251 | Letra na Barra: Visual "Karaokê + Próxima Linha" | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-251--letra-na-barra-visual-karaokê--próxima-linha) |
| M252 | Letra na Barra: Menu de Player e Ajustes de Volta, com Mais Filtros | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-252--letra-na-barra-menu-de-player-e-ajustes-de-volta-com-mais-filtros) |
| M253 | Letra na Barra: Ctrl + Clique, Avançar a Música e Fila de Reprodução | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-253--letra-na-barra-ctrl--clique-avançar-a-música-e-fila-de-reprodução) |
| M254 | Letra na Barra: Controle de Volume | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-254--letra-na-barra-controle-de-volume) |
| M255 | Letra na Barra: Escolher na Fila sem Ouvir as Músicas do Meio | ✅ Concluído | 08/12/2026 | [ver](MELHORIAS_13.md#melhoria-255--letra-na-barra-escolher-na-fila-sem-ouvir-as-músicas-do-meio) |
| M287 | Editor de Mídias: Exportar Vídeos Aguenta Queda de Conexão | ✅ Concluído | 30/12/2026 | [ver](MELHORIAS_15.md#melhoria-287--editor-de-mídias-exportar-vídeos-aguenta-queda-de-conexão) |
| M286 | Compressor e Conversor de Vídeos (nova tela e nova permissão) | ✅ Concluído | 29/12/2026 | [ver](MELHORIAS_15.md#melhoria-286--compressor-e-conversor-de-vídeos-nova-tela-e-nova-permissão) |
| M285 | Downloads: Vídeos Longos (2h30) em Segundo Plano | ✅ Concluído | 29/12/2026 | [ver](MELHORIAS_15.md#melhoria-285--downloads-vídeos-longos-2h30-em-segundo-plano) |
| M284 | Editor de Mídias: Exportar Vídeos no Download e Exportar Só Uma Mídia | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_15.md#melhoria-284--editor-de-mídias-exportar-vídeos-no-download-e-exportar-só-uma-mídia) |
| M283 | Lyrix: YouTube no Chromium Continuava Sem Letra | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_15.md#melhoria-283--lyrix-youtube-no-chromium-continuava-sem-letra) |
| M282 | Lyrix: Letra para Músicas do YouTube e Velocidade em Versões Slowed e Sped Up | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_15.md#melhoria-282--lyrix-letra-para-músicas-do-youtube-e-velocidade-em-versões-slowed-e-sped-up) |
| M281 | Histórico de YouTube de 19 a 21/12 Registrado na Conta Principal | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_15.md#melhoria-281--histórico-de-youtube-de-19-a-2112-registrado-na-conta-principal) |
| M280 | Extensão TrackX Registra Músicas do YouTube Normal | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_14.md#melhoria-280--extensão-trackx-registra-músicas-do-youtube-normal) |
| M279 | Azure DevOps: Recentes Quebrando com Título Longo | ✅ Concluído | 21/12/2026 | [ver](MELHORIAS_14.md#melhoria-279--azure-devops-recentes-quebrando-com-título-longo) |
| M278 | Novos Nomes dos Sistemas Externos | ✅ Concluído | 17/12/2026 | [ver](MELHORIAS_14.md#melhoria-278--novos-nomes-dos-sistemas-externos) |
| M277 | Ícones do Ecossistema e Nova Página de Serviços Externos | ✅ Concluído | 17/12/2026 | [ver](MELHORIAS_14.md#melhoria-277--ícones-do-ecossistema-e-nova-página-de-serviços-externos) |
| M276 | Editor de Mídias com Projetos Salvos no Servidor | ✅ Concluído | 16/12/2026 | [ver](MELHORIAS_14.md#melhoria-276--editor-de-mídias-com-projetos-salvos-no-servidor) |
| M275 | Lyrix: Ajuste de Sincronia até 60 s | ✅ Concluído | 14/12/2026 | [ver](MELHORIAS_14.md#melhoria-275--lyrix-ajuste-de-sincronia-até-60-s) |
| M274 | Pincel de Limpar Manchas Misturava Objetos na Parede | ✅ Concluído | 14/12/2026 | [ver](MELHORIAS_14.md#melhoria-274--pincel-de-limpar-manchas-misturava-objetos-na-parede) |
| M273 | Editor de Mídias: Foto Vertical Gigante na Grade | ✅ Concluído | 14/12/2026 | [ver](MELHORIAS_14.md#melhoria-273--editor-de-mídias-foto-vertical-gigante-na-grade) |
| M272 | Editor de Fotos: Botão Melhorar e Pincel de Limpar Manchas | ✅ Concluído | 14/12/2026 | [ver](MELHORIAS_14.md#melhoria-272--editor-de-fotos-botão-melhorar-e-pincel-de-limpar-manchas) |
| M271 | Distribuir Horários: Miniaturas e Ordem Manual das Mídias | ✅ Concluído | 13/12/2026 | [ver](MELHORIAS_14.md#melhoria-271--distribuir-horários-miniaturas-e-ordem-manual-das-mídias) |
| M270 | Google Fotos: Aviso de Conexão Caída e Reenvio em Lote das Falhas | ✅ Concluído | 11/12/2026 | [ver](MELHORIAS_14.md#melhoria-270--google-fotos-aviso-de-conexão-caída-e-reenvio-em-lote-das-falhas) |
| M269 | Transcrição: Arquivos de Até 4 GB e Mídia Grande Apagada Depois de Transcrever | ✅ Concluído | 11/12/2026 | [ver](MELHORIAS_14.md#melhoria-269--transcrição-arquivos-de-até-4-gb-e-mídia-grande-apagada-depois-de-transcrever) |
| M268 | Letra na Barra Agora se Chama Lyrix (v1.7.2) | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-268--letra-na-barra-agora-se-chama-lyrix-v172) |
| M267 | Letra na Barra: Mostrar o Texto Quando a Letra Não Tem Tempo (v1.7.1) | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-267--letra-na-barra-mostrar-o-texto-quando-a-letra-não-tem-tempo-v171) |
| M266 | Letras: Preferir a Versão com Tempo e Refazer as Salvas Só com Texto | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-266--letras-preferir-a-versão-com-tempo-e-refazer-as-salvas-só-com-texto) |
| M265 | Menu Lateral: Dashboard e Serviços Externos como Ícones no Topo | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-265--menu-lateral-dashboard-e-serviços-externos-como-ícones-no-topo) |
| M264 | Central de Mídias Única: Mídias, Enviar Arquivos e Prints | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-264--central-de-mídias-única-mídias-enviar-arquivos-e-prints) |
| M263 | Editor de Mídias: Editores de Imagem e Vídeo como Links Internos | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-263--editor-de-mídias-editores-de-imagem-e-vídeo-como-links-internos) |
| M262 | Editor de Mídias: fotos e vídeos na mesma tela | ✅ Concluído | 10/12/2026 | [ver](MELHORIAS_14.md#melhoria-262--editor-de-mídias-fotos-e-vídeos-na-mesma-tela) |
| M261 | Página Serviços Externos com Downloads e Guia de Instalação | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_14.md#melhoria-261--página-serviços-externos-com-downloads-e-guia-de-instalação) |
| M260 | Letra na Barra: Tradução Embaixo da Letra com Tamanho e Cor | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_13.md#melhoria-260--letra-na-barra-tradução-embaixo-da-letra-com-tamanho-e-cor) |
| M259 | Letra na Barra: Menu Alinhado à Esquerda do Applet | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_13.md#melhoria-259--letra-na-barra-menu-alinhado-à-esquerda-do-applet) |
| M258 | Letra na Barra: Fila Rolada Não Pode Clicar nas Músicas Escondidas | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_13.md#melhoria-258--letra-na-barra-fila-rolada-não-pode-clicar-nas-músicas-escondidas) |
| M257 | Letra na Barra: Peças do Lado Direito Fixas na Borda | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_13.md#melhoria-257--letra-na-barra-peças-do-lado-direito-fixas-na-borda) |
| M256 | Letra na Barra: Fila Sem Trocar Sozinha, Botão de Pausa, Posição das Peças e Mais Opções | ✅ Concluído | 09/12/2026 | [ver](MELHORIAS_13.md#melhoria-256--letra-na-barra-fila-sem-trocar-sozinha-botão-de-pausa-posição-das-peças-e-mais-opções) |
