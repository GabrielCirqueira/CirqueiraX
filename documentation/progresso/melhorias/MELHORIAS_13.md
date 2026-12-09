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

### ✅ Melhoria 243 — Editor de Imagem: Aba Ajustes com Filtros, Estilos Prontos, Efeitos e Moldura

- **Status**: Concluído
- **Data**: 4 de dezembro de 2026
- **Pedido**: levar para o editor de fotos as melhorias do editor de vídeo: filtros como saturação, brilho, opacidade, contraste e outros.
- **Solução**:
  - Nova aba **Ajustes** no painel lateral, com um contador de ajustes ativos.
  - **Estilos prontos**: 25 estilos com miniaturas geradas da própria imagem. Entre eles, os novos Retrato, Paisagem, Comida e Dramático.
    - Controle de intensidade de 10% a 100%.
    - A aba reconhece o estilo aplicado; mexer à mão vira "personalizado".
  - **Controles**:
    - Luz: Exposição, Brilho, Contraste, Realces e Sombras.
    - Cor: Saturação, Temperatura, Tonalidade e Matiz.
    - Detalhes: Nitidez e Desfoque.
    - Efeitos: Vinheta, Desbotar, Granulação, P&B, Sépia e Negativo.
    - Imagem: Opacidade.
    - Moldura: espessura e cor.
  - **Segure p/ comparar** e **Restaurar** numa barra fixa no topo do painel. Clicar duas vezes no nome de um ajuste zera o valor.
  - O processamento de pixels roda no navegador (`utils/processamentoImagem.ts`), com tabelas por canal e matriz de cor, e fica em cache por imagem.
    - Durante o arraste, a prévia usa uma cópia de até 1280 px.
    - A resolução completa é calculada logo depois de soltar o controle.
  - Os ajustes entram no desfazer/refazer, em copiar, baixar, salvar na Central de Mídias, na miniatura do projeto e no projeto salvo (`estadoCena.ajustes`).
  - Valem para a foto e para as imagens coladas. Setas, formas e textos não mudam.
- **Validação**:
  - tsc e Biome sem erros no editor.
  - Montei o próprio `EditorImagem` isolado num Chromium (Playwright), com uma imagem sintética de 4000 × 3000. Testei:
    - abrir a imagem e a aba Ajustes;
    - aplicar o estilo Filme e baixar a intensidade pelo teclado;
    - Ctrl+Z, negativo e moldura;
    - segurar "comparar", que mostrou o pixel original exato;
    - baixar o PNG, que saiu em 4000 × 3000 com todos os efeitos.
  - Nenhum erro no console.
  - Salvar e abrir projeto não foi testado: o harness não tem backend.
- **Arquivos**:
  - `web/features/editor-imagem/components/PainelAjustesImagem.tsx` (novo)
  - `web/features/editor-imagem/utils/{ajustesImagem,processamentoImagem}.ts` (novos)
  - `web/features/editor-imagem/utils/{desenhoCanvas,exportacaoImagem,historicoAnotacoes,projetosImagem}.ts`
  - `web/features/editor-imagem/hooks/{useCanvasEditor,useEditorImagem,useEditorImagemApi,useExportacaoEdicao}.ts`
  - `web/features/editor-imagem/{EditorImagem.tsx,types.ts}`
  - `documentation/funcionalidades/EDITOR_IMAGEM.md`

---

### ✅ Melhoria 244 — Editor de Imagem: Ajustes Salvos e Edição de Várias Fotos com Exportação em ZIP ou para Categoria

- **Status**: Concluído
- **Data**: 4 de dezembro de 2026
- **Pedido**: salvar os ajustes para não repetir a mesma configuração; jogar várias fotos (ex.: 10) de uma vez, aplicar o ajuste salvo em todas, ajustar cada uma à mão, mudar data e hora (cada foto vem com a data de origem) e exportar tudo em ZIP ou para uma categoria do Google Fotos. Limite alto e só fotos passam.
- **Solução**:
  - **Meus ajustes** (aba Ajustes, no editor normal e no lote):
    - **Salvar atuais** guarda a configuração com um nome. Fica na conta, então vale em qualquer aparelho.
    - Cada item mostra miniatura da foto com o ajuste. Clicar aplica.
    - O menu de cada item tem trocar pelos ajustes atuais, renomear e apagar.
    - Backend: entidade `PresetAjusteImagem` (tabela `preset_ajuste_imagem`), rotas `GET/POST /api/v1/editor-imagem/presets-ajuste` e `PUT/DELETE …/{uuid}`, permissão `editor_imagem`, até 100 por usuário. O servidor só guarda chaves simples com número, sim/não ou cor.
  - **Várias fotos** (`/editor-imagem/lote`, botão no cabeçalho do editor):
    - Entrada por arrastar arquivos ou pastas, escolher arquivos ou pasta, ou Ctrl+V. Só fotos entram (JPG, PNG, WebP, GIF, BMP, AVIF, HEIC). Vídeos e outros arquivos ficam de fora com aviso, e repetidos são ignorados. Limite de 1000 fotos.
    - **Data de cada foto**: EXIF da câmera (`DateTimeOriginal`), senão a data no nome do arquivo, senão a data de modificação. O cartão mostra a data e a origem dela.
    - **Grade**: miniaturas com os ajustes, selo com o número de ajustes, seleção por caixa, Ctrl/Shift + clique e Ctrl+A.
      - **Aplicar ajustes**: meus ajustes, estilos prontos ou tirar tudo. Vale para as selecionadas ou, sem seleção, para todas.
      - **Data e horário** usa o mesmo modal do Upload Manual: mesma data, distribuir horários ou adiantar/atrasar.
    - **Uma foto**: clicar abre a foto grande com faixa de miniaturas, setas ← →, Esc para voltar e campo de data e hora com botão para voltar à data de origem.
      - **Copiar ajustes** desta foto para todas ou para as selecionadas.
    - O painel de ajustes ao lado avisa para quem os ajustes valem: esta foto, as selecionadas ou todas. Desfazer/refazer com Ctrl+Z/Ctrl+Y.
    - **Exportar**:
      - **ZIP**: arquivos em tamanho real, gerados um por vez em fluxo (`client-zip`). No Chrome, salva direto no arquivo escolhido. JPG sai com a data no EXIF (data, data original e fuso), e o ZIP também guarda a data. Foto sem ajuste e com a data de origem sai igual ao original.
      - **Categoria**: cada foto vai para `POST /api/v1/media-itens/edicoes` com `dataCaptura`, 2 por vez. Categoria com álbum sobe para o Google Fotos (com permissão `google_fotos`).
      - Barra de progresso, cancelar, lista de erros e **Tentar as com erro de novo**.
  - **Edição salva na Central de Mídias**:
    - Aceita `dataCaptura` (`DetectorDataCapturaService`, fonte `manual`).
    - Não é mais juntada a uma mídia "parecida" pelo hash visual (`IngestarMediaDTO::ignorarSemelhancaVisual`). Antes, uma foto só com filtro podia ser descartada como duplicada da original. Cópia byte a byte continua sendo reconhecida.
- **Validação**:
  - Frontend:
    - tsc e Biome sem erros novos; build completo do Vite ok.
    - Tela do lote isolada no Chromium (Playwright), com o servidor simulado. Foram 9 arquivos: 5 JPG com EXIF, um deles de 4000 × 3000, um print com data no nome, um PNG transparente, um .txt e um .mp4.
      - Entraram 7 fotos. As datas vieram do EXIF, do nome e da modificação.
      - Estilo Filme aplicado em todas. A foto_2 ajustada à mão e salva como "Meu teste". Esse ajuste aplicado em 2 selecionadas.
      - Mesma data para 2 fotos e data manual em outra.
      - Desfazer/refazer conferidos pelos valores de cada foto.
      - O ZIP saiu com 7 fotos em tamanho real, EXIF com a data certa (-03:00), data no ZIP e PNG ainda transparente.
      - Envio para categoria: 7 pedidos com `dataCaptura` e `categoriaId` certos.
      - Sem erros no console. Layout conferido também em 390 px de largura.
    - "Meus ajustes" no editor de uma imagem aplicou o ajuste salvo.
  - Backend, num container descartável com MySQL de teste:
    - `php -l`, rotas, mapeamento e a migration aplicada sem diferença para o mapeamento.
    - CRUD de ajustes salvos com limpeza de chaves inválidas, 404 e 422.
    - Metadados da edição com `dataCaptura`.
- **Arquivos**:
  - `src/Entity/PresetAjusteImagem.php`, `src/Repository/PresetAjusteImagemRepository.php`, `src/Controller/EditorImagem/PresetAjusteImagemController.php`, `src/Service/EditorImagem/PresetAjusteImagemService.php`, `src/Serializer/PresetAjusteImagemSerializer.php`, `src/DataObject/EditorImagem/SalvarPresetAjusteImagemDTO.php`, `src/Exception/EditorImagem/PresetAjusteImagemException.php`, `migrations/Version20261204120000.php` (novos)
  - `src/DataObject/{SalvarEdicaoImagemDTO,IngestarMediaDTO}.php`, `src/Service/MediaItem/SalvarEdicaoImagemService.php`, `src/Service/Ingestao/IngestarMediaService.php`
  - `web/features/editor-imagem/EditorImagemLote.tsx`, `components/lote/*`, `components/{SecaoMeusAjustes,OpcaoCategoria}.tsx`, `hooks/{useLoteImagens,useExportacaoLote,usePresetsAjuste,usePreviaFotoLote,useBitmapDoBlob}.ts`, `utils/{loteImagens,exifData}.ts` (novos)
  - `web/features/editor-imagem/{api.ts,types.ts}`, `components/{PainelAjustesImagem,CabecalhoEditor,ModalSalvarEdicao}.tsx`, `utils/{processamentoImagem,rotaEditor}.ts`, `web/App.tsx`
  - `web/features/upload-manual/components/ModalDataHorarioFila.tsx` (aceita qualquer item com id, nome e data)
  - `documentation/funcionalidades/EDITOR_IMAGEM.md`, `documentation/stack/FRONTEND.md`

---

### ✅ Melhoria 245 — Azure DevOps: Marcar Itens e Copiar ou Exportar Só os Marcados

- **Status**: Concluído
- **Data**: 4 de dezembro de 2026
- **Pedido**: ter uma caixa de seleção em cada item do Azure DevOps para marcar e copiar só os itens escolhidos.
- **Solução**:
  - Caixa de seleção em cada linha, na árvore e na lista, alinhada à esquerda. Marcar não abre o detalhe; clicar no resto da linha continua abrindo.
  - Shift + clique marca ou desmarca o intervalo entre o último item clicado e o atual, na ordem que aparece na tela.
  - **Todos** no topo da lista marca tudo o que passa pelos filtros (fica parcial quando só alguns estão marcados).
  - Com itens marcados: selo **N marcados** com botão para desmarcar, **Copiar tudo** vira **Copiar marcados** e o **Exportar** usa só os marcados. Todos os formatos (Markdown, texto, JSON, tabela, lista curta, CSV) funcionam.
  - Nova busca ou desconectar limpa a marcação.
- **Validação**:
  - tsc e Biome sem erros no módulo.
  - Página isolada no Chromium (Playwright) com árvore simulada de 6 itens:
    - marcar #300 e #302 e copiar em lista curta e JSON trouxe só os 2;
    - Shift + clique de #200 até #201 marcou 200, 300, 301 e 201;
    - Todos marcou 6 e desmarcou ao clicar de novo;
    - exportar CSV com 1 marcado gerou 1 linha;
    - clicar na linha abriu o detalhe sem marcar;
    - sem erros no console; layout conferido em 390 px.
- **Arquivos**:
  - `web/features/azure-devops/AzureDevops.tsx`
  - `web/features/azure-devops/components/{ArvoreItensAzureDevops,LinhaItemAzureDevops,MenuExportarAzureDevops}.tsx`
  - `documentation/funcionalidades/AZURE_DEVOPS.md`

---

### ✅ Melhoria 246 — Azure DevOps: Copiar Item com Filhos Respeita os Filtros

- **Status**: Concluído
- **Data**: 4 de dezembro de 2026
- **Pedido**: ao copiar um item e tudo abaixo dele com filtro ativo (ex.: só Tasks em Done), vinham também os itens de outros estados.
- **Causa**: o ícone de copiar da linha e o **Copiar com filhos** do detalhe usavam `listarSubarvore`, que pegava a subárvore inteira e ignorava os filtros de propósito.
- **Solução**:
  - `listarSubarvore` recebe os filtros: entram o item escolhido e só os descendentes que passam por todos os filtros (tipo, estado, pessoa, sprint, tag, texto, esconder concluídos).
  - A hierarquia da cópia continua certa: cada item fica abaixo do ancestral mais próximo que entrou.
  - Com filtro ativo, o menu de cópia diz "e os itens abaixo dele que passam pelos filtros". Sem filtro, continua copiando tudo abaixo.
- **Validação**:
  - tsc e Biome sem erros no módulo.
  - Página isolada no Chromium com árvore simulada (2 itens Done, 4 New):
    - filtro Done + copiar #200 pela linha trouxe #200 e #300, sem #301;
    - **Copiar com filhos** do #100 no detalhe trouxe #100, #300 e #302;
    - sem filtro, a cópia do #200 voltou a trazer #301;
    - os testes de marcação da M245 continuaram passando; sem erros no console.
- **Arquivos**:
  - `web/features/azure-devops/AzureDevops.tsx`
  - `web/features/azure-devops/utils/{arvore,exportacao}.ts`
  - `web/features/azure-devops/components/{ArvoreItensAzureDevops,LinhaItemAzureDevops,DetalheItemAzureDevops}.tsx`
  - `documentation/funcionalidades/AZURE_DEVOPS.md`

---

### ✅ Melhoria 247 — Livros em Áudio: Guia de Como Escrever um PDF para Ouvir

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: um guia, sem explicação técnica, de como o Livro para Áudio interpreta o PDF e como escrever um PDF para ele ler tudo com clareza. Um PDF com tabelas e caracteres estranhos ficou difícil de ouvir.
- **Solução**:
  - Novo `documentation/guias/GUIA_PDF_LIVRO_AUDIO.md`, escrito a partir das regras reais da extração (`MontarTextoNarracaoLivroService`, `LimpezaTextoPdfService`, índice de `utils/capitulos.ts`):
    - como o sistema lê o PDF (só texto selecionável, ordem por blocos e colunas, cabeçalho e rodapé repetidos em 3+ páginas, títulos 20% maiores, "Capítulo N", notas de letra pequena no pé da página, idioma);
    - tabela do que atrapalha a escuta (tabelas, símbolos, colunas, caixas, texto pequeno, imagens, links, siglas);
    - 27 regras de escrita, exemplos de antes e depois (tabela, símbolos, datas, fórmulas, código, listas);
    - como gerar o PDF no Word ou Google Docs e uma lista de conferência.
  - Link no índice (`documentation/README.md`) e em `funcionalidades/LIVROS_AUDIO.md`.
- **Validação**: conteúdo conferido contra o código da extração. Como a voz trata cada símbolo não foi testado; o guia diz para não usar símbolos.
- **Arquivos**:
  - `documentation/guias/GUIA_PDF_LIVRO_AUDIO.md` (novo)
  - `documentation/README.md`, `documentation/funcionalidades/LIVROS_AUDIO.md`

---

### ✅ Melhoria 248 — Letra da Música na Barra de Tarefas do Linux

- **Status**: Concluído (fases 1 a 4; GNOME e KDE ficam para depois)
- **Data**: 8 de dezembro de 2026
- **Pedido**: mostrar a linha da música na barra do Linux, com pronúncia e tradução, configurável por um menu; token por aparelho; tutorial de instalação no site; funcionar em barras diferentes; músicas em português também aparecem; escolher entre os 3 tipos de pronúncia.
- **Solução**:
  - Backend: tokens `cxlp_` (até 5), preferências na conta, rotas `/api/v1/letra-painel/*`, detector de idioma por linha.
  - `letra-painel/`: serviço em Python que lê o MPRIS (sem cota do Spotify), applet do Cinnamon, módulos para Waybar, Polybar e XFCE, instalador e desinstalador.
  - Site: seção em Música > Gerenciar (tutorial, tokens, configurações) e link na aba Tocando agora.
  - Migration `Version20261208123312`, gerada com `make doctrine-diff`.
- **Validação**:
  - API com requisições reais num MySQL descartável (token, limite, revogação, escopo, letra, idioma, preferências).
  - Serviço com player MPRIS simulado; instalar, atualizar e desinstalar num `HOME` temporário.
  - Seção do site no Chromium, em tela grande e de celular.
  - Não testado: applet num Cinnamon de verdade, XFCE, Waybar, Polybar, players reais, systemd de usuário e a tradução pela rota nova.
- **Documentação**: `funcionalidades/LETRA_PAINEL.md`, `planos/LETRA_BARRA_TAREFAS.md`.

---

### ✅ Melhoria 249 — Deploy de Produção Mais Rápido e Sem Segredos na Imagem

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: o deploy estava levando muito tempo; achar o motivo e melhorar o processo.
- **Causas** (deploy medido: 18 min):
  - o React era compilado no host (~170 s) e de novo dentro da imagem;
  - o `.dockerignore` ficava em `.tooling/docker/`, onde o Docker não o lê: o contexto tinha 661 MB, com `node_modules`, `.git`, `var/`, `.env` e chaves JWT indo para a imagem;
  - as extensões do PHP eram compiladas duas vezes;
  - o cache de build é apagado toda terça pelo cron `docker builder prune`.
- **Solução**:
  - `devops/php/Dockerfile.prod.dockerignore`; estágio `php-base` compartilhado; `composer dump-autoload --no-dev`;
  - `update.sh` e `deploy.sh` sem build no host; o `update.sh` sempre reconstrói a imagem (antes, um pull só de código podia reaproveitar a imagem antiga) e mostra o tempo total;
  - `deploy.sh` sem `--no-cache`; healthcheck com `start_interval`.
- **Validação**: imagem nova subiu com o bootstrap real e MySQL temporário, sem `.env` dentro (site, health, login, rotas, instalador). Imagem de 3,03 GB para 2,07 GB.
- **Observação**: a migration `Version20261110151341` falha num banco vazio (instalação do zero). Já existia e não foi alterada.
- **Arquivos**: `devops/php/{Dockerfile.prod,Dockerfile.prod.dockerignore}`, `devops/docker-compose.prod.yaml`, `scripts/{update,deploy}.sh`, `documentation/ops/DEPLOY.md`.


---

### ✅ Melhoria 250 — Letra na Barra: Token Conferido, Posição à Esquerda e Applet Novo

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: a letra não aparecia (só o título), o applet ficava no lugar errado e encolhia os aplicativos, e o applet e o instalador estavam feios.
- **Causa de só aparecer o título**: o servidor recusava (401) o token salvo no computador e a barra mostrava o título sem avisar. O instalador não pedia outro token quando o arquivo já existia.
- **Solução**:
  - `config` e instalador validam o formato do token, testam no servidor e pedem de novo se for recusado;
  - sem letra, a barra mostra o motivo;
  - instalador em 5 passos, que coloca o applet à esquerda do painel e o recarrega;
  - applet com largura fixa, capa, equalizador, troca de linha animada, progresso, menu em formato de player e configurações em abas;
  - pacote na versão 1.1.0.
- **Validação**: Cinnamon real num contêiner (Ubuntu 24.04, X virtual), com servidor e player simulados: instalação, posição, menu, pausa, token recusado, janela de configurações e colagem de token errado. Saídas do Waybar, XFCE e texto.
- **Não testado**: Linux Mint, Spotify de verdade, systemd de usuário, XFCE e Waybar reais, e os cliques do mouse na barra.
- **Arquivos**: `letra-painel/`, `web/features/letra-painel/`, `documentation/funcionalidades/LETRA_PAINEL.md`.

---

### ✅ Melhoria 251 — Letra na Barra: Visual "Karaokê + Próxima Linha"

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: implementar a especificação do visual escolhido nos rascunhos, com cada parte ligável nas configurações.
- **Solução**:
  - linha atual pintando de verde, próxima linha apagada, ícone do player, largura fixa e sem fundo;
  - português mostra a letra; inglês mostra a pronúncia (no lugar, embaixo ou desligada), linha por linha;
  - estados de busca, introdução, instrumental, pausa, sem letra e erro;
  - preferências novas no backend (com conversão das antigas), no applet, no menu e no site, com prévia ao vivo;
  - Waybar e XFCE com a mesma regra; pacote 1.2.0.
- **Validação**: Cinnamon real num contêiner (cada estado capturado), saídas do Waybar e XFCE, API com banco temporário e formulário no Chromium.
- **Não testado**: Linux Mint, Spotify de verdade, cliques e roda do mouse, uso de CPU, XFCE e Waybar reais.
- **Arquivos**: `letra-painel/`, `src/{Domain,Service}/LetraPainel/`, `web/features/letra-painel/`, `documentation/planos/LETRA_BARRA_KARAOKE.md`.

---

### ✅ Melhoria 252 — Letra na Barra: Menu de Player e Ajustes de Volta, com Mais Filtros

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: voltar com o menu personalizado e os ajustes removidos na M251 (tamanho da letra, tamanho do applet, largura e outros) e adicionar mais filtros, como a capa da música.
- **Solução**:
  - menu de player de volta, com as abas Letra, O que mostrar e Aparência;
  - voltaram tamanho da letra, largura em pixels, tradução, alternar, letreiro, duas linhas e outros idiomas;
  - novos liga/desliga e escolhas: capa, ícone, equalizador, barras de progresso, nome, tempo, botões na barra, fundo, negrito, cor, alinhamento, animação e tamanho da próxima linha;
  - mesmos controles no site, com a prévia acompanhando; pacote 1.3.0.
- **Validação**: Cinnamon real num contêiner (opções, menu e cliques de mouse), API com banco temporário e formulário no Chromium.
- **Não testado**: Linux Mint, Spotify de verdade, XFCE e Waybar reais.
- **Arquivos**: `letra-painel/`, `src/{Domain,DataObject}/LetraPainel/`, `web/features/letra-painel/`.

---

### ✅ Melhoria 253 — Letra na Barra: Ctrl + Clique, Avançar a Música e Fila de Reprodução

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: pausar com Ctrl + clique no applet, adiantar e retroceder pela barra de progresso e ver a fila de reprodução escolhendo a música.
- **Solução**:
  - Ctrl + clique pausa e continua;
  - barra de tempo do menu com clique e arraste, e linhas da letra clicáveis;
  - aba Fila com capa, nome e artista; escolher uma avança até ela;
  - rotas `fila` e `posicao` no servidor; pacote 1.4.0.
- **Validação**: Cinnamon real num contêiner com mouse (player e servidor falsos), cliente do Spotify com respostas simuladas e rotas com banco temporário.
- **Não testado**: Linux Mint, Spotify de verdade e a fila de uma conta real.
- **Arquivos**: `letra-painel/`, `src/{Controller,Service,DataObject}/`, `src/Infra/Spotify/SpotifyClient.php`.

---

### ✅ Melhoria 254 — Letra na Barra: Controle de Volume

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: configurar o volume do Spotify pelo applet.
- **Solução**: barra de volume com silenciar no menu e Ctrl + rodinha no applet, pelo mixer do Linux; pacote 1.5.0.
- **Validação**: Cinnamon num contêiner com servidor de som PulseAudio de verdade e dois programas tocando; só o "Spotify" mudou.
- **Não testado**: Linux Mint, Spotify de verdade e PipeWire.
- **Arquivos**: `letra-painel/core/volume.py`, applet do Cinnamon.

---

### ✅ Melhoria 255 — Letra na Barra: Escolher na Fila sem Ouvir as Músicas do Meio

- **Status**: Concluído
- **Data**: 8 de dezembro de 2026
- **Pedido**: ao escolher uma música da fila, não ouvir um pedaço de cada uma que vem antes.
- **Causa**: o applet mandava "próxima" várias vezes até chegar na escolhida.
- **Solução**:
  - ir direto pela playlist, álbum ou curtidas que está tocando (rota `fila/tocar`, exige Premium);
  - quando não der, pular com o player silenciado e devolver o som ao chegar; pacote 1.5.1.
- **Validação**: seis cenários do salto com PulseAudio de verdade e player simulado; chamadas ao Spotify com respostas simuladas.
- **Não testado**: Linux Mint e Spotify de verdade (inclusive com o modo aleatório).
- **Arquivos**: `letra-painel/core/{salto,comandos,volume}.py`, `src/{Controller,Service,DataObject}/LetraPainel/`, `src/Infra/Spotify/SpotifyClient.php`.

---

### ✅ Melhoria 256 — Letra na Barra: Fila Sem Trocar Sozinha, Botão de Pausa, Posição das Peças e Mais Opções

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: corrigir a música que trocava sozinha depois de escolher na fila; botão só de pausa no canto direito; escolher onde fica cada peça; mais opções nas abas.
- **Causa provável**: depois de ir direto para a música, o serviço esperava 4 s, relia a fila (que ainda podia estar desatualizada) e apertava "próxima" de novo.
- **Solução**:
  - depois de um pedido aceito pelo Spotify o serviço nunca mais aperta "próxima"; só espera até 6 s e avisa se não trocou; qualquer pulo tem limite de 45 s e é cancelado por Ctrl + clique, botões ou barra de tempo;
  - opção `botaoPausa` (botão só de pausa) e lado esquerdo ou direito para botões, pausa, capa, ícone, equalizador e tempo;
  - novas opções: ação do Ctrl + clique e do botão do meio, cantos do fundo, quantas músicas e capas na fila;
  - aba Posições no menu, opções no applet e na página do site com a prévia; pacote 1.6.0;
  - os botões da barra deixaram de ser escondidos e mostrados a cada atualização, o que fazia o segundo clique no mesmo lugar não valer.
- **Validação**: Cinnamon real num contêiner (menu, cliques, mouse, PulseAudio) com Spotify simulado em três modos (ida direta, ida lenta e recusa); nenhum clique fora da fila trocou música.
- **Não testado**: Spotify de verdade (não reproduzi o bug original), Linux Mint e a página do site no navegador.
- **Arquivos**: `letra-painel/`, `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php`, `web/features/letra-painel/`.

---

### ✅ Melhoria 257 — Letra na Barra: Peças do Lado Direito Fixas na Borda

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: o botão de pausa (e as outras peças do lado direito) devem ficar fixos na borda direita, sem acompanhar o fim da linha.
- **Causa**: todas as peças ficavam numa única fileira do tamanho do conteúdo; as da direita só vinham depois do texto.
- **Solução**: a letra ficou numa área que ocupa o espaço do meio, com as peças da esquerda e da direita nas pontas; o alinhamento escolhido vale só para a letra; pacote 1.6.1.
- **Validação**: Cinnamon real num contêiner; com linhas curtas e longas, e alinhamento esquerda, centro e direita, o fim do botão de pausa e do tempo não saiu do lugar.
- **Não testado**: Linux Mint.
- **Arquivos**: `letra-painel/adaptadores/cinnamon/letra-painel@cirqueirax/applet.js`.

---

### ✅ Melhoria 258 — Letra na Barra: Fila Rolada Não Pode Clicar nas Músicas Escondidas

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: ao clicar no volume ou em outra coisa acima da fila, a música trocava sozinha.
- **Causa**: ao rolar a fila, as músicas que saem de vista ficam só escondidas, mas continuam clicáveis por cima do volume e das abas; o clique caía nelas. Os registros do servidor mostraram um segundo pedido de tocar na fila poucos segundos depois do primeiro.
- **Solução**: só os itens inteiramente visíveis recebem clique, o clique só vale com o botão esquerdo pressionado e solto no mesmo item e com o mouse dentro da área da fila; a lista recalcula isso ao rolar e ao redesenhar; pacote 1.6.2.
- **Validação**: reproduzido no Cinnamon de um contêiner (fila de 20 músicas rolada até o fim: o clique no volume gerava um pedido de tocar); depois da correção nenhum item escondido responde, o volume e as abas funcionam, a roda do mouse só rola e o clique num item visível toca.
- **Não testado**: Linux Mint e Spotify de verdade.
- **Arquivos**: `letra-painel/adaptadores/cinnamon/letra-painel@cirqueirax/applet.js`.

---

### ✅ Melhoria 259 — Letra na Barra: Menu Alinhado à Esquerda do Applet

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: o menu abria centralizado no applet; deve abrir com a borda esquerda alinhada à do applet.
- **Causa**: o Cinnamon centraliza o menu no applet.
- **Solução**: o cálculo da posição do menu passou a usar a borda esquerda do applet, mantendo o ajuste para não sair da tela; pacote 1.6.3.
- **Validação**: Cinnamon num contêiner, com o applet largo (706 px) e normal (366 px) e nas cinco abas: antes o menu abria em x=198 com o applet em x=38; depois abre em x=38.
- **Não testado**: Linux Mint e applet perto da borda direita da tela.
- **Arquivos**: `letra-painel/adaptadores/cinnamon/letra-painel@cirqueirax/applet.js`.

---

### ✅ Melhoria 260 — Letra na Barra: Tradução Embaixo da Letra com Tamanho e Cor

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: em músicas em inglês, mostrar a tradução abaixo da letra original (a original em foco) e poder mudar tamanho e cor, porque as duas linhas pareciam iguais.
- **Solução**:
  - opção `traducaoAbaixo`, independente do modo escolhido; em painel baixo a original não é mais trocada pela tradução (vale também para o modo "Letra + tradução");
  - `tamanhoEmbaixo` e `corEmbaixo` para a linha de baixo (tradução ou pronúncia); automático: letra um pouco maior e linha de baixo de 9 px no mínimo;
  - botão e passo de tamanho na aba Mostrar do menu, opções na página do applet e na página do site, com prévia; pacote 1.7.0.
- **Validação**: Cinnamon num contêiner com servidor simulado: tradução embaixo ligada, tamanho 14 px, cor branca e cinza aplicados na linha de baixo; com painel de 24 px a original continua; checagem de tipos e estilo do site e do PHP.
- **Não testado**: Linux Mint e a página do site no navegador.
- **Arquivos**: `letra-painel/`, `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php`, `web/features/letra-painel/`.
