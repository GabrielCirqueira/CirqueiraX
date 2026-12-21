# Melhorias — M261 a M280

> Detalhamento das melhorias **M261–M280**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 280 — Extensão TrackX Registra Músicas do YouTube Normal

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: músicas ouvidas no YouTube normal (`www.youtube.com`) não eram capturadas, só as do YouTube Music.
- **Causa**: a extensão só estava ativa em `music.youtube.com`.
- **Solução**: a extensão (1.7.0) também lê `www.youtube.com`. Como lá toca qualquer vídeo, só registra os da categoria **Música** do YouTube e ignora Shorts; no popup, a opção "Registrar também vídeos que não são música" libera todos. Capa pela miniatura do vídeo; o servidor não mudou.
- **Validação**: página simulada do YouTube no Chromium com player e API da extensão simulados: música → 1 evento (título, canal e capa certos); vídeo "Entertainment" → 0; mesma opção ligada → 1; Shorts → 0. JS e manifest válidos.
- **Não testado**: na extensão carregada no Chrome de verdade, em vídeos reais (se o YouTube marca como Música cada vídeo "slowed + reverb" que você ouve) e se o servidor mostra bem faixas que não vieram do YouTube Music. Vídeo de música enviado como outra categoria só entra com a opção ligada.
- **Limites**: precisa baixar e recarregar o pacote novo; não lê o app do YouTube no celular nem `m.youtube.com`.
- **Arquivos**: `extensao/youtube-music/` (manifest, pagina, conteudo, fundo, popup), textos em `web/features/`, `YOUTUBE_MUSIC.md`.

---

### ✅ Melhoria 279 — Azure DevOps: Recentes Quebrando com Título Longo

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: na página do Azure, os "Recentes" mostravam o título inteiro do item e quebravam o layout.
- **Causa**: o botão dentro de cada chip não encolhia, então o texto longo esticava o chip além do limite e o corte com "…" nunca acontecia.
- **Solução**: cada chip tem largura máxima de 260 px (toda a largura no celular), o botão e o texto podem encolher, e o título completo aparece na dica ao passar o mouse.
- **Validação**: no Chromium, 3 títulos de ~150 caracteres e 1 curto: chips de 260 px em tela de 900 px e de 340 px em 380 px, sem rolagem horizontal. Não testado com a página real do Azure.
- **Arquivos**: `web/features/azure-devops/components/BuscaItemAzureDevops.tsx`.

---

### ✅ Melhoria 278 — Novos Nomes dos Sistemas Externos

- **Status**: Concluído
- **Data**: 17 de dezembro de 2026
- **Pedido**: os sistemas externos, menos MixerX e Lyrix, ganharem nomes curtos em inglês terminados em X, trocados também nos próprios programas.
- **Solução**: CirqueiraX Shot → **SnapX**, ClipV → **StashX**, Agente de prints → **BeamX**, extensão do YouTube Music → **TrackX**, YT Music Spotify Skin → **SkinX**. Trocados nas janelas, menus, atalho de teclado, notificação, applet, extensões (1.6.2 e 0.10.2; SnapX e StashX 1.1.0), instaladores, guias, página de Serviços externos (com a letra X em destaque), nomes dos pacotes de download e docs. Atalhos já criados com o nome antigo são reconhecidos na reinstalação.
- **Validação**: Python, JS e shell dos programas compilam; tsc e Biome da página; página no Chromium.
- **Não testado**: instalação real do SnapX e do StashX com atalhos antigos, o applet no Cinnamon e as extensões recarregadas no Chrome.
- **Limites**: pastas, comandos (`cirqueirashot`, `clipv`), D-Bus e serviços do agente mantêm o nome antigo; o repositório do MixerX não foi tocado. Quem já tem o programa vê o novo nome ao rodar `install.sh` de novo.
- **Arquivos**: `cirqueirashot/`, `clipv/`, `extensao/`, `.tooling/frontend/vite.config.js`, `web/features/servicos-externos/`, docs.

---

### ✅ Melhoria 277 — Ícones do Ecossistema e Nova Página de Serviços Externos

- **Status**: Concluído
- **Data**: 17 de dezembro de 2026
- **Pedido**: trocar o ícone de cada sistema externo pelo do guia de branding, deixar o design coerente e refazer a página de Serviços externos em grade, com logos, descrição melhor e o MixerX com link para as versões do GitHub.
- **Solução**:
  - ícones do branding aplicados: extensões (PNGs 16–128; versões 1.6.1 e 0.10.1), Shot e ClipV (1.0.1; ClipV com ícone simbólico na barra do Cinnamon), applet do Lyrix, pasta `agente/icones/`;
  - nome escrito "CirqueiraX Shot" e "Clip**V**" (V em verde-água), "CirqueiraX" com maiúsculas nos temas e guias;
  - página em grade de cartões com logo, grupos Programas e Extensões, janela de **Detalhes** com as abas de antes; MixerX novo (v1.2.2, Windows e Linux, download em `github.com/GabrielCirqueira/mixerX/releases`);
  - `BRANDING.md` atualizado (ícones aplicados, MixerX não fala com o servidor).
- **Validação**: página no Chromium (10 cartões, nenhuma imagem quebrada, link do MixerX correto, janela abre e fecha, sem erros de console); tsc e Biome sem erros novos; Python dos dois programas compila.
- **Não testado**: Shot e ClipV abertos de verdade (só compilação), applets no Cinnamon, o texto de instalação do MixerX em máquina real (nomes dos arquivos da release são os do resumo enviado), tema escuro da página e o celular só por captura.
- **Limites**: login e rodapé do MixerX ainda usam "cirqueiraX"; o MixerX é outro repositório, então o ícone dele não foi mexido.
- **Arquivos**: `web/features/servicos-externos/`, `public/servicos/`, `cirqueirashot/`, `clipv/`, `letra-painel/adaptadores/cinnamon/`, `extensao/`, `agente/icones/`, `documentation/branding/BRANDING.md`.

---

### ✅ Melhoria 276 — Editor de Mídias com Projetos Salvos no Servidor

- **Status**: Concluído
- **Data**: 16 de dezembro de 2026
- **Pedido**: ao soltar arquivos no Editor de mídias nada era salvo; recarregar a tela perdia tudo. Pediu que o envio já crie registro no banco, que a rota passe a usar o UUID do projeto, que toda edição seja salva e que a tela de entrada liste os projetos anteriores.
- **Causa**: o lote vivia só na memória do navegador.
- **Solução**:
  - `/editor-midias` agora é a **lista de projetos** (capa em colagem, contagem, "editado há…", renomear, apagar, **Novo projeto**); o editor abre em `/editor-midias/{uuid}`;
  - ao soltar o primeiro arquivo em `/editor-midias/novo` o projeto é criado no banco e a rota troca para o UUID, sem recarregar;
  - cada foto e vídeo é enviado ao servidor em partes de 8 MiB (retomando por parte, com novas tentativas); a miniatura também é enviada;
  - ajustes, data, corte do vídeo e a foto limpa com o pincel são salvos sozinhos (só o que mudou, após ~1,5 s), com o indicador **Tudo salvo / Salvando / Enviando N · %** e o botão "Tentar de novo" em caso de erro;
  - tirar uma mídia do projeto apaga o arquivo no servidor; apagar o projeto apaga tudo;
  - ao reabrir, as fotos são baixadas (original e versão limpa) e os vídeos passam a ser vistos direto do servidor; exportar um vídeo restaurado usa o arquivo guardado, sem enviar de novo;
  - o aviso de "sair da página" só aparece enquanto há envio pendente.
- **Validação**: no Chromium, com a API simulada: lista vazia, "Novo projeto" não cria nada até soltar arquivos, 2 fotos + 1 vídeo criam um único projeto e a rota vira o UUID, bytes recebidos com o mesmo tamanho dos originais, miniaturas enviadas, brilho salvo nos 3 itens, renomear salvo, página recarregada restaura 2 fotos, 1 vídeo, ajustes e título sem reenviar nada, remover uma mídia apaga no servidor, apagar o projeto volta à lista vazia, sem erros de página. Backend chamado por HTTP contra um banco SQLite descartável: 28 verificações (permissão, projeto de outro usuário, partes fora de ordem, concluir incompleto, download idêntico, miniatura, versão editada, estado, ordem, contagens, limite de 4 GiB, exclusão em cascata). Esse teste achou dois erros que foram corrigidos antes de publicar: consultas por UUID que não casavam com a coluna binária e o nome da coluna `projeto_uuid` fora da entidade. phpstan, `lint:container` e Biome/tsc sem erros novos.
- **Não testado**: a migração no MySQL de produção antes do deploy (o SQL foi comparado com o que o Doctrine gera), vídeos grandes de verdade, conexão instável no celular e a limpeza de manchas salva em projeto real.
- **Limites**: vídeos ficam guardados no disco do servidor (até 4 GiB cada; 2 GiB livres são sempre reservados); reabrir baixa as fotos para a memória do navegador; envios interrompidos viram "não terminaram" e precisam ser adicionados de novo; ao colocar mídia no projeto de outra pessoa, não há compartilhamento.
- **Arquivos**:
  - backend: `src/Controller/EditorMidias/`, `src/Service/EditorMidias/`, `src/Entity/{Projeto,ItemProjeto}EditorMidias.php`, `src/Repository/`, `src/Serializer/ProjetoEditorMidiasSerializer.php`, `src/Infra/Storage/ArmazenamentoProjetoMidiasClient.php`, `migrations/Version20261216123000.php`, rota `POST /editor-video/sessoes/projeto-midias`;
  - front: `web/features/editor-midias/` (`ProjetosMidias.tsx`, `api.ts`, `hooks/useProjetoMidias.ts`, `hooks/useProjetosMidias.ts`, `utils/envioItemProjeto.ts`, `utils/estadoProjeto.ts`), `web/App.tsx`, `useLoteImagens.ts`, `useLoteVideos.ts`, `useExportacaoVideos.ts`.

---

### ✅ Melhoria 275 — Lyrix: Ajuste de Sincronia até 60 s

- **Status**: Concluído
- **Data**: 14 de dezembro de 2026
- **Pedido**: "Evidências" estava uns 15 s atrasada e o ajuste parava em 10 s.
- **Causa**: o ajuste por música era limitado a ±10 s.
- **Solução**: limite de ±60 s e botões **Atrasar 5 s** / **Adiantar 5 s** no menu. Versão 1.7.3.
- **Validação**: o limite foi conferido em Python (15 s aceito; 90 s vira 60 s) e a sintaxe do applet com `node --check`. Os botões não foram vistos no Cinnamon nem no computador do pedido; não foi verificado por que a letra dessa música está deslocada.
- **Arquivos**: `letra-painel/core/preferencias.py`, `applet.js`, `VERSAO`, `metadata.json`.

---

### ✅ Melhoria 274 — Pincel de Limpar Manchas Misturava Objetos na Parede

- **Status**: Concluído
- **Data**: 14 de dezembro de 2026
- **Pedido**: ao passar o pincel na parede de uma foto com monitor, os lugares pintados ficavam com pedaços do monitor.
- **Causa**: o traço inteiro era preenchido com um único bloco grande copiado de outro ponto, que podia conter o monitor; a correção de luz ainda puxava a cor de objetos na borda.
- **Solução**: o traço é tratado em trechos curtos, a cópia vem de perto e recusa trechos com cor diferente da superfície; objetos na borda não "vazam". Novo botão **Copiar daqui** (ou Alt+clique) para escolher o pedaço limpo, com **Voltar ao automático**. Pincel inicial menor.
- **Validação**: parede sintética com seis manchas ao lado de um monitor: saíram todas, sem tocar o monitor; no editor em lote (Chromium), "Copiar daqui" limpou duas manchas. Não testado com a foto real do pedido nem no celular.
- **Arquivos**: `web/features/editor-imagem/utils/limpezaManchas.ts`, `web/features/editor-imagem/components/lote/DialogoLimpeza.tsx`.

---

### ✅ Melhoria 273 — Editor de Mídias: Foto Vertical Gigante na Grade

- **Status**: Concluído
- **Data**: 14 de dezembro de 2026
- **Pedido**: ao subir uma foto, ela ficava enorme no editor e só dava para ver o topo.
- **Causa**: nos cartões da grade a imagem, quando vertical, esticava o cartão (2.151 px numa tela de 768), e com uma mídia só o cartão ocupava a largura toda.
- **Solução**: a imagem passa a ser posicionada dentro do cartão 4:3 (inteira, sem cortar) e as colunas têm tamanho limitado (mínimo 140 px no celular, 220 px no computador), no Editor de mídias e no editor em lote, para fotos e vídeos.
- **Validação**: no Chromium, com uma imagem vertical de 1500×3200 no editor em lote, o cartão ficou com 241×180 e a foto aberta coube na tela (239×509). Não testado: o Editor de mídias, o editor individual (/editor-imagem) e o celular.
- **Arquivos**: `web/features/editor-imagem/components/lote/{CartaoFotoLote,GradeFotosLote}.tsx`, `web/features/editor-midias/components/{CartaoVideoLote,GradeMidias}.tsx`.

---

### ✅ Melhoria 272 — Editor de Fotos: Botão Melhorar e Pincel de Limpar Manchas

- **Status**: Concluído
- **Data**: 14 de dezembro de 2026
- **Pedido**: um ajuste, sem IA, que deixe a foto melhor (luz, cor) e limpe sujeira de parede, no editor de mídias e na edição em lote.
- **Solução**: botão **Melhorar** (ajustes calculados para cada foto), novo controle **Suavizar ruído** e pincel **Limpar manchas** com círculo do tamanho no cursor, desfazer e volta ao original.
- **Validação**: no Chromium, no editor em lote, "Melhorar" clareou uma imagem escura e amarelada e o pincel removeu duas manchas de uma parede sintética (sobrou uma marca muito leve; com o pincel menor que a mancha, sobra um resto). Não testado: fotos reais de parede, o Editor de mídias (usa os mesmos componentes), celular e fotos muito grandes. O tipo da checagem foi conferido só nos arquivos alterados (o projeto tem erros antigos em outras telas).
- **Arquivos**: `web/features/editor-imagem/{utils/melhoriaAutomatica.ts,utils/limpezaManchas.ts,components/lote/{BotaoMelhorar,DialogoLimpeza,VisualizadorFotoLote}.tsx,hooks,utils/processamentoImagem.ts}`, `web/features/editor-midias/EditorMidias.tsx`.

---

### ✅ Melhoria 271 — Distribuir Horários: Miniaturas e Ordem Manual das Mídias

- **Status**: Concluído
- **Data**: 13 de dezembro de 2026
- **Pedido**: ao distribuir horários não dava para saber qual mídia era qual, nem mover para o começo a que tinha ficado por último.
- **Solução**: a prévia da janela "Data e horário" mostra todas as mídias (antes só 8 nomes) com número e miniatura; dá para arrastar ou mover para o início, subir, descer e mandar para o fim, e os horários seguem essa ordem ("Do meu jeito"). Vale no Editor de mídias, no editor de imagens em lote e em Enviar arquivos.
- **Validação**: tipos e Biome; no Chromium, com 10 imagens de teste, "mover para o início" e arrastar mudaram a ordem e os horários aplicados seguiram a nova ordem. Não testado: vídeos, arrastar no celular e as três telas reais.
- **Arquivos**: `web/features/upload-manual/components/{ModalDataHorarioFila,ListaPreviaDataHorario,FilaEnvio}.tsx`, `web/features/editor-midias/EditorMidias.tsx`, `documentation/funcionalidades/EDITOR_MIDIAS.md`.

---

### ✅ Melhoria 270 — Google Fotos: Aviso de Conexão Caída e Reenvio em Lote das Falhas

- **Status**: Concluído
- **Data**: 11 de dezembro de 2026
- **Pedido**: a conexão com o Google Fotos cai de 7 em 7 dias sem o usuário perceber; as mídias enviadas nesse período ficam com erro e é preciso reenviar uma por uma.
- **Causa**: app OAuth em modo **Testing** no Google Cloud (o Google derruba o refresh token em 7 dias). O sistema só mostrava "Reconectar" dentro da página do Google Fotos, e cada falha pedia um clique.
- **Solução**:
  - **Aviso:** a cada 3 horas o sistema confere as contas; se o Google derrubou a conexão, o usuário recebe a notificação "Google Fotos desconectou" (uma a cada 2 dias até reconectar);
  - **Erro claro e sem retentativas inúteis:** com `invalid_grant`, o envio falha na hora com a mensagem "conexão expirou ou foi revogada" e não gasta as 3 tentativas;
  - **Reenvio em lote:** botão "Reenviar todas as falhas" no Histórico de Envios e `POST /api/v1/google-fotos/envios/reenviar-falhas`;
  - **Reenvio automático ao reconectar:** concluir a autorização reenfileira todas as falhas sozinho.
- **Fora do código**: para a conexão deixar de cair de 7 em 7 dias é preciso publicar o app OAuth no Google Cloud Console (Publish app / In production).
- **Arquivos**: `src/Service/GoogleFotos/{ReenviarFalhas,VerificarContas}GoogleFotosService.php` (novos), `GoogleFotosOAuthService`, `AutorizarContaGoogleFotosService`, `EnviarGoogleFotosMessageHandler`, `VerificarContasGoogleFotosMessage(Handler)`, `Schedule.php`, `EnviosGoogleFotosController`, `RegistroEnvioGoogleFotosRepository`, `web/features/google-fotos`.

---

### ✅ Melhoria 269 — Transcrição: Arquivos de Até 4 GB e Mídia Grande Apagada Depois de Transcrever

- **Status**: Concluído
- **Data**: 11 de dezembro de 2026
- **Pedido**: o limite de 2 GB barrava um vídeo de 3 GB; aumentar e conferir se a mídia é apagada depois da transcrição, principalmente as grandes.
- **Verificação**: vídeo já era apagado assim que o áudio (m4a) é extraído, mas ficava o m4a por 7 dias, e áudio enviado direto (sem extração) ficava inteiro por 7 dias.
- **Solução**: limite subiu para **4 GB** (validação do servidor, tela de envio, Nginx do host e do container, `upload_max_filesize` e `post_max_size` = 4100M). Quando a transcrição **conclui** e o arquivo original tinha 200 MB ou mais, o que sobrou da mídia é apagado na hora e a transcrição passa a constar como "áudio expirado" (o texto fica). Se a transcrição **falha**, a mídia é mantida até a expiração normal de 7 dias, para dar para reprocessar.
- **Arquivos**: `src/Service/Transcricao/TranscreverAudioService.php`, `src/DataObject/Transcricao/EnviarAudioTranscricaoDTO.php`, `web/features/transcricoes/{utils/arquivos.ts,components/AreaEnvioAudios.tsx}`, `devops/nginx/{prod,dev}.conf`, `devops/php/{nginx-internal.conf,php.dev.ini,php.prod.ini}`.

---

### ✅ Melhoria 268 — Letra na Barra Agora se Chama Lyrix (v1.7.2)

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: dar um nome em inglês ao "Letra na barra"; o usuário escolheu **Lyrix** e pediu a troca no pacote e na página.
- **Solução**: nome de exibição trocado no applet (`metadata.json`), no instalador (título, atalho de inicialização e dica de como adicionar o applet), no README do pacote, na descrição do comando, na página Serviços externos (que passou a ter a âncora `lyrix`), em Música > Gerenciar, nas mensagens de erro do token e nas docs vivas. O histórico das melhorias antigas manteve o nome da época.
- **Não mudou de propósito**: nomes internos (pasta `letra-painel`, UUID `letra-painel@cirqueirax`, comando `cirqueirax-letra`, rotas `/api/v1/letra-painel`, prefixo de token `cxlp_`), para o applet já instalado continuar sendo reconhecido na atualização.
- **Arquivos**: `letra-painel/{README.md,VERSAO,letra_painel.py,servico/instalar.sh,adaptadores/cinnamon/.../metadata.json}`, `src/Security/TokenLetraPainelAuthenticator.php`, `src/Exception/LetraPainel/LetraPainelException.php`, `web/features/{letra-painel,servicos-externos}`, docs.

---

### ✅ Melhoria 267 — Letra na Barra: Mostrar o Texto Quando a Letra Não Tem Tempo (v1.7.1)

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: opção 3 da conversa sobre "Garota Nota 100": para as músicas cuja letra existe só como texto (sem tempo), o applet deixar de dizer "sem letra" e mostrar o texto.
- **Solução**:
  - a barra mostra a etiqueta **só texto** (em vez de "sem letra"), e o status do menu passa a dizer "Só texto: sem tempo para acompanhar a música";
  - a dica do mouse traz as primeiras 14 linhas da letra (com pronúncia ou tradução conforme "Mostrar na barra") e avisa quantas restam;
  - a aba **Letra** do menu mostra o texto inteiro, rolável, no lugar da lista de linhas clicáveis, com o aviso "Letra sem tempo: ela não acompanha a música";
  - o applet não tenta adivinhar a linha atual (dividir pela duração da faixa mostraria a linha errada quase sempre);
  - serviço, XFCE, Waybar e Polybar também passam a mostrar "só texto"; a versão do pacote subiu para 1.7.1.
- **Validação**: núcleo Python testado com letra só texto (rótulo, 20 linhas, dica com "mais 6 linhas", modo pronúncia embaixo, letra sem texto útil e não encontrada continuam "sem letra"); applet rodando num Cinnamon de teste em contêiner: etiqueta "só texto" na barra, texto rolável na aba Letra, sem erros do Cinnamon, e a letra sincronizada normal continua com a lista de linhas clicáveis (sem regressão).
- **Não testado**: Linux Mint real, XFCE, Waybar e Polybar, e músicas com letra muito longa no menu real.
- **Arquivos**: `letra-painel/core/{quadro,servico,formatacao}.py`, `letra-painel/adaptadores/cinnamon/letra-painel@cirqueirax/{applet.js,stylesheet.css,metadata.json}`, `letra-painel/VERSAO`, `documentation/funcionalidades/LETRA_PAINEL.md`.

---

### ✅ Melhoria 266 — Letras: Preferir a Versão com Tempo e Refazer as Salvas Só com Texto

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: "Garota Nota 100" (MC Marcinho) aparecia como sem letra no applet apesar de ter no Spotify, e o mesmo acontecia com outras músicas.
- **Causa**: o servidor buscava primeiro a versão "exata" no LRCLIB e parava nela. Quando essa versão só tinha o texto, sem tempo, a letra era salva como `simples` e nunca mais procurada; o applet só mostra letra com tempo e dizia "sem letra", embora o LRCLIB tivesse versões sincronizadas (para essa música, pelo menos 8, uma delas com a mesma duração). Das 27 letras salvas só com texto, 15 tinham versão sincronizada compatível (±4 s).
- **Solução**:
  - `LrclibClient`: se a versão exata não for sincronizada, consulta também a busca e usa a versão sincronizada com duração compatível mais próxima; o texto simples só entra se não houver nenhuma. Instrumental exato continua valendo;
  - letras `simples` passam a ser procuradas de novo a cada 3 dias (quando a música toca), e só são trocadas se a nova versão for sincronizada; falha do LRCLIB não afeta a letra salva (`ProcurarVersaoComTempoService`);
  - comando `app:letras:melhorar-sem-tempo` refaz agora a busca de todas as letras salvas só com texto.
- **Validação**: php-cs-fixer e phpstan sem erros; o cliente real consultou o LRCLIB e devolveu letra sincronizada para "Garota Nota 100" (72 linhas), "Reflections", "Funk da antiga" e "Down", e manteve texto simples para "Change On Me" (não existe versão com tempo).
- **Não testado**: a troca automática a cada 3 dias com a música tocando, e a aparência no applet depois da troca.
- **Limites**: músicas que não têm versão sincronizada no LRCLIB (como "Change On Me", "Heritage" e "I'll Be Loving You", do Adam Marano) continuam sem letra com tempo; a letra do Spotify vem de um serviço fechado que não podemos consultar.
- **Arquivos**: `src/Infra/Lrclib/LrclibClient.php`, `src/Entity/LetraMusicaPronuncia.php`, `src/Enum/SituacaoLetraMusica.php`, `src/Repository/LetraMusicaPronunciaRepository.php`, `src/Service/Pronuncia/{ObterLetraMusicaPronunciaService,ProcurarVersaoComTempoService}.php`, `src/Command/MelhorarLetrasSemTempoCommand.php`, `documentation/funcionalidades/LETRAS_MUSICA.md`.

---

### ✅ Melhoria 265 — Menu Lateral: Dashboard e Serviços Externos como Ícones no Topo

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: tirar "Dashboard" da lista do menu lateral e pôr um ícone de casinha no topo levando para ele; fazer o mesmo com "Serviços externos"; no topo, onde havia o selo "Media" ao lado do nome CirqueiraX, tirar o selo e colocar os dois ícones.
- **Solução**:
  - o selo "Media" saiu; no lugar, ao lado do logo, ficam dois ícones: casinha (Dashboard) e quebra-cabeça (Serviços externos), com dica ao passar o mouse e destaque quando a página está aberta;
  - os dois itens saíram da lista "Navegação";
  - o ícone do Dashboard só aparece para quem tem a permissão `dashboard`; o de Serviços externos aparece para todos.
- **Validação**: tsc e Biome sem erros no arquivo; menu renderizado no Chromium com perfil de administrador (dois ícones com os links certos, sem "Media", sem os itens na lista, ícone de Serviços externos marcado na rota dele).
- **Não testado**: o menu no celular (com o botão de fechar ao lado dos ícones) e com usuários sem a permissão do Dashboard.
- **Arquivos**: `web/layouts/Sidebar.tsx`.

---

### ✅ Melhoria 264 — Central de Mídias Única: Mídias, Enviar Arquivos e Prints

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: juntar Central de Mídias, Upload Manual e Prints & Capturas numa página só e deixar uma única opção no menu lateral.
- **Solução**:
  - as três telas passaram a dividir uma barra de abas (**Mídias**, **Enviar arquivos** e **Prints & Capturas**) no topo da Central de Mídias; cada aba aparece só para quem tem a permissão correspondente (`central_midias`, `upload_manual`, `prints`), e com uma permissão só a barra não aparece;
  - nada foi removido: as telas continuam completas e as rotas `/central-midias`, `/todas-midias`, `/upload-manual` e `/prints` seguem funcionando (links e favoritos antigos não quebram), agora dentro de um layout comum (`LayoutCentralMidias`);
  - no menu lateral saíram "Upload Manual" e "Prints & Capturas"; "Central de Mídias" aparece para quem tem qualquer uma das três permissões e fica marcada em qualquer aba;
  - o título do cabeçalho passou a ser "Central de Mídias" nas três telas.
- **Validação**: tsc e Biome sem erros nos arquivos alterados (os avisos que sobram são antigos, em `Header.tsx` e `ModalVisualizarMidiaCentral.tsx`); barra de abas renderizada no Chromium com perfil de administrador (3 abas, clique em "Enviar arquivos" trocou o conteúdo e marcou a aba), perfil parcial (2 abas) e perfil com uma permissão só (sem barra).
- **Não testado**: as três telas reais dentro do novo layout no navegador, e o menu lateral com usuários reais de permissões parciais.
- **Arquivos**: `web/features/central-midias/components/LayoutCentralMidias.tsx` (novo), `web/App.tsx`, `web/layouts/{Sidebar,Header}.tsx`.

---

### ✅ Melhoria 263 — Editor de Mídias: Editores de Imagem e Vídeo como Links Internos

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: tirar "Editor de Imagem" e "Editor de Vídeo" do menu lateral, sem apagar as telas, e deixá-los como links dentro do Editor de mídias.
- **Solução**:
  - os dois itens saíram do menu lateral; as rotas `/editor-imagem` e `/editor-video` continuam funcionando;
  - o cabeçalho do Editor de mídias ganhou os links **Editor de imagem** e **Editor de vídeo**, cada um só para quem tem a permissão correspondente;
  - o item "Editor de mídias" do menu fica marcado também quando o usuário está numa das duas telas antigas.
- **Validação**: tsc e Biome sem erros nos arquivos alterados.
- **Não testado**: o menu lateral com usuários de permissões parciais e a navegação no navegador.
- **Arquivos**: `web/layouts/Sidebar.tsx`, `web/features/editor-midias/` (`CabecalhoMidias`, `EditorMidias`, `utils/rotas.ts`).

---

### ✅ Melhoria 262 — Editor de Mídias: fotos e vídeos na mesma tela

- **Status**: Concluído
- **Data**: 10 de dezembro de 2026
- **Pedido**: juntar as telas de editor de imagem e de vídeo numa página só: subir fotos e vídeos juntos, ter o botão de criar imagem com formas, aplicar um filtro em tudo de uma vez, ajustar e cortar cada mídia separadamente e enviar ao Google Fotos, com seleção por tipo ("todas as imagens", "todos os vídeos").
- **Solução**:
  - página `/editor-midias` ("Editor de mídias" no menu, visível a quem tem `editor_imagem` ou `editor_video`); `/editor-imagem` e `/editor-video` continuam como estão;
  - área de soltar para fotos e vídeos juntos (e pastas, e Ctrl+V), botão **Criar imagem** que abre o editor de formas, grade com filtro Tudo/Imagens/Vídeos e menu **Selecionar** (tudo, todas as imagens, todos os vídeos);
  - painel de ajustes único que vale para a mídia aberta, para a seleção ou para tudo; os ajustes comuns (cor, luz, efeitos, moldura) são convertidos para o formato do vídeo (`utils/ajustesComuns.ts`);
  - foto individual no visualizador do lote; vídeo individual com player, prévia dos ajustes e corte de início e fim;
  - exportação para uma categoria (Google Fotos): fotos geradas no navegador, vídeos enviados em partes e renderizados na fila do servidor, um por vez, com progresso por item; ZIP só para imagens.
- **Validação**: tsc e Biome sem erros nos arquivos novos (os dois avisos de `Header.tsx` já existiam); build de produção; página renderizada no Chromium com 2 fotos, 1 vídeo WebM e 1 arquivo de texto (o texto ficou de fora, o cabeçalho contou "2 imagens · 1 vídeos"); "todos os vídeos" selecionou só o vídeo; brilho +20 aplicado em tudo marcou as 3 mídias; corte de 1 s a 6 s no vídeo e selo de corte no cartão; exportação com API simulada: foto em `/media-itens/edicoes` e vídeo em sessão → partes → concluir envio → exportar (trecho 2–6 s, destino `salvar_biblioteca`) → consulta até concluir.
- **Não testado**: exportação real de vídeo e envio ao Google Fotos em produção, vídeos em H.264/HEVC no navegador (o Chromium de teste só abriu WebM), vídeos grandes, e o menu lateral com usuários de permissões parciais.
- **Limites**: desfazer vale só para fotos; um corte por vídeo; sem "tentar de novo" para vídeo com erro; ajustes exclusivos do vídeo (proporção, rotação, texto, áudio) continuam no Editor de Vídeo.
- **Arquivos**:
  - `web/features/editor-midias/` (novo), `web/App.tsx`, `web/layouts/{Sidebar,Header}.tsx`
  - `documentation/funcionalidades/EDITOR_MIDIAS.md`

---

### ✅ Melhoria 261 — Página Serviços Externos com Downloads e Guia de Instalação

- **Status**: Concluído
- **Data**: 9 de dezembro de 2026
- **Pedido**: criar uma página que liste e detalhe tudo o que o sistema oferece para o usuário instalar (extensões, script de letras do Spotify, agente e os dois programas novos enviados pelo usuário), com download de cada um e explicação de como funciona e como instalar.
- **Solução**:
  - página `/servicos-externos` (item "Serviços externos" no menu lateral, liberada para qualquer usuário logado) com um cartão por serviço: resumo, botão de download, e abas **Como funciona**, **Como instalar** (requisitos e passos com comandos copiáveis) e **Atualizar e remover**;
  - seis serviços: extensão CirqueiraX — YouTube Music, YT Music Spotify Skin, Letra na barra, Agente de prints, **CirqueiraX Shot** e **ClipV** (os dois últimos entraram no repositório nas pastas `cirqueirashot/` e `clipv/`, cada um com `VERSAO`);
  - seção "Sem nada para baixar aqui": histórico do YouTube Music feito pelo servidor e Syncthing;
  - o build do Vite passou a gerar `public/build/ferramentas/` (`cirqueirax-shot-<versão>.tar.gz`, `cirqueirax-clipv-<versão>.tar.gz` e `cirqueirax-agente-<versão>.zip`), sem `.env`, `.venv`, `__pycache__`, `.pyc` e logs; as versões vêm dos arquivos `VERSAO`, e os textos das extensões reaproveitam os já usados na página de música;
  - `librsvg2-common` entrou na lista de pacotes dos instaladores do Shot e do ClipV (sem ele o Shot não abre em instalações sem o carregador de SVG).
- **Validação**: build do front gerou os três pacotes e o conteúdo bate com as pastas do repositório; os instaladores do Shot e do ClipV rodaram a partir dos pacotes num Ubuntu 24.04 com tela virtual (ClipV gravou duas cópias no histórico; o Shot abriu a tela cheia; o instalador passou a instalar o carregador de SVG sozinho); página renderizada no Chromium com o tema escuro (aba "Como funciona"); tsc e Biome sem erros nos arquivos novos.
- **Não testado**: as abas "Como instalar" e "Atualizar e remover" no navegador, Linux Mint com Cinnamon (applet do ClipV e atalhos do Shot), os passos do agente no Windows, macOS e WSL2, e o download pelo site em produção.
- **Arquivos**:
  - `web/features/servicos-externos/` (novo), `web/App.tsx`, `web/layouts/{Sidebar,Header}.tsx`
  - `.tooling/frontend/vite.config.js`
  - `cirqueirashot/`, `clipv/`, `agente/VERSAO`
  - `documentation/funcionalidades/SERVICOS_EXTERNOS.md`
