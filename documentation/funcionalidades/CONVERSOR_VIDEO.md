# Funcionalidade: Compressor e Conversor de Vídeos

O **Compressor e Conversor de Vídeos** (`/conversor-video`) recebe vídeos de até **3 GB** cada, reduz o tamanho em MB, converte para outros formatos, extrai o áudio ou gera GIFs. É uma funcionalidade à parte, com permissão própria (`conversor_video`), e não depende do Editor de Vídeo nem da Central de Mídias.

---

## 1. Fluxo

1. **Enviar:** arrastar e soltar ou escolher vários vídeos (MP4, MOV, WebM, MKV, AVI, 3GP, M4V, MPEG, WMV, FLV, TS). Cada vídeo sobe em partes de 4 MB, com até 5 tentativas por parte e espera crescente. Cancelar o envio apaga o que já subiu. Um vídeo acima de 3 GB é recusado no navegador, antes de enviar, e de novo no servidor.
2. **Escolher o que fazer** e marcar os vídeos (todos os prontos já vêm marcados). As mesmas opções valem para todos os marcados.
3. **Converter:** o pedido entra na fila `conversor_video` e roda em segundo plano. Dá para fechar ou recarregar a página; o andamento volta ao reabrir.
4. **Baixar** o resultado (download autenticado). Concluídos e com erro podem ser marcados para converter de novo com outras opções, sem reenviar.

Origens e resultados ficam **12 horas** no servidor e são apagados depois. Nada vai para a Central de Mídias.

---

## 2. Ações

| Ação | O que faz | Formatos |
|---|---|---|
| **Comprimir** | Recodifica para reduzir o tamanho em MB | MP4, MKV, WebM, MOV |
| **Converter** | Troca o formato; com codec "Manter original" só reempacota, sem recodificar (segundos, sem perda) | MP4, MKV, WebM, MOV |
| **Extrair áudio** | Salva só o som | MP3, M4A (AAC), Opus, WAV, FLAC |
| **Virar GIF** | GIF de um trecho (até 120 s), paleta otimizada | GIF |

### Qualidade (comprimir e converter)

| Perfil | H.264 (CRF) | H.265 (CRF) | VP9 (CRF) | Áudio |
|---|---|---|---|---|
| Sem perder qualidade | 16 | 19 | 22 | copiado quando o contêiner aceita, senão 256 kbps |
| Alta qualidade | 20 | 22 | 28 | 192 kbps |
| Equilibrada | 23 | 26 | 32 | 160 kbps |
| Máxima compressão | 28 | 30 | 38 | 128 kbps |

"Sem perder qualidade" significa visualmente idêntico, não matematicamente sem perdas. Em vídeo que já foi muito comprimido (celular, WhatsApp) o arquivo pode **ficar maior**; a tela avisa quando isso acontece.

### Por tamanho (MB)

Em **Comprimir → Por tamanho**, o usuário informa o tamanho final (atalhos: WhatsApp 16 MB, Discord 10 MB, e-mail 25 MB, Telegram 50 MB, 100 MB, ou outro valor até 3072 MB). O servidor faz **duas passadas**:

1. Calcula o bitrate total: `alvo_em_bits × 0,95 ÷ duração`. Os 5% de folga cobrem o contêiner.
2. Reserva o áudio (128 kbps; 96 kbps se o total for menor que 700 kbps; 64 kbps se menor que 300 kbps) e dá o resto ao vídeo.
3. A passada 1 analisa o vídeo; a passada 2 codifica já com o bitrate de vídeo definido.

Limites: o mínimo de vídeo é 80 kbps. Se o alvo for pequeno demais para a duração, a tela e o servidor recusam e dizem o mínimo viável (ex.: "use pelo menos 131 MB ou reduza a resolução"). O alvo precisa ser menor que o original (a menos que haja corte) e não vale para WebM nem para codec "Manter original". O resultado fica perto do alvo, mas não é exato ao byte.

---

## 3. Outras opções

- **Codec:** H.264 (compatível com tudo) ou H.265/HEVC (cerca de 30% menor, mais lento; marcado `hvc1` para abrir no iPhone e no QuickTime).
- **Resolução:** Original, 1080p, 720p, 480p, 360p. Nunca amplia (`scale=-2:'min(H,ih)'`).
- **Remover áudio:** vídeo mudo, arquivo menor.
- **Cortar trecho:** início e fim (`1:30` ou `0:01:30`), só quando **um único vídeo** está marcado. Vale para todas as ações.
- **HDR:** vídeo HDR (PQ/HLG) convertido para H.264 passa por *tone mapping* para SDR (`zscale` + `tonemap=hable`), para não ficar lavado. Com H.265 em MP4/MKV/MOV o HDR de 10 bits é mantido.
- **Reempacotar sem recodificar:** se os codecs do vídeo não cabem no destino (ex.: H.264 em WebM), o servidor recodifica em alta qualidade e informa no cartão do resultado.
- A data de modificação do arquivo original é aplicada ao resultado.

---

## 4. Arquitetura

| Camada | Arquivo |
|---|---|
| Controller | `src/Controller/ConversorVideo/ConversorVideoController.php` (`/api/v1/conversor-video`, `#[RequerPermissao(FuncionalidadeSistema::ConversorVideo)]`) |
| Services | `src/Service/ConversorVideo/` — `GerenciarEnvioConversaoVideoService`, `SolicitarConversaoVideoService`, `ProcessarConversaoVideoService`, `ConsultarTarefasConversaoVideoService`, `RemoverTarefaConversaoVideoService` |
| Domínio | `src/Domain/ConversorVideo/` — `RegrasConversaoVideo`, `ValidadorConversaoVideo`, `MontadorComandoConversaoVideo` |
| Infra | `src/Infra/ConversorVideo/` — `ArmazemTarefasConversaoVideoClient` (disco), `ConversorFfmpegVideoClient` (ffprobe/ffmpeg) |
| Fila | `ProcessarConversaoVideoMessage` → `ProcessarConversaoVideoMessageHandler`, transporte `conversor_video`, worker `messenger-conversor-video` |
| Front | `web/features/conversor-video/` |

### Endpoints (todos sob `/api/v1/conversor-video/tarefas`)

| Método | Rota | O que faz |
|---|---|---|
| GET | `/` | Lista as tarefas do usuário |
| POST | `/envio` | Inicia o envio (nome, tamanho, tipo) |
| PUT | `/{id}/partes/{indice}` | Envia uma parte (corpo bruto de 4 MB) |
| POST | `/{id}/concluir-envio` | Confere tamanho, tipo real (`mime_content_type`) e lê duração/codecs com `ffprobe` |
| POST | `/{id}/converter` | Valida as opções e enfileira (`202`) |
| GET | `/{id}` | Andamento |
| DELETE | `/{id}` | Remove; se estiver convertendo, cancela |
| GET | `/{id}/download` | Baixa o resultado |

### Armazenamento

Sem tabela nova. Cada tarefa é uma pasta em `{MEDIA_STORAGE_PATH}/.uploads_em_andamento/conversor_video/{usuarioId}/{id}/` com `tarefa.json` (estado, gravado de forma atômica), `origem.parcial`, `saida/` e `cancelar.flag`. Pasta de outro usuário nunca é lida: o id só é resolvido dentro da pasta do dono.

### Conversão

`nice -n 10 ffmpeg -progress pipe:1` com 3 threads. O percentual vem de `out_time_us` dividido pela duração do trecho, repartido entre as passadas. Cada passada aceita até 12 h. Cancelar cria `cancelar.flag`; o worker lê a bandeira a cada atualização de progresso, encerra o ffmpeg e apaga a pasta. Saída parcial e arquivos de passada (`*.log`) são apagados em qualquer falha.

### Espaço em disco

Antes de aceitar o envio, o servidor exige livre: `2 × tamanho do vídeo + 2 GB`. Antes de converter, `tamanho + 2 GB`. Se faltar, responde `507` com mensagem clara. Um vídeo de 3 GB precisa de cerca de 8 GB livres.

---

## 5. Permissão

Código `conversor_video`, rótulo "Compressor e Conversor de Vídeo", rota inicial `/conversor-video`. Administradores têm acesso sempre; os demais usuários precisam recebê-la em **Usuários**. Está em: `FuncionalidadeSistema::ConversorVideo`, `ResolverPermissaoPorRotaService` (prefixo `/api/v1/conversor-video`), `web/shared/utils/funcionalidadesSistema.ts`, `navegacaoUsuarios.ts`, Sidebar e atalho do dashboard. Veja [PERMISSOES.md](PERMISSOES.md).
