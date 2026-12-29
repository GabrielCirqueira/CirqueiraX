# Funcionalidade: Downloads de Vídeos

A tela **Downloads** (`/downloads`) baixa vídeos do **YouTube, TikTok, Instagram, Facebook e X/Twitter**, extrai os metadados, permite assistir e editar, e encaminha cada vídeo para pasta e álbum pela categoria.

---

## 1. Fluxo do download

O `POST /api/v1/downloads` é **assíncrono**: valida a URL, guarda o pedido no cache (`pedido_download.{id}`, 48 h), despacha `BaixarVideoMessage` para a fila `download_video` e responde `202` na hora com `{ id, status, ... }`. O worker `messenger-download-video` roda `BaixarVideoService::executar` sem o limite de 300 s da requisição (yt-dlp com até 6 h; conversão para H.264 com até 4 h) e o navegador acompanha com `GET /api/v1/downloads/{id}` a cada 3 s: `na_fila` → `baixando` → `concluido` (com `titulo` e `mediaItemUuid`) ou `erro` (com a mensagem). Por isso vídeos longos, como uma live de 2h30, não dependem mais de timeout de nginx, PHP-FPM ou axios. A fila do navegador continua baixando um link por vez e guarda o `pedidoId`: se a aba for recarregada, ela retoma o acompanhamento em vez de baixar de novo. Para links do X/Twitter, o yt-dlp baixa 4 fragmentos HLS em paralelo (`--concurrent-fragments 4`) e desiste de conexões paradas por mais de 60 s (`--socket-timeout 60`).

```
[ Usuário cola um ou mais links ] ──► Fila no navegador (um por vez)
                    │
                    ▼
         POST /api/v1/downloads { url, categoriaId? }  → 202 { id }
         GET  /api/v1/downloads/{id} a cada 3 s até concluir
                    │
    ├─ 1. ValidadorUrlPlataforma valida a URL
    │
    ├─ 2. buscarPorUrlOriginal: a URL já existe?
    │     └─ Sim: incrementa tentativas_duplicadas, aplica a categoria
    │        informada e devolve o item existente, sem baixar
    │
    ├─ 3. Download para var/downloads/{id}.{ext}
    │
    ├─ 4. ExtrairMetadataVideoService
    │     data e horário = instante do download, em America/Sao_Paulo
    │
    ├─ 5. IngestarMediaService (dedupe e ClassificarMediaMessage)
    │
    ├─ 6. AplicarMetadataArquivoService
    │     ffmpeg -c copy: creation_time, título e artista; depois touch
    │
    └─ 7. Se veio categoria: classifica e distribui
```

Reiniciar o container (deploy) interrompe o download em andamento; o pedido fica sem concluir e basta mandar o link de novo.

### Duplicidade

A dedupe segue esta ordem: SHA-256 → MD5 → hash visual (ffmpeg) → URL original. Veja [GOOGLE_FOTOS.md](GOOGLE_FOTOS.md#5-duplicados).

---

## 2. Extração (`YtDlpClient`)

### Parâmetros gerais

```text
-f bv*[vcodec^=avc]+ba[acodec^=mp4a]/b[vcodec^=avc]/bv*+ba/b
--format-sort vcodec:h264,res:1080,acodec:aac
--force-overwrites --no-mtime --write-info-json --no-playlist
```

- **Compatibilidade (WhatsApp, iPhone, Google Fotos, TV):** prioriza H.264 + AAC até 1080p. Após o download, `CompatibilizadorVideo` verifica os codecs reais com `ffprobe` e, se o arquivo ainda vier em VP9, AV1, outro pixel format ou áudio diferente de AAC, converte no lugar para MP4 (`libx264` em `yuv420p` + `aac` com `+faststart`), preservando a qualidade visual.
- **Timeouts:** vídeo 300 s, áudio 900 s e metadados 60 s.
- **Erros permanentes**, como vídeo privado ou removido, não geram novas tentativas.
- **Cookies** ficam em `var/cookies/`: `youtube.txt`, `tiktok.txt`, `instagram.txt`, `facebook.txt` e `x.txt`. O administrador cadastra pelo botão **Acesso às redes** (cola o `cookies.txt` ou o JSON do Cookie-Editor); o sistema guarda só os cookies da rede, confere se a conta está logada e mostra quando o login expira (`/api/v1/downloads/cookies`).
- **Versão**: o yt-dlp fica em `/opt/yt-dlp` com `curl_cffi` e é atualizado uma vez por dia (`AtualizarYtDlpMessage`) ou com `app:yt-dlp:atualizar`.

### Por plataforma

| Plataforma | Estratégia |
| :--- | :--- |
| **TikTok** | TikWM primeiro (`hd=1`, 2 tentativas); depois yt-dlp (3 tentativas); depois embed (`/embed/v2/{id}`) e oEmbed |
| **Instagram** | Link canônico (`NormalizadorUrlVideoSocial`), `--impersonate chrome`, cookies se houver, 2 tentativas; `?img_index=N` escolhe o vídeo do carrossel. Link `/share/` é seguido até o post |
| **Facebook** | Link canônico (tira `mibextid` e afins, troca `m.`/`web.` por `www.`), `--impersonate chrome`, cookies se houver, 2 tentativas. Vídeo de perfil pessoal ou grupo só abre com cookies |
| **X/Twitter** | yt-dlp, com fallback no FxTwitter |
| **YouTube** | Com cookies: `--cookies` e `--remote-components ejs:github`, sem forçar client. Sem cookies: `player_client=android` |

### URLs aceitas

`ValidadorUrlPlataforma` aceita:

- `youtube.com` (`www`, `m`, `music`) e `youtu.be`
- `instagram.com` (e `m.`) em `/p/`, `/reel/`, `/reels/`, `/tv/`, `/usuario/reel/`, `/share/` e `/stories/`
- `facebook.com` (`www`, `m`, `web`, `mbasic`, `touch`), `fb.watch` e `fb.com`
- `tiktok.com` e qualquer subdomínio, incluindo os links curtos `vm.tiktok.com` e `vt.tiktok.com`
- `x.com` e `twitter.com` em `/status/`

---

## 3. Fila de downloads no navegador

Fica em `useFilaDownloadsStore`, com Zustand persistido na chave `cirqueirax-fila-downloads-v2`.

- Aceita vários links, modo lote e **Ctrl+V** global. Colar um texto qualquer (por exemplo, uma conversa do WhatsApp) pega só os links de vídeo das redes suportadas, junta o mesmo post repetido (mesmo link canônico) e avisa quantos ficaram de fora.
- Processa um link por vez.
- Estados dos itens: `pendente`, `baixando` e `erro`. Itens concluídos saem da lista e contam em `concluidosLote`.
- Permite pausar, retomar, retentar um ou todos os erros, remover e limpar erros.
- Link repetido na fila mostra "Esse link já está na fila de downloads."

> **Limitação:** a fila depende da aba aberta. Ao recarregar a página, um item `baixando` volta salvo como `pendente`, mas o processamento não recomeça sozinho. Ele continua ao adicionar outro link ou usar pausar e retomar. O pedido já enviado ao servidor pode terminar mesmo assim.

---

## 4. Listagem

- Ordem: `dataExibicao` decrescente, somente vídeos.
- Paginação de 25, 50 ou 100 itens. O padrão é 50, e a escolha fica salva.
- Modos: **Grade, Compacto, Galeria e Lista**.
- Colunas: 2 a 6 em Grade e Galeria (padrão 5), 1 a 3 em Compacto.
- Filtros: busca, categoria (incluindo com e sem categoria), origem e status.
- Seleção múltipla, com intervalo por `Shift`.

---

## 5. Ações

### Em lote (`BarraAcoesEmLote`)

| Ação | Comportamento |
| :--- | :--- |
| **Distribuir Horários** | Reparte datas com os modos descritos abaixo |
| **Categorizar** | Aplica a categoria e dispara distribuição e envio |
| **Remover categoria** | Veja [CATEGORIAS_E_REGRAS.md](CATEGORIAS_E_REGRAS.md#5-trocar-ou-remover-categoria) |
| **Rebaixar** | Veja [RETENCAO_E_LIMPEZA.md](RETENCAO_E_LIMPEZA.md#4-rebaixar) |
| **Baixar .zip** | `POST /api/v1/media-itens/zip` guarda a seleção por 15 min e devolve um id; o navegador baixa `GET /api/v1/media-itens/zip/{id}?token=`. O .zip é montado enquanto é enviado, sem compressão e com ZIP64 acima de 4 GB, e o tamanho exato vai no `Content-Length`. Até 500 itens. A rota está na lista do `RestringirTokenNaUrlListener`, que só aceita `?token=` em rotas de arquivo |
| **Apagar** | Remove registro e arquivo |

### Distribuir horários (`ModalDistribuirHorariosLote`)

| Modo | Comportamento |
| :--- | :--- |
| **Uniforme** | Divide os vídeos entre 08:30 e 22:30 |
| **Retroativo** | Volta no tempo em passos de 120 minutos por padrão |
| **Orgânico / Turnos Reais** | Simula horários naturais ao longo do dia |

Também dá para inverter a ordem e subir ou descer itens.

### Editar metadados (`ModalEditarMetadata`)

Abas: **Geral**, **Data**, **Duração** e **Capa / Thumbnail**. Há atalhos Hoje, Ontem, -7 e -30, ajustes retroativos e horários rápidos.

### Outras ações por vídeo

Assistir em modal, retentar e (só com permissão `google_fotos`) forçar Google Fotos. Sem essa permissão, categorizar continua só no armazenamento local — nada de badge/álbum/envio ao Google.

---

## 6. Pastas e sincronização

1. O download vai para `var/downloads/`, volume próprio **fora** da pasta do Syncthing. Portanto, nada é sincronizado antes da triagem.
2. Ao categorizar, `DistribuirLocalService` **copia** o vídeo para `{storage}/{pastaLocal}`, reaplica os metadados e marca `distribuido_local`.
3. O Syncthing detecta o arquivo novo e replica para os dispositivos.
4. O vídeo em `var/downloads/` é limpo depois de 7 dias. Veja [RETENCAO_E_LIMPEZA.md](RETENCAO_E_LIMPEZA.md).
