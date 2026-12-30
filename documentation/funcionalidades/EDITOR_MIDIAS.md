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
| Baixar no computador | num arquivo ZIP | renderizados na fila do servidor (destino `apenas_baixar`), **um de cada vez**, e baixados como arquivos separados (fora do ZIP, porque vídeos grandes não cabem nele) |

> **Queda de conexão:** na exportação de vídeos, chamadas que falham por falta de conexão (sem resposta, 502, 503 ou 504) são refeitas por até cerca de 9 minutos, com a etapa "Sem conexão, tentando de novo...". Se a resposta do pedido de exportação se perder, a tela confere a sessão antes de pedir de novo, para não exportar duas vezes. Uma queda mais longa marca o vídeo com erro, mas o servidor segue renderizando.

O modal exporta **só a mídia aberta** ("Só esta mídia", escolhida por padrão quando há uma foto ou vídeo aberto), **as selecionadas** ou **tudo**.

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

## Projetos salvos

O Editor de mídias trabalha com **projetos** guardados no servidor.

- `/editor-midias` lista os projetos do usuário (capa, contagem de fotos e vídeos, última edição). Cada cartão abre, renomeia ou apaga o projeto; **Novo projeto** abre `/editor-midias/novo`.
- Ao soltar o primeiro arquivo em `/editor-midias/novo`, o projeto é criado no banco e a rota passa a ser `/editor-midias/{uuid}` (sem recarregar a tela). Dá para renomear clicando no título.
- Cada foto e vídeo é enviado em partes de 8 MiB (`PUT .../itens/{item}/partes/{n}`, novas tentativas por parte) e concluído; a miniatura é enviada junto. Fotos até 512 MiB, vídeos até 4 GiB, no máximo 1.500 itens por projeto; o servidor sempre deixa 2 GiB livres.
- Ajustes, data, corte do vídeo e a versão limpa pelo pincel são salvos sozinhos (`PUT .../estado`, só o que mudou). O indicador no cabeçalho mostra **Tudo salvo**, **Salvando…**, **Enviando N · %** ou erro com **Tentar de novo**.
- Ao reabrir, as fotos são baixadas (original e versão limpa, quando existe) e os vídeos tocam direto do servidor. Exportar um vídeo restaurado usa `POST /editor-video/sessoes/projeto-midias`, que cria a sessão a partir do arquivo guardado.
- Remover uma mídia apaga o arquivo no servidor; apagar o projeto apaga tudo.
- Os arquivos ficam em `{MEDIA_STORAGE_PATH}/.editor_midias_projetos/{usuário}/{projeto}/`. O download usa `?token=` (só GET) para o `<video>` poder tocar.
- Tabelas: `projeto_editor_midias` e `item_projeto_editor_midias` (a segunda apaga em cascata com o projeto).
- Acesso: quem tem a permissão do Editor de Imagem ou do Editor de Vídeo; cada projeto só aparece para o dono.
- Uploads interrompidos ficam como "recebendo" e não aparecem ao reabrir (a tela avisa quantos); é preciso adicioná-los de novo.
