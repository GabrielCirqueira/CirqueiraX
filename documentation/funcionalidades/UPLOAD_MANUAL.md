# Funcionalidade: Upload Manual

A tela **Upload Manual** (`/upload-manual`) envia fotos e vídeos que já estão no dispositivo, um ou centenas de uma vez. Os arquivos seguem o mesmo pipeline das demais mídias, com origem `manual`. Envio em partes desde a melhoria M230.

---

## 1. Fluxo

```
[ Arrastar arquivos ou pastas, escolher arquivos ou pasta, Ctrl+V ]
                │
                ▼
    Fila no navegador (tipo, tamanho, repetidos)
                │  3 arquivos ao mesmo tempo
                ▼
    POST /api/v1/media-itens/upload/envios ........ cria o envio (confere tipo, 10 GB, espaço em disco)
    PUT  .../envios/{id}/partes/{n} (16 MB cada) .. repetido sozinho se falhar (até 5 vezes)
    POST .../envios/{id}/concluir ................. confere tamanho e conteúdo real → 202
                │
                ▼  fila async: ProcessarUploadManualMessage
    ├─ 1. Move o arquivo para .uploads_em_andamento/aguardando_categoria
    ├─ 2. Hashes (SHA-256, MD5; hash visual só em imagem e vídeo até 200 MB)
    ├─ 3. Já existe igual?
    │     sim → reaproveita o item existente (mesmo se veio de Downloads), sem cópia nova;
    │           com categoria, aplica pelo fluxo normal e move o arquivo de pasta
    │     não → ingestão com origem manual
    └─ 4. Com categoria: classifica e distribui (move para a pasta da categoria);
          envia ao Google Fotos só se a conta tiver permissão google_fotos
          Sem categoria: fica como sem_categoria, esperando na pasta de espera
                │
                ▼
    GET .../envios/{id} a cada 1,5 s até concluido, duplicado ou erro
```

---

## 2. Formatos e limites

- **Imagens:** PNG, JPEG, WebP, GIF, HEIC/HEIF.
- **Vídeos:** MP4, MOV, WebM, MKV, AVI, 3GP.
- **Tamanho:** até 10 GB por arquivo (`RegrasUploadManual::LIMITE_ARQUIVO_BYTES`). O envio só começa se o disco tiver o tamanho do arquivo mais 3 GB livres.
- **Pedaços:** 16 MB por requisição, então os limites de corpo do Nginx/PHP e o tempo limite de 300 s não pesam mais.
- **Conferência do conteúdo:** ao concluir, o tipo real do arquivo precisa ser imagem ou vídeo; senão o envio é recusado e apagado.
- **Envios abandonados** (aba fechada no meio) são apagados depois de 24 h, na próxima vez que alguém inicia um envio.

---

## 3. Interface

### Área de envio

- Arrastar arquivos ou **pastas inteiras** (entra nas subpastas), **Escolher arquivos**, **Escolher pasta** e **Ctrl+V**.
- Arquivos que não são foto ou vídeo, passam de 10 GB ou já estão na fila ficam de fora, com aviso.
- **Categoria dos novos arquivos**: categoria padrão; ao escolher, também vale para os que estão na fila sem categoria.

### Fila de envio

- Barra geral com bytes enviados, velocidade e tempo restante; **Parar envio**; **Cancelar** por arquivo; **Tentar de novo** e **Tentar falhas de novo**; **Limpar enviados**.
- Filtros **Todos / Fotos / Vídeos** e por situação (na fila, enviando, enviados, com erro).
- Seleção: **Selecionar visíveis**, **Só as fotos**, **Só os vídeos**, **Limpar seleção**.
- Ações para a seleção (ou, sem seleção, para os visíveis): aplicar categoria (lista ou atalhos), **Enviar só esses**, **Tirar da fila**.
- Cada arquivo mostra miniatura (também de vídeo), tamanho, progresso, situação e categoria. **Processando** significa que o arquivo chegou e o servidor está conferindo duplicados e guardando.
- Fechar a aba durante o envio pede confirmação.
- **Data de cada arquivo**: aparece ao lado do tamanho, com a origem no texto de ajuda (nome do arquivo, data de modificação ou escolhida). Clicar edita.
- **Data e horário** (seleção ou visíveis): mesma data para todos, **distribuir horários** (entre dois horários ou um a cada X minutos, na ordem da data, do nome ou da fila) e **adiantar ou atrasar** (corrige fuso errado), com prévia.
- Ordenar por ordem de entrada, data, nome ou tamanho. **Shift+clique** seleciona um intervalo.

### Triagem de mídias recebidas

- Lista dos itens com origem `manual`, com filtros por situação, categoria, tipo (no servidor) e busca por nome ou hash; **Carregar mais** de 60 em 60.
- Visões em grade e tabela, categoria por item ou em lote, atalhos de teclado (Ctrl+A, teclas 1 a 9).
- **Data e horário** na barra de seleção abre o mesmo modal de distribuir horários dos Downloads.

### Data de captura

`DetectorDataCapturaService` define `data`, `horario` e `data_criacao_arquivo` em horário de Brasília, nesta ordem:

1. data escolhida na tela (`dataCaptura` ao iniciar o envio);
2. EXIF da foto JPEG (`DateTimeOriginal` com `OffsetTimeOriginal`) ou `creation_time` do vídeo;
3. data no nome do arquivo (`DataNoNomeArquivo`): `..._20261127230003`, `IMG_20261127_230003`, `Screenshot_2026-11-27-23-00-03`, `IMG-20261127-WA0001` (só o dia);
4. data de modificação do arquivo no computador (`modificadoEmMs`, enviada pelo navegador);
5. momento do envio.

O campo `fonte_data` do metadata guarda qual regra foi usada.

### Google Fotos

- Vídeo em formato que o Google Fotos recusa (WEBM, OGV, FLV...) é enviado como cópia temporária em MP4 (H.264 + AAC) com a data certa (`ConversorVideoGoogleFotos`). O arquivo da pasta não muda.
- JPEG sem EXIF vai numa cópia com a data de captura no EXIF; PNG continua com o mesmo tratamento de antes. JPEG que já tem EXIF vai como está.

### Arquivo repetido

O item aparece como **Já existia (origem)**, por exemplo "Já existia (Downloads)", e nenhum arquivo novo é criado. Se o arquivo antigo tinha sumido do disco, o enviado volta para o mesmo lugar. Com permissão `google_fotos`, **Forçar Fotos** chama `POST /api/v1/media-itens/{uuid}/forcar-google-fotos`.

### Tela de Downloads

Mostra só Downloads e Telegram por padrão. Os vídeos do Upload Manual aparecem lá escolhendo a origem **Upload Manual** ou **Todas as origens**.

---

## 4. Onde os arquivos ficam

| Pasta | Conteúdo |
| :--- | :--- |
| `{armazenamento}/.uploads_em_andamento/{usuarioId}/{envio}/` | `sessao.json` (situação, pedaços recebidos) e `arquivo.parcial` durante o envio |
| `{armazenamento}/.uploads_em_andamento/aguardando_categoria/` | Arquivos enviados sem categoria, até alguém escolher uma |
| `{armazenamento}/{pasta da categoria}/` | Destino final; o arquivo é movido (sem deixar cópia) |

A pasta `.uploads_em_andamento` está no `.stignore` do Syncthing, então nada pela metade é sincronizado. Fica no mesmo disco das categorias, então mover é instantâneo mesmo para vídeos grandes, e sobrevive a deploy.

---

## 5. Código

- **Frontend:** `web/features/upload-manual/`: `hooks/useUploadManual.ts` (fila, 3 envios simultâneos, progresso, cancelamento), `utils/envioEmPartes.ts` (pedaços, novas tentativas, acompanhamento), `components/{DropzoneUpload,FilaEnvio,ItemFilaEnvio,FilaTriagemUpload}.tsx`.
- **Backend:** `EnvioUploadController` (rotas `/api/v1/media-itens/upload/envios`), `EnvioEmPartesUploadService`, `ArmazemSessoesUploadService`, `ProcessarUploadManualMessageHandler`, `UploadManualService::processarArquivo`, regras em `src/Domain/MediaItem/RegrasUploadManual.php`.
- **Envio antigo:** `POST /api/v1/media-itens/upload` (multipart, até 500 MB) continua funcionando para outros clientes, com o mesmo processamento.
