# Backend (`src/`)

API Symfony do CirqueiraX. Controllers ficam leves, regras de negócio vivem em services, e integrações externas ficam em `src/Infra/`.

## Tecnologias

| Tecnologia | Papel |
| :--- | :--- |
| **PHP 8.4** | Runtime |
| **Symfony 7.3** | Framework HTTP, DI e Console |
| **Doctrine ORM 3 / DBAL 3** | Persistência e migrations |
| **Symfony Messenger e Scheduler** | Filas e rotinas agendadas |
| **Lexik JWT** | Access tokens RS256 |
| **Gesdinet Refresh Token** | Refresh tokens no banco |
| **Nelmio CORS** | CORS |
| **Symfony Rate Limiter** | Limites de requisição |
| **Monolog e Sentry** | Logs e erros |
| **Guzzle** | Clientes HTTP |
| **Pentatrion Vite Bundle** | Integração com o Vite |
| **PHPStan 2** | Análise estática |
| **yt-dlp e ffmpeg** | Download e tratamento de mídia |

## Estrutura

```text
src/
├── Command/        Comandos de console
├── Controller/     Audio, Auth, Categoria, Common, Dashboard, GoogleFotos,
│                   Ingestao, LivroAudio, MediaItem, OrigemRegra, Sistema, Spotify,
│                   Sync, Usuario e Video
├── DataObject/     DTOs de entrada (incl. Usuario: perfil, senha, cadastro)
├── Entity/         Entidades Doctrine (Usuario com permissoes JSON, ContaSpotify, …)
├── Enum/           Enums de domínio (FuncionalidadeSistema, StatusMediaItem, …)
├── EventListener/  Incl. VerificarPermissaoPorRota e VerificarPermissaoFuncionalidade
├── Exception/      Exceções por domínio (Usuario, LivroAudio, Spotify, Storage, Video...)
├── Infra/          Audio (Edge TTS, Piper e roteador), GoogleFotos, GoogleOAuth,
│                   Imagem, Spotify, Storage, Syncthing e YtDlp
├── Interface/      Contratos
├── Message/        Mensagens do Messenger
├── MessageHandler/ Handlers
├── Repository/     Consultas
├── Security/       TokenAgenteAuthenticator, Attribute/RequerPermissao
├── Serializer/     Contratos JSON de saída (UsuarioSerializer, …)
├── Service/        Audio, Categoria, Dashboard, Distribuicao, GoogleFotos,
│                   Ingestao, LivroAudio, MediaItem, OrigemRegra, Seguranca, Spotify, Usuario e Video
├── Support/        Utilitários, como MetadataKeys
├── Schedule.php    Rotinas do Scheduler
└── Kernel.php
```

## `DefaultController`

Controllers de API estendem `App\Controller\Common\DefaultController`.

| Método | HTTP | JSON |
| :--- | :--- | :--- |
| `$this->success($data)` | 200 | `{ success: true, data }` |
| `$this->created($data)` | 201 | `{ success: true, data }` |
| `$this->noContent()` | 204 | vazio |
| `$this->unprocessable(...)` | 422 | Erro de validação |
| `$this->error('codigo', $status, $details?)` | 4xx | `{ success: false, error, details? }` |
| `$this->paginated($itens, $total, $pagina, $porPagina)` | 200 | `{ success, data, total, pagina, porPagina }` |

## API

Prefixo: `/api/v1`. Salvo indicação, as rotas exigem JWT.

### Sistema e autenticação

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Público; banco e disco |
| `POST` | `/auth/login` | Público; login (`api_auth_login` em `routes.yaml`) |
| `POST` | `/token/refresh` | Público; renova o token (`api_token_refresh`) |
| `GET` | `/auth/me` | Usuário atual (`administrador`, `permissoes`) |
| `PUT`/`PATCH` | `/auth/me` | Atualiza nome/e-mail |
| `PUT`/`PATCH` | `/auth/me/senha` | Troca a própria senha |
| `GET` | `/usuarios` | Lista usuários (`ROLE_ADMIN`) |
| `POST` | `/usuarios` | Cria usuário (`ROLE_ADMIN`) |
| `GET`/`PUT` | `/usuarios/{id}` | Detalhe/atualiza (`ROLE_ADMIN`) |
| `GET` | `/usuarios/funcionalidades` | Catálogo de funcionalidades (`ROLE_ADMIN`) |
| `GET` | `/usuarios/{id}/resumo` | Atividade do usuário (modal de atividade, `ROLE_ADMIN`) |

Permissões de módulo: `ResolverPermissaoPorRotaService` + listeners; ações pontuais com `#[RequerPermissao]`. Ver [PERMISSOES.md](../funcionalidades/PERMISSOES.md) e [AUTH.md](AUTH.md).

### Mídias

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/media-itens` | Lista com filtros |
| `GET` | `/media-itens/contagens` | Contadores por aba |
| `POST` | `/media-itens/upload` | Upload manual num POST só (antigo; a tela usa o envio em partes) |
| `POST` | `/media-itens/upload/envios` | Inicia envio em partes (`nome`, `tamanhoBytes`, `tipoMime`, `categoriaId`, `modificadoEmMs`, `dataCaptura`) |
| `POST` | `/media-itens/zip` | Prepara o download em .zip de vários itens (`uuids`, até 500) |
| `GET` | `/media-itens/zip/{id}` | Baixa o .zip montado em fluxo (aceita `?token=`) |
| `GET` | `/downloads/cookies` | Situação dos cookies de cada rede (admin) |
| `PUT` | `/downloads/cookies/{rede}` | Salva cookies (`conteudo`: cookies.txt ou JSON) (admin) |
| `DELETE` | `/downloads/cookies/{rede}` | Apaga os cookies da rede (admin) |
| `PUT` | `/media-itens/upload/envios/{id}/partes/{indice}` | Pedaço de 16 MB do arquivo (corpo binário) |
| `POST` | `/media-itens/upload/envios/{id}/concluir` | Fecha o envio e manda processar na fila (202) |
| `GET` / `DELETE` | `/media-itens/upload/envios/{id}` | Situação do envio / cancelar |
| `POST` | `/media-itens/edicoes` | Salva edição do editor |
| `POST` | `/media-itens/retentar` | Retenta todos os erros |
| `POST` | `/media-itens/lote/categorizar` | Categoriza em lote |
| `POST` | `/media-itens/lote/remover-categoria` | Remove categoria em lote |
| `POST` | `/media-itens/lote/rebaixar` | Rebaixa em lote |
| `POST` | `/media-itens/lote/apagar` | Apaga em lote |
| `POST` | `/media-itens/lote/distribuir-horarios` | Distribui datas |
| `GET`, `PATCH` | `/media-itens/{uuid}` | Detalhe e edição |
| `PATCH` | `/media-itens/{uuid}/categoria` | Categoriza |
| `POST` | `/media-itens/{uuid}/retentar` | Retenta |
| `POST` | `/media-itens/{uuid}/rebaixar` | Rebaixa |
| `POST` | `/media-itens/{uuid}/forcar-google-fotos` | Força o envio (`#[RequerPermissao(GoogleFotos)]`) |
| `GET` | `/media-itens/{uuid}/stream` | Reprodução |
| `GET` | `/media-itens/{uuid}/thumbnail` | Miniatura |
| `GET` | `/media-itens/{uuid}/download` | Download |

### Downloads, áudio e ingestão

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/downloads` | Baixa um vídeo de forma síncrona (`url`, `categoriaId?`) |
| `GET`, `POST` | `/audios` | Lista ou pede um áudio |
| `POST` | `/audios/{uuid}/rebaixar` | Baixa de novo |
| `DELETE` | `/audios/{uuid}` | Apaga |
| `GET` | `/audios/{uuid}/arquivo` | Baixa o MP3 |
| `GET` | `/audios/{uuid}/stream` | Reproduz |
| `POST` | `/ingestao/print` | Recebe um print; exige `ROLE_AGENTE` |

### Livros em áudio

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/livros-audio` | Lista os livros do usuário |
| `POST` | `/livros-audio` | Upload de PDF de livro |
| `GET` | `/livros-audio/{uuid}` | Detalhes do livro |
| `PUT` | `/livros-audio/{uuid}/posicao` | Salva o marcador de leitura (página/bloco/segundos) |
| `DELETE` | `/livros-audio/{uuid}` | Apaga o livro e arquivos |
| `PUT` | `/livros-audio/{uuid}/narracao` | Salva notas e pronúncia e refaz a narração |
| `GET` | `/livros-audio/{uuid}/marcacoes` | Lista marcadores, destaques e notas |
| `POST` | `/livros-audio/{uuid}/marcacoes` | Cria marcador, destaque ou nota |
| `PATCH` | `/livros-audio/{uuid}/marcacoes/{marcacao}` | Altera a nota |
| `DELETE` | `/livros-audio/{uuid}/marcacoes/{marcacao}` | Apaga a marcação |
| `GET` | `/livros-audio/{uuid}/pdf` | Serve o arquivo PDF original |
| `GET` | `/livros-audio/{uuid}/blocos` | Lista os blocos e capítulos de áudio gerados |
| `GET` | `/livros-audio/{uuid}/blocos/{numeroBloco}/stream` | Reproduz o bloco de áudio (suporta Range; `?voz=` para outra voz) |
| `GET` | `/livros-audio/{uuid}/blocos/{numeroBloco}/trechos` | Frases do bloco com tempos e palavras (`?voz=`) |
| `GET` | `/livros-audio/{uuid}/vozes` | Vozes do livro e status |
| `POST` | `/livros-audio/{uuid}/vozes` | Gera o livro em outra voz |
| `DELETE` | `/livros-audio/{uuid}/vozes/{voz}` | Apaga uma voz adicional |
| `GET` | `/livros-audio/vozes/{voz}/amostra` | Amostra curta da voz |
| `GET` | `/livros-audio/{uuid}/links` | Links assinados das partes prontas |
| `GET` | `/livros-audio/{uuid}/pdf/link` | Link assinado do PDF |
| `GET` | `/livros-audio/vozes/amostras` | Links assinados das amostras |
| `GET` | `/livros-audio-arquivos/...` | Áudio, PDF e amostras por link assinado (público, valida `UriSigner`) |
| `GET` | `/livros-audio/fila` | Fila de geração com previsão |
| `POST` | `/livros-audio/{uuid}/fila/pausar\|retomar\|priorizar` | Controla a fila do livro |
| `POST` | `/livros-audio/{uuid}/escuta` | Soma segundos ouvidos |
| `GET` | `/livros-audio/estatisticas` | Tempo ouvido, meta e "continuar ouvindo" |
| `PUT` | `/livros-audio/meta` | Altera a meta diária |
| `GET` | `/livros-audio/disco` | Espaço livre e nível do alerta |

### Transcrições

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/transcricoes` | Lista paginada (`busca`, `filtro`, `pagina`, `limite`) |
| `GET` | `/transcricoes/resumo` | Números da conta e previsão da fila |
| `POST` | `/transcricoes` | Envia um áudio (multipart `arquivo`, `idioma`) |
| `GET` | `/transcricoes/{uuid}` | Detalhe com texto e trechos |
| `PATCH` | `/transcricoes/{uuid}` | Renomeia e favorita |
| `POST` | `/transcricoes/{uuid}/reprocessar` | Transcreve de novo (`idioma` opcional) |
| `DELETE` | `/transcricoes/{uuid}` | Apaga a transcrição e o áudio |
| `GET` | `/transcricoes/{uuid}/audio` | Áudio original (aceita `?token=`) |

### Música: análises e correções

As análises saíram de `/spotify` para `/api/v1/musica` (tópico 200) e aceitam `fonte` = `todas`, `spotify` ou `youtube_music`. Resultados ficam em cache por usuário (`CacheAnaliseSpotifyService`), invalidado a cada projeção de reproduções, importação e correção. Lista completa em [MUSICA.md](../funcionalidades/MUSICA.md).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/musica/resumo`, `/musica/ranking`, `/musica/capsula` | Resumo, ranking e Cápsula |
| `GET` | `/musica/habitos`, `/recordes`, `/evolucao`, `/descobertas`, `/retrospectiva/{ano}`, `/retrospectiva/{ano}/historia` | Análises |
| `GET` | `/musica/musicas/{uuid}`, `/musica/artistas/{uuid}` | Detalhes pelo uuid do catálogo |
| `GET` | `/musica/musicas/{uuid}/versoes` | Versões e componentes num período |
| `GET` | `/musica/artistas/resolver?nome=`, `/musica/musicas/resolver?nome=&artista=` | Converte links antigos por nome |
| `GET` | `/musica/revisao?tipo=`, `/musica/revisao/contagens` | Fila de revisão |
| `POST` | `/musica/revisao/videos/{uuid}/musica`, `/musica/revisao/videos/lote` | Corrige vídeos |
| `GET` | `/musica/catalogo/musicas?busca=`, `/musica/catalogo/artistas?busca=` | Busca no catálogo |
| `POST` | `/musica/catalogo/unir`, `/musica/catalogo/unir-varias`, `/musica/catalogo/duplicatas/descartar`, `/musica/catalogo/separar`, `/musica/artistas/unir`, `/musica/canais/classificar` | Correções do catálogo |
| `GET` | `/musica/capa?url=` | **Público.** Serve capas e fotos do Google/YouTube, Spotify e Deezer já gravadas no banco, com cache em disco e `Cache-Control` de 30 dias |

### Spotify

Conta, coleta e importação do Spotify. Funcionamento em [SPOTIFY.md](../funcionalidades/SPOTIFY.md); controle de cota em [LIMITE_SPOTIFY.md](../funcionalidades/LIMITE_SPOTIFY.md).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/spotify/oauth/url` | Link de autorização (PKCE, `state` assinado) |
| `POST` | `/spotify/oauth/concluir` | Troca o código pelo token |
| `GET` | `/spotify/status` | Conexão, última coleta e `bloqueadoAte` |
| `POST` | `/spotify/sincronizar` | Roda a coleta das músicas recentes só para o usuário |
| `POST` | `/spotify/desconectar` | Desconecta a conta |
| `POST` | `/spotify/importacoes`, `GET` `/spotify/importacoes/{uuid}` | Importa o histórico estendido (ZIP/JSON) e acompanha |
| `POST` | `/spotify/imagens/consultar` | Capas e fotos já guardadas (pede a busca das que faltam) |
| `GET` | `/spotify/tocando-agora` | Faixa atual. Resultado guardado por 4 s por usuário, dividido com a página de pronúncia |
| `GET` | `/spotify/recente` | Últimas faixas tocadas |
| `POST` | `/spotify/tocar` | Manda o aparelho ativo tocar uma faixa (`codigoFaixa`) |

### Transferência de playlists

Spotify ↔ YouTube Music. Funcionamento em [MUSICA.md](../funcionalidades/MUSICA.md#transferência-de-playlists-spotify--youtube-music).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET`, `POST` | `/transferencia-playlists` | Lista ou inicia transferências |
| `GET` | `/transferencia-playlists/servicos/{servico}/playlists` | Playlists de um serviço |
| `GET` | `/transferencia-playlists/pares`, `/vinculos` | Pares detectados e playlists vinculadas |
| `POST` | `/transferencia-playlists/vinculos/{uuid}/sincronizar` | Sincroniza um vínculo |
| `GET` | `/transferencia-playlists/{uuid}` | Andamento e faixas |
| `POST` | `/transferencia-playlists/{uuid}/confirmar-previa`, `/executar` | Confirma a prévia e grava a playlist |
| `GET` | `/youtube-oauth/oauth/url`, `/status` | OAuth das playlists do YouTube |
| `POST` | `/youtube-oauth/oauth/concluir`, `/desconectar` | Conclui ou desfaz o OAuth |

### Inglês & Pronúncia

Tradução, motor de pronúncia, correções e letras de música. Rotas completas em [PRONUNCIA.md](../funcionalidades/PRONUNCIA.md#4-api).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/pronuncia/traducoes`, `/pronuncia/previa` | Traduz e pronuncia; pronuncia sem traduzir |
| `GET` | `/pronuncia/historico`, `/pronuncia/historico/{uuid}` | Histórico (refaz a análise de versão antiga do motor) |
| `GET`, `POST` | `/pronuncia/relatos…`, `/pronuncia/excecoes…` | Ciclo de correção e dicionário (admin) |
| `GET` | `/pronuncia/musica/tocando-agora`, `/pronuncia/musica/letra` | Música do Spotify e letra com pronúncia |
| `POST` | `/pronuncia/musica/letra/{uuid}/traducao` | Traduz a letra (uma vez) |

### Azure DevOps

Árvore de work items de uma organização, com o token do usuário. Funcionamento completo em [AZURE_DEVOPS.md](../funcionalidades/AZURE_DEVOPS.md).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/azure-devops/status` | Situação da conexão |
| `POST` | `/azure-devops/conectar`, `/azure-devops/desconectar` | Guarda (validando) ou apaga o token |
| `POST` | `/azure-devops/explorar` | Árvore de descendentes de um item (link ou número) |

### YouTube Music

Conexão pela sessão do navegador (cookie), coleta a cada 30 s e Takeout. Funcionamento completo em [YOUTUBE_MUSIC.md](../funcionalidades/YOUTUBE_MUSIC.md).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/youtube-music/conectar` | Conecta ou reconecta com os cabeçalhos colados (5 por minuto) |
| `GET` | `/youtube-music/status` | Estado da conexão e da coleta (nunca devolve credenciais) |
| `POST` | `/youtube-music/desconectar` | Apaga a credencial e mantém as reproduções |
| `POST` | `/youtube-music/importacoes` | Envia o Google Takeout |
| `GET` | `/youtube-music/importacoes/{uuid}` | Andamento e relatório |
| `POST` | `/youtube-music/importacoes/{uuid}/confirmar`, `/cancelar` | Confirma ou cancela o custo da IA |
| `GET`, `POST` | `/youtube-music/extensao/tokens` | Lista ou gera tokens da extensão (até 5 ativos) |
| `DELETE` | `/youtube-music/extensao/tokens/{uuid}` | Revoga o token de um aparelho |
| `POST` | `/youtube-music/extensao/eventos` | Eventos da extensão (`X-Extensao-Token`, 60 lotes por minuto, até 50 eventos) |

### Notificações

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/notificacoes?naoLidas=&limite=` | Notificações do usuário logado e o total de não lidas |
| `POST` | `/notificacoes/marcar-lidas` | `{uuids}` marca como lidas |

### Categorias e regras

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET`, `POST` | `/categorias` | Lista ou cria |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/categorias/{uuid}` | Detalhe, edição e remoção |
| `PATCH` | `/categorias/{uuid}/album` | Vincula álbum |
| `GET`, `POST` | `/origem-regras` | Lista ou cria |
| `GET`, `PUT`, `DELETE` | `/origem-regras/{uuid}` | Detalhe, edição e remoção |

### Dashboard e sincronização

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/dashboard/resumo` | Métricas gerais |
| `GET` | `/dashboard/categorias` | Métricas por categoria |
| `GET` | `/dashboard/erros` | Fila de erros |
| `GET` | `/dashboard/livros` | Armazenamento, memória e fila dos livros em áudio |
| `POST` | `/dashboard/erros/retentar` | Retenta os erros |
| `GET` | `/sync/pastas` | Estado do Syncthing (`ROLE_SUPER_ADMIN`) |
| `POST` | `/sync/pastas/{id}/sincronizar` | Dispara o rescan (`ROLE_SUPER_ADMIN`) |

Classificação/rebaixamento só despacham `EnviarGoogleFotosMessage` se o dono tiver permissão `google_fotos`.

### Google Fotos

Prefixo exige funcionalidade `google_fotos` (rota).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/google-fotos/status` | Estado da conexão |
| `GET` | `/google-fotos/oauth/url` | URL de consentimento |
| `POST` | `/google-fotos/oauth/concluir` | Conclui o OAuth |
| `POST` | `/google-fotos/desconectar` | Desconecta |
| `GET` | `/google-fotos/albuns` | Álbuns e vínculos |
| `GET` | `/google-fotos/envios` | Histórico |
| `GET` | `/google-fotos/envios/resumo` | Contadores |
| `POST` | `/google-fotos/envios/{uuid}/reenviar` | Reenvia |

## Entidades e enums

Entidades: `Audio`, `Categoria`, `ContaGoogleFotos`, `LivroAudio`, `LivroAudioBloco`, `LivroAudioBlocoVoz`, `MarcacaoLivroAudio`, `EscutaLivroAudioDia`, `MediaItem`, `OrigemRegra`, `RefreshToken`, `RegistroEnvioGoogleFotos`, `TokenAgente` e `Usuario`. O modelo está em [CIRQUEIRAX.md](../funcionalidades/CIRQUEIRAX.md#5-modelo-de-dados).

| Enum | Valores |
| :--- | :--- |
| `OrigemMedia` | `print_empresa`, `print_pessoal`, `bot_telegram`, `download`, `manual` |
| `StatusMediaItem` | `recebido`, `em_fila`, `sem_categoria`, `classificado`, `distribuindo`, `baixando`, `distribuido_local`, `enviando_google_fotos`, `concluido`, `erro`, `arquivo_removido`, `arquivo_expurgado` |
| `StatusAudio` | `pendente`, `baixando`, `disponivel`, `erro`, `expirado` |
| `StatusLivroAudio` | `enviado`, `extraindo`, `gerando_audio`, `parcial`, `pronto`, `erro` |
| `StatusLivroAudioBloco` | `pendente`, `gerando`, `pronto`, `erro` |
| `ModoNotasLivroAudio` | `normal`, `fim_capitulo`, `pular` |
| `TipoMarcacaoLivroAudio` | `marcador`, `destaque`, `nota` |
| `VozNarracao` | `pt-BR-AntonioNeural`, `pt-BR-FranciscaNeural`, `pt-BR-ThalitaMultilingualNeural`, `pt-PT-DuarteNeural`, `pt-PT-RaquelNeural`, `en-US-AndrewMultilingualNeural`, `en-US-BrianMultilingualNeural`, `en-US-AvaMultilingualNeural`, `en-US-EmmaMultilingualNeural` |
| `StatusEnvioGoogleFotos` | `enviado`, `reaproveitado`, `falha` |
| `OrigemEnvioGoogleFotos` | `automatico`, `retentativa`, `reenvio_manual`, `forcado` |
| `TipoCliente` | `usuario`, `agente` |
| `FuncionalidadeSistema` | `dashboard`, `musica`, `central_midias`, `downloads_video`, `downloads_audio`, `livros_audio`, `transcricoes`, `prints`, `editor_imagem`, `extrair_texto`, `pronuncia`, `upload_manual`, `google_fotos`, `gerenciar_usuarios` |

`PlataformaVideo` identifica as plataformas de vídeo.

## Comandos de console

| Comando | Função |
| :--- | :--- |
| `app:seed` | Popula dados iniciais |
| `app:seed:origem-regras` | Cria categorias e regras padrão (`--usuario`) |
| `app:usuario:criar` | Cria usuário |
| `app:usuario:garantir-administrador` | Garante admin na conta principal |
| `app:agente:gerar-token` | Gera token de agente (`--usuario`) |
| `app:jwt:master` | Gera JWT administrativo |
| `app:google-fotos:autorizar-conta` | Autoriza a conta Google (`--usuario`) |
| `app:google-fotos:enviar` | Envia pendentes |
| `app:google-fotos:limpar-duplicados-franky` | Trata duplicados do Franky (`--usuario`) |
| `app:media:limpar-videos-antigos` | Limpa vídeos (`--dias`, `--dry-run`) |
| `app:media:rebaixar` | Rebaixa mídias |
| `app:media:retentar` | Retenta mídias com erro |
| `app:media:indexar-metadados` | Indexa metadados antigos |
| `app:cron:heartbeat` | Teste de agendamento |
| `app:notificacao:criar` | Cria notificação de atualização (`--tipo`, `--titulo`, `--mensagem`, `--usuario` opcional) |
| `app:spotify:artistas-faixas` | Busca os artistas das faixas do Spotify (respeita o limite de 300 em 24 h) |
| `app:musica:vincular-spotify` | Liga as faixas do Spotify ao catálogo (`--usuario`) |
| `app:musica:projetar-spotify` | Refaz a projeção `reproducao_musical` (`-u`) |
| `app:musica:comparar-paridade` | Compara a projeção com as consultas antigas do Spotify (`-u`) |
| `app:musica:buscar-fotos-artistas` | Busca fotos de artistas sem Spotify pelo YouTube Music (`-u`) |
| `app:youtube:identificar` | Identifica vídeos do YouTube (`--pendentes`, `--todos --usuario`, `--limite`) |
| `app:youtube:continuar-importacao` | Roda as etapas de uma importação do Takeout |
| `app:youtube:recalcular-tempo-ouvido` | Recalcula os minutos estimados do YouTube com a regra atual (`--usuario`; sem ele, todos) |
| `app:youtube:vincular-pelo-historico` | Liga vídeos em revisão ou "não música" às músicas que o usuário já ouviu, quando o título traz música e artista |
| `app:musica:buscar-capas-faltantes` | Enfileira a capa das músicas do Spotify mais ouvidas sem capa (`-u`, `-l`, padrão 1000) |
| `app:transferencia-playlist:reprocessar-casamento` | Volta uma transferência para o casamento e enfileira as faixas pendentes (`uuid`) |
| `app:transferencia-playlist:debug` | Mostra status e contagem de uma transferência (`uuid`, `--reprocessar`) |
| `app:livro-audio:corrigir-voz` | Detecta o idioma dos livros e refaz as partes geradas com a voz errada |
| `app:ia:provedores` | Situação do pool de IA (ordem, bloqueios, totais) e desbloqueio |
| `app:pronuncia:importar-dicionario` | Carrega o dicionário CMU no banco (pode rodar de novo sem duplicar) |

## Regras de ouro

1. **Envelope HTTP:** controllers de API estendem `DefaultController` e respondem com seus métodos.
2. **Early return:** ordene as validações do custo menor para o maior: local, banco, API externa.
3. **Serializer obrigatório:** nunca devolva uma entidade diretamente.
4. **Readonly:** use `readonly` em DTOs e propriedades imutáveis.

## Banco de dados

```bash
make doctrine-diff      # Gera migration a partir do schema
make migrate            # Aplica migrations pendentes
make doctrine-validate  # Valida mappings e schema
make rollback           # Reverte a última migration (só em dev)
```

## Qualidade

```bash
make phpstan
make check-naming
make fix-php
```
