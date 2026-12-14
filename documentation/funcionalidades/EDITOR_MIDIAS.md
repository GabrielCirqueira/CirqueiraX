# Funcionalidade: Editor de mídias

Página `/editor-midias` (menu lateral, para quem tem `editor_imagem` ou `editor_video`; é o único item de edição do menu, e o cabeçalho traz os links para o Editor de Imagem e o Editor de Vídeo) que junta fotos e vídeos numa tela só: sobe tudo de uma vez, aplica o mesmo filtro em todos (ou só nos selecionados), ajusta cada mídia separadamente, corta vídeos e envia para uma categoria (Google Fotos). Não substitui as telas [Editor de Imagem](EDITOR_IMAGEM.md) e [Editor de Vídeo](EDITOR_VIDEO.md), que continuam como estão.

---

## 1. O que a tela faz

- **Entrada**: arrastar arquivos ou pastas, escolher fotos e vídeos, ou colar (Ctrl+V). Limites: 1.000 fotos e 20 vídeos por vez. O que não for foto nem vídeo, repetido ou sem permissão fica de fora com um aviso.
- **Criar imagem**: o botão abre o Editor de Imagem (tela em branco com formas), como antes.
- **Grade**: filtro **Tudo / Imagens / Vídeos** e menu **Selecionar** (tudo, todas as imagens, todos os vídeos, limpar). Ctrl ou Shift + clique também seleciona.
- **Ajustes em lote**: o painel da direita é o mesmo do Editor de Imagem. Vale para a mídia aberta; sem nenhuma aberta, para as selecionadas; sem seleção, para tudo (fotos e vídeos juntos).
- **Individual**: clicar numa foto abre o visualizador de fotos do lote. Clicar num vídeo abre o player com a prévia dos ajustes e o **corte** (início e fim, "Começar aqui", "Terminar aqui", "Vídeo inteiro"). A prévia repete só o trecho escolhido.
- **Data e horário**: o mesmo modal do lote de fotos, valendo para fotos e vídeos.
- **Exportar**: ver seção 3.

---

## 2. Ajustes que valem para foto e vídeo

Os ajustes em comum são: exposição, brilho, contraste, saturação, temperatura, tonalidade, matiz, nitidez, desfoque, vinheta, desbotar, granulação, preto e branco, sépia, inverter cores e moldura (espessura e cor). `web/features/editor-midias/utils/ajustesComuns.ts` converte do formato da imagem para o do vídeo.

Realces, sombras e opacidade existem só na foto e não são aplicados aos vídeos. Os demais ajustes do vídeo (proporção, rotação, zoom, volume, texto, velocidade e outros) continuam no Editor de Vídeo e ficam nos valores padrão aqui.

---

## 3. Exportação

| Destino | Fotos | Vídeos |
| :--- | :--- | :--- |
| Categoria (Google Fotos) | geradas no navegador e enviadas a `POST /api/v1/media-itens/edicoes`, 2 por vez | enviados em partes de 16 MB à sessão do editor de vídeo e renderizados na fila do servidor, **um de cada vez** |
| ZIP | sim | não entram (vídeos grandes não cabem no ZIP) |

Como no restante do sistema, o Google Fotos depende da **categoria**: se ela tem álbum vinculado e o dono tem a permissão `google_fotos`, a mídia sobe sozinha com a data do cartão. O vídeo sai com o corte (um trecho) e os ajustes comuns; o progresso de cada um (envio, fila, renderização) aparece no modal.

---

## 4. Limites desta primeira versão

- **Desfazer/refazer** (Ctrl+Z / Ctrl+Y) vale só para as fotos.
- O vídeo tem **um** corte; para vários cortes no mesmo vídeo, use o Editor de Vídeo.
- A prévia do vídeo usa o decodificador do navegador (não mostra HDR como o Editor de Vídeo).
- Falhas de vídeo na exportação não têm botão "tentar de novo": selecione só os que falharam e exporte outra vez.

---

## 5. Arquivos

- `web/features/editor-midias/EditorMidias.tsx` (página)
- `hooks/useLoteVideos.ts`, `hooks/useExportacaoVideos.ts`
- `components/` (`GradeMidias`, `CartaoVideoLote`, `VisualizadorVideoLote`, `ModalExportarMidias`, `CabecalhoMidias`, `AreaSoltarMidias`)
- `utils/ajustesComuns.ts`, `utils/leituraVideo.ts`
- Reaproveita `useLoteImagens`, `useExportacaoLote`, `PainelAjustesImagem` e `VisualizadorFotoLote` do Editor de Imagem e a API de sessões do Editor de Vídeo.

## Ordem na distribuição de horários

A janela **Data e horário** (Editor de mídias, editor de imagens em lote e Enviar arquivos) mostra, na prévia, **todas** as mídias com miniatura. Em "Distribuir horários", dá para mudar a ordem arrastando a linha ou usando os botões de início, subir, descer e fim (no celular, só os botões). A ordem passa a constar como **Do meu jeito** e é ela que recebe os horários ao clicar em Aplicar.

## Melhorar e limpar manchas (fotos)

Vale no Editor de mídias e no editor de imagens em lote. Tudo roda no navegador, sem IA.

- **Melhorar foto / Melhorar N fotos** (topo do painel de ajustes): analisa cada foto (`melhoriaAutomatica.ts`) e define exposição, contraste, sombras, realces, saturação, temperatura, tonalidade, nitidez e **suavizar ruído**. Vale para a foto aberta, a seleção ou todas; é um passo só no Ctrl+Z, e os controles continuam editáveis.
- **Limpar manchas** (com a foto aberta): um pincel cobre a sujeira, que é preenchida com um trecho vizinho (`limpezaManchas.ts`), corrigindo a luz pela borda. O pincel precisa cobrir a mancha inteira. A cópia vem de perto e evita trechos de cor diferente; **Copiar daqui** (ou Alt+clique) deixa escolher o pedaço limpo. **Desfazer limpeza** volta ao arquivo original.
- A foto limpa é regravada (JPEG 95 ou PNG), então os metadados da câmera, fora a data, não são mantidos.
- Vídeos não recebem essas duas opções.
