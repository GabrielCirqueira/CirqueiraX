# Funcionalidade: Editor de Vídeo

O **Editor de Vídeo** (`/editor-video`) permite abrir vídeos grandes (até 10 GB) do dispositivo ou da própria biblioteca do CirqueiraX, cortar ou picotar trechos na linha do tempo, aplicar ajustes básicos de cor, transformação, áudio e velocidade com prévia instantânea, escolher data e horário e salvar direto na categoria/Google Fotos.

---

## 1. Como abrir um vídeo

- **Enviar do dispositivo:** arrastar e soltar ou escolher arquivo (MP4, MOV, WebM, MKV, AVI, 3GP, M4V até 10 GB). A prévia abre na hora no navegador enquanto o envio em pedaços de 16 MB sobe em segundo plano.
- **Abrir da biblioteca:** botão **Abrir vídeo da biblioteca** na tela inicial ou no cabeçalho, ou pelo botão **Editar Vídeo** na Central de Mídias (`/editor-video?midia=<uuid>`).

---

## 2. Recursos de edição

- **Linha do tempo interativa:** arrastar alças de início/fim de cada trecho, mover o cursor, dividir no cursor (`S`), marcar início (`I`), marcar fim (`O`), adicionar ou duplicar trechos (até 30 trechos).
- **Modos de corte:**
  - **Unir em 1 vídeo:** remove o que ficou fora dos trechos e concatena o restante em um único MP4.
  - **Picotar clipes:** exporta cada trecho como um arquivo MP4 independente, com nome e horário opcionais por clipe (ou intervalo automático em minutos entre eles).
- **Prévia inteligente:** opção **Pular cortes** pula automaticamente as partes removidas durante a reprodução. Botão **Original** mostra o vídeo sem filtros enquanto pressionado.
- **Cor e efeitos:** presets rápidos (Original, Vívido, Cinema, Quente, Frio, Impacto, P&B, Sépia), sliders de Brilho, Contraste, Saturação, Exposição, Matiz e Nitidez, switches de Preto e Branco e Sépia.
- **Transformação, áudio e velocidade:** girar 90°/180°/270°, espelhar horizontal/vertical, volume (0% a 200%), mudo e velocidade (0,5× a 2×).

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
- **Frontend:** `web/features/editor-video/`: `EditorVideo.tsx`, `api.ts`, `types.ts`, `hooks/{useEditorVideo,useBibliotecaVideosEditor}.ts`, `utils/{filtrosVideo,tempoVideo,envioVideoEmPartes,rotaEditorVideo}.ts`, `components/{ZonaAbrirVideo,ModalEscolherMidiaVideo,CabecalhoEditorVideo,PlayerPreviewVideo,TimelineCortesVideo,PainelAjustesVideo,ModalExportarVideo}.tsx`.
