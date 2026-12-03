# Funcionalidade: Editor de Vídeo

O **Editor de Vídeo** (`/editor-video`) permite abrir vídeos grandes (até 10 GB) do dispositivo ou da própria biblioteca do CirqueiraX, cortar ou picotar trechos na linha do tempo, aplicar ajustes básicos de cor, transformação, áudio e velocidade com prévia instantânea, escolher data e horário e salvar direto na categoria/Google Fotos.

---

## 1. Como abrir um vídeo

- **Enviar do dispositivo:** arrastar e soltar ou escolher arquivo (MP4, MOV, WebM, MKV, AVI, 3GP, M4V até 10 GB). A prévia abre na hora no navegador enquanto o envio em pedaços de 16 MB sobe em segundo plano.
- **Abrir da biblioteca:** botão **Abrir vídeo da biblioteca** na tela inicial ou no cabeçalho, ou pelo botão **Editar Vídeo** na Central de Mídias (`/editor-video?midia=<uuid>`).

---

## 2. Recursos de edição

- **Linha do tempo interativa:** tira de miniaturas (*filmstrip*) gerada a partir do vídeo, zoom de `1×` a `8×`, arrastar alças de início/fim com etiqueta de tempo ao vivo, cursor de 60 fps sem re-renderizar a página, dividir no cursor (`S`), marcar início (`I`), marcar fim (`O`), navegação frame a frame (`,`/`.`), desfazer/refazer (`Ctrl+Z`/`Ctrl+Y`), adicionar ou duplicar trechos (até 30 trechos).
- **Modos de corte:**
  - **Unir em 1 vídeo:** remove o que ficou fora dos trechos e concatena o restante em um único MP4.
  - **Picotar clipes:** exporta cada trecho como um arquivo MP4 independente, com nome e horário opcionais por clipe (ou intervalo automático em minutos entre eles).
- **Prévia inteligente e captura:** opção **Pular cortes** pula automaticamente as partes removidas durante a reprodução; botão **Original** mostra o vídeo sem filtros enquanto pressionado; botão **Capturar frame** baixa o quadro atual em PNG com os ajustes aplicados; tela cheia no player.
- **Cor e efeitos:** estilos prontos (aba Estilos) com prévia visual real do próprio vídeo, sliders de Brilho, Contraste, Saturação, Exposição, Matiz, Nitidez e Vinheta, switches de Preto e Branco e Sépia.
- **Enquadramento, áudio e transições:** recorte central de proporção (`Original`, `16:9`, `9:16`, `1:1`, `4:5`), girar 90°/180°/270°, espelhar horizontal/vertical, volume (0% a 200%), mudo, velocidade (0,5× a 2×) e Fade In / Fade Out (0s a 3s) em vídeo e áudio.
- **Tom da imagem (aba Cor):** Temperatura (quente/frio) e Tonalidade (verde/magenta), mais os estilos prontos **Filme**, **Dourado** e **Ártico**. Na exportação, os dois entram na mesma tabela de cor (`lutrgb`) do brilho: um filtro só, barato.
- **Aba Efeitos:**
  - **Desbotar:** clareia os pretos (`lutrgb max(val, piso)`, idêntico à prévia em `mix-blend-mode: lighten`).
  - **Granulação:** `noise` temporal.
  - **Linhas de TV:** `drawgrid` com espaçamento proporcional à altura.
  - **Estabilizar:** `deshake`, só na exportação.
  - A vinheta, o desbotar, a granulação e as linhas agora são aplicados depois do recorte, sobre o quadro final, como na prévia.
- **Como encaixar (aba Quadro, com proporção diferente de Original):**
  - **Cortar:** o recorte central de antes, agora com controles de posição horizontal e vertical para escolher o que fica visível.
  - **Fundo desfocado:** o vídeo inteiro sobre uma cópia borrada dele mesmo, no estilo Reels. A tela ganha o tamanho exato com `pad`; o fundo é reduzido 8×, borrado com `boxblur`, ampliado com `scale2ref` até a tela e sobreposto.
  - **Barras pretas:** `pad` preto.
- **Melhorar o som (aba Áudio, só na exportação):**
  - Normalizar volume: `loudnorm` I=-16, seguido de `aresample=48000`.
  - Reduzir ruído: `afftdn`.
  - Realçar voz: passa-alta, passa-baixa e compressor.
- **Texto:**
  - **Contorno nas letras:** `borderw`.
  - **Carimbo de data:** data ou data e hora em laranja num dos 4 cantos, como câmera antiga. Usa a data escolhida na exportação; no modo Picotar, a data de cada clipe.
  - Os textos usam `expansion=none`, então `%` não some mais. O apóstrofo `'` vira `’`.
- **Dividir em partes iguais (aba Cortes):**
  - 15s, 30s, 60s, 90s ou um tempo à escolha;
  - corta os trechos atuais (respeitando o que já foi removido) e liga o modo Picotar;
  - recusa se passar de 30 partes.
- **Prévia fiel para vídeo HDR:**
  - Vídeo HDR (PQ/HLG, como gravação de PS5 ou de celular) aparece diferente em cada aparelho: tela HDR mostra pretos mais fundos e cores mais fortes, e alguns navegadores mostram lavado. A exportação converte para SDR com `tonemap=hable`, então o vídeo final não batia com o que aparecia na edição.
  - Ao abrir um vídeo HDR (da biblioteca, de projeto ou depois do envio de arquivo local), o servidor gera em segundo plano `previa_cor.mp4` na pasta da sessão:
    - mesma conversão de cor da exportação (`montarFiltrosPreviaCor`);
    - lado maior de 854 px, `ultrafast`;
    - fila própria `editor_video_previa`, com worker próprio, para não atrasar exportações;
    - roda mais ou menos em tempo real.
  - O estado fica em `previa_cor.json` (gerando/pronta/erro + progresso), separado do `sessao.json` para não disputar escrita com a exportação. A sessão expõe `origemHdr` e `previaCor`, e o arquivo sai em `GET /api/v1/editor-video/sessoes/{id}/previa-cor`.
  - O editor consulta o progresso a cada 2s. Quando a prévia fica pronta, o player troca para ela mantendo o tempo e a reprodução, e as miniaturas da linha do tempo e dos estilos são refeitas com as cores certas. As dimensões mostradas continuam as do vídeo original.
  - Arquivo local: o navegador detecta HDR pelo `VideoFrame.colorSpace.transfer` (WebCodecs). O aviso oferece "Preparar prévia com as cores finais", que inicia o envio; a prévia é gerada quando o envio termina.
- **Contraste igual à prévia:** o contraste deixou de usar o `eq` (que mexe só na luz e tirava cor) e entrou na mesma tabela `lutrgb` do brilho, canal a canal, com a fórmula do CSS `contrast()`.
- **Aba Estilos (último item da barra):**
  - Os estilos prontos saíram do topo da aba Cor. São 20: os 12 anteriores mais Neon, Pôr do sol, Blockbuster, Tropical, Fosco, VHS, Noir e Negativo.
  - **Intensidade** (10–100%, passo 5): multiplica os valores numéricos do estilo pelo fator e liga as opções (P&B, sépia, negativo) a partir de 50%.
    - `estiloAtivoAtual` reconhece o estilo e a intensidade aplicados comparando com cada combinação.
    - Mexer à mão num ajuste do estilo o transforma em "personalizado".
- **Negativo (aba Efeitos):** `invert(1)` na prévia e `negate` na exportação, na mesma posição da cadeia de cor (depois da sépia, antes da nitidez).
- **Moldura (aba Quadro):**
  - espessura de 0 a 20, cada lado com `largura × espessura / 200`, em 6 cores;
  - desenhada por cima das beiradas, depois do recorte e da resolução e antes do texto;
  - prévia com borda em `cqw` (container `inline-size`), exportação com `drawbox` e captura de frame com 4 retângulos.
- **Texto: alinhamento e opacidade.** Esquerda, centro ou direita, com margem de 5% da largura. A opacidade (10–100%) vale para letra, sombra e fundo (`fontcolor=0xRRGGBB@a`).
- **Equalizador (aba Áudio, só na exportação):** graves e agudos de −12 a +12 dB (`bass=g` / `treble=g`), aplicados antes do volume.
- **Prévia leve:**
  - temperatura, tonalidade, desbotar, granulação e linhas são camadas com `mix-blend-mode` sobre o `<video>`, compostas pela GPU sem reprocessar quadros;
  - a granulação é uma textura de 160 px gerada uma vez e animada só com `transform`;
  - o fundo desfocado é um `<canvas>` de 64×36 redesenhado no máximo 2 vezes por segundo, ao pausar e ao buscar;
  - "Capturar frame" também aplica esses efeitos e o encaixe.
- **Desempenho:** o envio em partes de 16 MB acontece sob demanda ao exportar (com throttle no progresso), sem travar o navegador enquanto você edita vídeos grandes.

---

## 3. Exportação, data/horário e Google Fotos

```
POST /api/v1/editor-video/sessoes/envio (ou /midia)
PUT  /api/v1/editor-video/sessoes/{id}/partes/{indice}  (16 MB cada, com retentativa)
POST /api/v1/editor-video/sessoes/{id}/concluir-envio   (valida vídeo + ffprobe)
POST /api/v1/editor-video/sessoes/{id}/exportar         (202 → fila editor_video)
                │
                ▼  ProcessarEdicaoVideoMessage (worker messenger-editor-video)
   ├─ Renderiza com FFmpeg (H.264 yuv420p + AAC + faststart + creation_time)
   ├─ Atualiza progresso real (0–100%) e clipe atual na sessão
   ├─ Aplica data/horário (AplicarMetadataArquivoService)
   ├─ Ingere via UploadManualService (categoria → pasta Syncthing + Google Fotos)
   └─ Remove o vídeo bruto temporário da sessão para liberar espaço em disco
```

- **Saída universal:** todo vídeo exportado sai em MP4 (`libx264` CRF 20 `veryfast`, `yuv420p`, dimensões pares, `aac` 160k, `+faststart`), compatível com WhatsApp, iPhone e Google Fotos.
- **Permissão:** `editor_video` (`FuncionalidadeSistema::EditorVideo`). O envio automático ao Google Fotos respeita a permissão `google_fotos` e o álbum vinculado à categoria.
- **Temporários:** ficam em `{armazenamento}/.uploads_em_andamento/editor_video/` (fora da sincronização do Syncthing) e sessões abandonadas são limpas após 24 h.

---

## 4. Código

- **Backend:** `EditorVideoController`, `GerenciarSessaoEditorVideoService`, `SolicitarExportacaoVideoService`, `ProcessarEdicaoVideoService`, `RenderizadorFfmpegVideoClient`, `ArmazemSessoesEditorVideoClient`, `MontadorFiltroFfmpegVideo`, `RegrasEditorVideo`, `ProcessarEdicaoVideoMessage` / `Handler`.
- **Frontend:** `web/features/editor-video/`: `EditorVideo.tsx`, `api.ts`, `types.ts`, `hooks/{useEditorVideo,useBibliotecaVideosEditor}.ts`, `utils/{filtrosVideo,tempoVideo,envioVideoEmPartes,rotaEditorVideo}.ts`, `components/{ZonaAbrirVideo,ModalEscolherMidiaVideo,CabecalhoEditorVideo,PlayerPreviewVideo,TimelineCortesVideo,PainelAjustesVideo,ModalExportarVideo,CamadasEfeitoVideo,ControlesAjusteVideo,SecoesExtrasVideo}.tsx`.
