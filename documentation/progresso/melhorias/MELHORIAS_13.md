# Melhorias — M241 a M260

> Detalhamento das melhorias **M241–M260**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 241 — Editor de Vídeo: Aba Estilos com Intensidade, Novos Estilos, Negativo, Moldura, Texto e Equalizador

- **Status**: Concluído
- **Data**: 3 de dezembro de 2026
- **Pedido**: tirar os "Estilos prontos" do topo da aba Cor, levando-os para outra seção ou para o fim da barra lateral, e adicionar mais ferramentas de edição.
- **Solução**:
  - **Aba Estilos**: virou o último item da barra de ferramentas. A aba Cor começa direto no ajuste fino.
    - 8 estilos novos: Neon, Pôr do sol, Blockbuster, Tropical, Fosco, VHS, Noir e Negativo (20 no total).
    - **Intensidade do estilo** (10–100%): suaviza o estilo escolhido. O editor reconhece o estilo e a intensidade aplicados, e a barra mostra um contador.
  - **Efeitos → Negativo**: inverte as cores (CSS `invert(1)` na prévia, `negate` na exportação).
  - **Quadro → Moldura**: borda colorida em 6 cores, com espessura de 0 a 20. A espessura de cada lado é uma fração da largura (`espessura/200`). Prévia com unidade `cqw`, exportação com `drawbox`. A captura de frame também desenha a moldura.
  - **Texto → Alinhamento** (esquerda, centro, direita) e **Opacidade** (10–100%). A opacidade também se aplica à sombra e ao fundo do texto.
  - **Áudio → Equalizador**: graves e agudos de −12 a +12 dB (`bass`/`treble`). Só no vídeo final, com aviso de que a prévia toca o som original.
  - Barra de ferramentas um pouco mais estreita no celular, para caberem os 7 itens.
- **Validação**: com tudo ligado no FFmpeg 8.1 (negativo, moldura, texto a 50% alinhado à esquerda, 9:16 com fundo desfocado, graves e agudos), o grafo montado pelo backend gerou o vídeo e o quadro conferiu. PHPStan, php-cs-fixer, Biome e tsc dos arquivos do editor sem erros.
- **Arquivos**:
  - backend:
    - `src/DataObject/EditorVideo/AjustesEdicaoVideoDTO.php`
    - `src/Domain/EditorVideo/{MontadorFiltroFfmpegVideo,RegrasEditorVideo}.php`
  - frontend:
    - `web/features/editor-video/components/AbaEstilosVideo.tsx` (novo)
    - `web/features/editor-video/components/{PainelAjustesVideo,BarraFerramentasVideo,SecoesExtrasVideo,PlayerPreviewVideo,ControlesAjusteVideo}.tsx`
    - `web/features/editor-video/utils/{filtrosVideo,capturaVideo}.ts`
    - `web/features/editor-video/hooks/useEditorVideo.ts`
    - `web/features/editor-video/types.ts`
  - documentação: `documentation/funcionalidades/EDITOR_VIDEO.md`

---

### ✅ Melhoria 242 — Downloads do YouTube: Runtime JavaScript (Deno) para o yt-dlp

- **Status**: Concluído
- **Data**: 3 de dezembro de 2026
- **Pedido**: o download de um vídeo do YouTube na Fila de Downloads falhava com "Requested format is not available".
- **Causa**: o yt-dlp precisa de um runtime JavaScript para resolver o desafio "n" do player do YouTube. A imagem de produção não tinha nenhum (`JS runtimes: none`). Sem o desafio resolvido, o YouTube só entregava os storyboards (imagens). Nenhum formato de vídeo casava com `--format`.
- **Solução**:
  - `deno` instalado nas imagens PHP de produção e de desenvolvimento.
  - O build confere com `deno --version`.
  - O yt-dlp detecta o Deno sozinho e usa o script de solução que já vem com o `yt-dlp[default]` / `ejs:github`.
- **Validação**: num container Alpine 3.24 descartável, com yt-dlp 2026.11.23, Deno e os mesmos cookies, o vídeo `6fJWgvZ8ANY` listou formatos até 1080p (H.264 + AAC). Sem o Deno, só apareciam os storyboards `sb0`–`sb3`.
- **Arquivos**: `devops/php/Dockerfile.prod`, `devops/php/Dockerfile`

---
