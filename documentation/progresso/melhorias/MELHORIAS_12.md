# Melhorias — M221 a M240

> Detalhamento das melhorias **M221–M240**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 221 — Inglês & Pronúncia: Letra da Música Tocando no Spotify com Pronúncia

- **Status**: Concluído
- **Data**: 25 de novembro de 2026
- **Pedido**: uma aba que mostra a música que está tocando no Spotify, acompanha o minuto exato e exibe a letra original com a pronúncia de cada linha.
- **Solução**:
  - Nova aba **Tocando agora** em `/pronuncia` (para todos com a permissão `pronuncia`; as abas Correções e Dicionário seguem só para administrador). A aba escolhida fica salva.
  - Letra sincronizada do **LRCLIB** (acervo aberto e gratuito, sem chave): busca exata por música, artista, álbum e duração; se falhar, busca pelo título sem sufixos ("- Remastered", "(feat. …)") com duração parecida. Fica salva por faixa em `letra_musica_pronuncia`; letra não encontrada é procurada de novo depois de 3 dias.
  - A pronúncia de cada linha é gerada na hora pelo motor (uma consulta ao dicionário para a letra toda), então correções aprovadas já valem nas letras.
  - Karaokê: a linha atual acende e fica centralizada; a posição é a do Spotify mais o tempo contado no navegador. Rolar a letra pausa o acompanhamento por 5 s, com botão "Voltar para a linha atual". Ajuste de sincronia de meio em meio segundo (salvo no navegador).
  - Consulta ao Spotify com folga para não estourar o limite do app: a cada 15 s tocando, 30 s parada, e logo depois do fim da faixa; nada enquanto a aba estiver em segundo plano; respeita o bloqueio já registrado.
  - Tradução da letra só quando pedida (botão **Tradução**): uma chamada em lote ao DeepL, linhas repetidas não gastam cota, e fica salva.
  - Clicar numa linha abre ouvir/devagar e o palavra por palavra com dicas. Avisos para Spotify desconectado, bloqueado, nada tocando, podcast, letra não encontrada, instrumental, letra sem tempo e letra que parece não estar em inglês.
- **Arquivos**: `src/Controller/Pronuncia/MusicaPronunciaController.php`, `src/Service/Pronuncia/{ObterTocandoAgoraPronunciaService,ObterLetraMusicaPronunciaService,TraduzirLetraMusicaService,GerarAnalisePronunciaService}.php`, `src/Infra/Lrclib/LrclibClient.php`, `src/Infra/DeepL/DeepLClient.php` (`traduzirLote`), `src/Domain/Pronuncia/{LeitorLetraMusica,NormalizadorTituloMusica}.php`, `src/Entity/LetraMusicaPronuncia.php`, `src/Repository/LetraMusicaPronunciaRepository.php`, `src/Enum/SituacaoLetraMusica.php`, `src/DataObject/Pronuncia/` (letra e tocando agora), `src/Interface/{BuscadorLetraMusicaInterface,TradutorTextoInterface}.php`, `migrations/Version20261125230754.php`, `web/features/pronuncia/` (novos: `components/{PainelMusicaTocando,LetraSincronizada,LinhaLetraItem,BarraTempoMusica}.tsx`, `hooks/useMusicaTocando.ts`)

---

### ✅ Melhoria 222 — Tocando Agora: Troca de Música Detectada em Segundos

- **Status**: Concluído
- **Data**: 25 de novembro de 2026
- **Problema**: ao trocar de música, a aba Tocando agora levava cerca de 20 s para perceber (consulta ao Spotify a cada 15 s). A letra em si chega em ~0,1 s pelo LRCLIB.
- **Solução**:
  - Ritmo de 5 s com a música tocando, decidido pelo servidor (`proximaConsultaMs`). Quando o "tocando agora" passa de 360 consultas na última hora (média de 6 por minuto), cai para 12 s, abaixo do ritmo que já causou bloqueio de ~20 h (≈10 por minuto durante uma hora).
  - Contagem em janela móvel de 60 minutos, minuto a minuto, em cache (`ControleLimiteSpotifyService::consultasNaUltimaHora`), para qualquer origem.
  - `ObterTocandoAgoraSpotifyService` guarda o resultado por 4 s por usuário: `/musica` e Inglês & Pronúncia abertas juntas dividem a consulta, com o progresso adiantado pelo tempo em cache.
  - Botão de atualizar no cartão da música e nova consulta ao voltar para a aba.
- **Arquivos**: `src/Service/Spotify/{ControleLimiteSpotifyService,ObterTocandoAgoraSpotifyService}.php`, `src/DataObject/Spotify/TocandoAgoraSpotifyDTO.php`, `src/Service/Pronuncia/ObterTocandoAgoraPronunciaService.php`, `src/DataObject/Pronuncia/TocandoAgoraPronunciaDTO.php`, `web/features/pronuncia/{types.ts,hooks/useMusicaTocando.ts,components/PainelMusicaTocando.tsx}`

---

### ✅ Melhoria 223 — Pronúncia Simples, do Jeito que a Gente Lê

- **Status**: Concluído
- **Data**: 25 de novembro de 2026
- **Pedido**: a pronúncia com maiúsculas, hífens e "â" ficou difícil de ler; queria algo silábico como "uotis ior neimi", "si iu leirer", "gudi bai", "rau mati iz dis", como opção ao lado da que já existia.
- **Solução**:
  - Novo modo **Simples** (padrão) ao lado de **Clara** e **Fala natural**, no tradutor, na palavra por palavra, no histórico, nas letras de música e no teste do motor.
  - `ConversorFonemasSimples` gera a escrita a partir dos fonemas do CMU: "i" de apoio no fim, "ch" → "ti", "h" → "r", "is" antes de s + consoante, "l" final → "u", T entre vogais → "r", c/qu e g/gu, só "ó" acentuado, formas prontas para palavras curtas (the → de, you → iu, of → ofi). Correções do administrador também valem no Simples.
  - Motor na versão 2: frases salvas ganham o campo `simples` na próxima tradução ou ao abrir pelo histórico.
  - Exemplos: Good morning → gudi mórnin · What's your name? → uatis ior neimi? · Speak slowly, please → ispiqui islouli, pliz · Water, please → uórer, pliz.
- **Arquivos**: `src/Domain/Pronuncia/{ConversorFonemasSimples,MontadorSentencaPronunciada}.php`, `src/Feature/Pronuncia/PronunciarTextoFeature.php`, `src/DataObject/Pronuncia/{PalavraPronunciadaDTO,SentencaPronunciadaDTO,AnalisePronunciaDTO}.php`, `src/Service/Pronuncia/{RecalcularFrasesPronunciaService,TraduzirTextoService,GerenciarHistoricoPronunciaService}.php`, `src/Entity/FrasePronuncia.php`, `src/Serializer/PronunciaSerializer.php`, `web/features/pronuncia/` (tipos, utils, `Pronuncia.tsx`, `ResultadoTraducao`, `PalavrasPronunciadas`, `HistoricoPronuncia`, `LinhaLetraItem`, `LetraSincronizada`, `PainelDicionario`, `EstadoInicialPronuncia`)

---

### ✅ Melhoria 224 — Spotify: Menos Consultas por Dia para Evitar Bloqueio

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Problema**: o Spotify bloqueou o app por 2 h às 06:40 de 26/11, durante a coleta automática do histórico. Nas 24 h anteriores foram ~1.366 consultas (coleta 838, busca de artistas 306, tocando agora 98, renovação de login 75, capas 49). A cota do modo de desenvolvimento vale para o app inteiro e as 3 contas conectadas dividem o mesmo limite.
- **Solução**:
  - Coleta do histórico recente a cada **10 minutos** (eram 5): de ~860 para ~430 consultas por dia. O Spotify guarda as últimas 50 músicas (2 a 3 horas), então nada se perde.
  - Aba Tocando agora: ritmo de 5 s só com folga também no dia (menos de 900 consultas do app inteiro em 24 h), além do limite por hora; sem folga, 15 s (eram 12 s).
- **Arquivos**: `src/Schedule.php`, `src/Service/Spotify/{ColetarHistoricoRecenteSpotifyService,ControleLimiteSpotifyService}.php`, `src/Service/Pronuncia/ObterTocandoAgoraPronunciaService.php`, `web/features/pronuncia/hooks/useMusicaTocando.ts`

---

### ✅ Melhoria 225 — Letra e Pronúncia também com o YouTube Music

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Pedido**: a aba Tocando agora da pronúncia funcionar com o YouTube Music, não só com o Spotify.
- **Solução**:
  - No computador com a extensão do YouTube Music, a aba usa a música e a posição exata que a extensão entrega à página a cada 2 s. Não passa pelo Spotify, então não gasta cota. Enquanto a extensão estiver mandando, o Spotify não é consultado.
  - Nome da música: do catálogo quando o vídeo já foi identificado; senão, título do vídeo limpo (sem "Artista - ", " - Topic", "VEVO"). A busca aproximada do LRCLIB ignora "(Official Video)", "[Lyric Video]" etc.
  - Letra não achada é procurada de novo na hora quando o nome chega diferente (vídeo → música identificada).
  - O cartão mostra de onde veio a música (Spotify ou YouTube Music) e o link para abrir nele. Música sem duração conhecida segue a letra normalmente.
  - Celular, TV ou sem a extensão: continua só o Spotify (o histórico do YouTube Music não informa a posição).
- **Arquivos**: `src/Entity/LetraMusicaPronuncia.php`, `src/Service/Pronuncia/ObterLetraMusicaPronunciaService.php`, `src/Domain/Pronuncia/NormalizadorTituloMusica.php`, `web/features/pronuncia/` (`components/PainelMusicaTocando.tsx`, `utils/musicaYoutube.ts`, `hooks/useMusicaTocando.ts`, `hooks/chavesQueryPronuncia.ts`, `types.ts`, `api.ts`)

---

### ✅ Melhoria 226 — Documentação Revisada e Novos Documentos de Fluxo

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Pedido**: atualizar todas as documentações e criar documentos novos para as funcionalidades e fluxos novos.
- **Novos documentos**:
  - `funcionalidades/MOTOR_PRONUNCIA.md`: caminho de uma frase pelo motor, cascata de resolvedores, regras dos modos Simples, Clara e Fala natural, versão do motor.
  - `funcionalidades/LETRAS_MUSICA.md`: aba Tocando agora de ponta a ponta (Spotify, YouTube Music pela extensão, LRCLIB, nova busca, sincronia, tradução, avisos).
  - `funcionalidades/LIMITE_SPOTIFY.md`: quem consulta o Spotify, ritmos, contagem, proteções, o que acontece num 429, histórico dos 5 bloqueios e consultas SQL para investigar.
- **Atualizados**:
  - `README.md`: índice com todos os documentos (faltavam Spotify, YouTube Music, Livros em Áudio, Extrair Texto, Notificações e Pool de IA).
  - `PRONUNCIA.md` enxuto, apontando para os novos; `FUNCIONALIDADES_DO_SISTEMA.md` com modo Simples e Tocando agora; `SPOTIFY.md`, `YOUTUBE_MUSIC.md`, `MUSICA.md` (coleta a cada 10 min) e `POOL_IA.md` (correção de pronúncia).
  - `stack/BACKEND.md`: seções de API do Spotify, transferência de playlists e pronúncia; atividade do usuário; cache de 4 s no tocando agora; 8 comandos de console que faltavam.
  - `stack/MESSENGER.md`: as 9 filas e os 9 workers reais, 7 mensagens que faltavam, agenda igual ao `src/Schedule.php` (coleta do Spotify estava como 30 min).
  - `stack/FRONTEND.md`: rotas e features que faltavam; `stack/DOCUMENTACAO_TECNICA.md`: variáveis de ambiente que faltavam (DeepL, OAuth do YouTube, pool de IA, Whisper, Piper, yt-dlp) e âncoras do índice.
  - `guias/PARA-IA.md`: caminhos `file:///` de outra máquina, pasta `referencia/` que não existe mais e faixas de linhas desatualizadas.
- **Verificação**: todos os links e âncoras entre documentos conferidos por script (0 quebrados).

---

### ✅ Melhoria 227 — Letra Sem Atraso para Trocar de Linha

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Pedido**: no Spotify e no YouTube Music, a música já passava para a próxima linha e o painel demorava cerca de 1 s para acompanhar.
- **Causa**: soma de quatro atrasos: a posição do Spotify era marcada na chegada da resposta (atraso da rede, ~0,3–0,8 s); a linha era conferida a cada 200 ms; a animação do destaque levava 0,25 s; e a linha só acendia no instante exato em que a voz começa.
- **Solução**: posição do Spotify marcada no meio da requisição; conferência a cada 100 ms; a linha acende 400 ms antes (`ANTECIPACAO_LINHA_MS`); destaque em 0,12 s. O ajuste manual continua valendo por cima.
- **Arquivos**: `web/features/pronuncia/api.ts`, `components/LetraSincronizada.tsx`, `components/LinhaLetraItem.tsx`, `utils/pronuncia.ts`

---

### ✅ Melhoria 228 — Erro 500 no Tocando Agora da Pronúncia

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Problema**: `GET /api/v1/pronuncia/musica/tocando-agora` respondia 500 desde o deploy da M224. O log mostrava `Class "App\Service\Spotify\DateTimeImmutable" not found` em `ControleLimiteSpotifyService::consultasTotaisUltimas24h`: faltava a barra inicial (`\DateTimeImmutable`). Só o caminho do Spotify quebrava; o YouTube Music pela extensão não passa por ali.
- **Solução**: barra corrigida. Os 104 arquivos PHP alterados na semana foram varridos atrás de classes globais do PHP usadas sem barra e sem `use` (a varredura acusa o erro original e não achou outro caso).
- **Arquivos**: `src/Service/Spotify/ControleLimiteSpotifyService.php`

---

### ✅ Melhoria 229 — Unity Duplicada no Catálogo de Músicas

- **Status**: Concluído
- **Data**: 26 de novembro de 2026
- **Pedido**: a página da música Unity mostrava só 7 minutos no YouTube, mas pelo Takeout o usuário ouviu muito mais.
- **Causa**: a identificação do Takeout leu "Walkers" e "x Walkers" nos títulos dos vídeos ("Alan Walker - Unity (Lyrics) ft. Walkers", "Alan x Walkers feat. SAPPHIRE - Unity") como artistas e criou uma segunda Unity. Ela ficou com 29 reproduções (20 streams, ~98 min) em 9 vídeos.
- **Solução**: a Unity duplicada foi unida à Unity de The Walkers, Alan Walker e SAPPHIRE, e os artistas falsos "Walkers" e "x Walkers" a "The Walkers", com os mesmos serviços do botão **Unir** da Revisão (refazem a projeção das reproduções). YouTube Music da música: de 3 para 32 reproduções, 22 streams e ~104 min. Backup do banco antes da mudança; pode ser desfeita com **Separar**.
- **Sem mudança de código.**

---

### ✅ Melhoria 230 — Upload Manual em Partes, Vídeos Grandes e Fila com Filtros

- **Status**: Concluído
- **Data**: 28 de novembro de 2026
- **Pedido**: vídeos grandes travavam e não chegavam à pasta certa; vídeo enviado aparecia na tela de Downloads, às vezes com erro; enviar muitos arquivos de uma vez e filtrar e selecionar por foto ou vídeo para categorizar.
- **Causas**:
  - limite de 500 MB por arquivo (o servidor respondia 422);
  - durante a própria requisição o servidor calculava o hash visual decodificando o vídeo inteiro com o ffmpeg, e duas vezes (no upload e na ingestão): em vídeo grande passava dos 300 s de tempo limite;
  - vídeo igual a um já baixado em Downloads era tratado como duplicado e ficava sendo o item de Downloads; a categoria escolhida era gravada sem mover o arquivo de pasta;
  - arquivo sem categoria ficava na pasta temporária do container (some num deploy), e a distribuição copiava em vez de mover (deixava cópia para trás);
  - a tela de Downloads lista todos os vídeos, inclusive os do Upload Manual.
- **Solução**:
  - **Envio em partes**: o navegador manda pedaços de 16 MB (`/api/v1/media-itens/upload/envios`), repete sozinho um pedaço que falhou (até 5 vezes, espera crescente) e pode cancelar. Limite de 10 GB por arquivo e conferência de espaço em disco. Ao concluir, o processamento (hashes, duplicados, categoria) roda na fila `async` e a tela acompanha o resultado.
  - Hash visual só para imagens e vídeos de até 200 MB; hashes calculados uma vez só.
  - Arquivo repetido: a categoria escolhida passa pelo fluxo normal e move o arquivo para a pasta dela; a tela mostra de onde ele já existia (ex.: "Já existia (Downloads)").
  - Arquivos esperando categoria ficam em `{armazenamento}/.uploads_em_andamento/aguardando_categoria` (fora da sincronização do Syncthing) e são movidos, não copiados, para a pasta da categoria.
  - Tela: escolher arquivos ou **pasta inteira** (também arrastando pastas), 3 envios ao mesmo tempo, barra geral com velocidade e tempo restante, parar envio, cancelar um arquivo, aviso ao fechar a aba durante o envio, filtros **Todos / Fotos / Vídeos** e por situação, **Só as fotos / Só os vídeos / Selecionar visíveis**, categoria e envio só para a seleção, miniatura de vídeo.
  - Triagem: filtro de tipo feito no servidor e **Carregar mais** (antes só olhava os 50 primeiros).
  - Downloads mostra só Downloads e Telegram por padrão; os vídeos do Upload Manual aparecem lá só escolhendo a origem.
- **Arquivos**: `src/Controller/MediaItem/EnvioUploadController.php`, `src/Service/MediaItem/Upload/{ArmazemSessoesUploadService,EnvioEmPartesUploadService}.php`, `src/MessageHandler/ProcessarUploadManualMessageHandler.php`, `src/Message/ProcessarUploadManualMessage.php`, `src/Domain/MediaItem/RegrasUploadManual.php`, `src/DataObject/{SessaoUploadManual,IniciarEnvioUploadDTO,ArquivoUploadManualDTO}.php`, `src/Enum/StatusSessaoUpload.php`, `src/Service/MediaItem/{UploadManualService,ExtratorMetadataService}.php`, `src/Service/Ingestao/IngestarMediaService.php`, `src/Service/Distribuicao/DistribuirLocalService.php`, `config/services.yaml`, `web/features/upload-manual/` (novos: `components/{FilaEnvio,ItemFilaEnvio}.tsx`, `utils/envioEmPartes.ts`), `web/features/downloads-video/DownloadsVideo.tsx`
- **No servidor**: `.uploads_em_andamento` adicionado ao `.stignore` da pasta sincronizada.

---

### ✅ Melhoria 231 — Facebook e Instagram nos Downloads, Conversa Colada e Baixar em .zip

- **Status**: Concluído
- **Data**: 28 de novembro de 2026
- **Pedido**: melhorar o download de vídeos do Facebook e do Instagram; colar uma conversa inteira com vários links (o pai manda vários) e baixar tudo de uma vez; selecionar vários vídeos e baixar num arquivo compactado.
- **Causas**:
  - o validador do servidor não aceitava nenhum link do Facebook (`facebook.com/share/r/...`, `fb.watch`), nem `/reels/`, `/usuario/reel/` e `m.instagram.com`;
  - o yt-dlp vinha do pacote do Alpine (2026.10.21), sem `curl_cffi`, e não era atualizado entre deploys;
  - não havia como cadastrar cookies sem entrar no servidor, e não existia cookie do Facebook.
- **Solução**:
  - **Links**: aceitos Facebook (`facebook.com`, `m.`/`web.`/`mbasic.`, `fb.watch`, `share/v`, `share/r`, `reel`, `watch?v=`) e todas as variações do Instagram. `NormalizadorUrlVideoSocial` deixa o link no formato canônico (tira `?igsh=`, `?mibextid=`, `?utm_...`), o que também evita baixar o mesmo post duas vezes. Link de carrossel com `?img_index=N` baixa o vídeo daquela posição.
  - **yt-dlp**: instalado num ambiente próprio (`/opt/yt-dlp`) com `curl_cffi`. Facebook e Instagram vão com `--impersonate chrome` (pedido igual ao de um Chrome), com 2 tentativas. Atualização automática uma vez por dia (`AtualizarYtDlpMessage`) e pelo comando `app:yt-dlp:atualizar`.
  - **Acesso às redes** (botão em Downloads, só administrador): cadastra os cookies de YouTube, Instagram, Facebook, TikTok e X colando o `cookies.txt` ou o JSON do Cookie-Editor. Guarda só os cookies da própria rede, confere se a conta está logada e mostra quando o login expira. Mensagens de erro explicam quando o post pede login (ex.: vídeo de perfil pessoal do Facebook redireciona para a tela de login).
  - **Conversa colada**: colar um texto qualquer (Ctrl+V na página ou no campo de lote) pega só os links de vídeo das redes suportadas, junta o mesmo post repetido e avisa quantos links ficaram de fora.
  - **Baixar .zip**: na barra de seleção dos Downloads. O servidor monta o .zip enquanto envia (sem arquivo temporário, sem compressão porque vídeo já é comprimido, ZIP64 acima de 4 GB) e informa o tamanho exato, então o navegador mostra o progresso. Até 500 itens por vez.
    - Correção depois do primeiro uso: o link do .zip respondia 401 ("JWT Token not found") porque o `RestringirTokenNaUrlListener` descarta o `?token=` fora das rotas de arquivo; `GET /api/v1/media-itens/zip/{id}` entrou na lista.
- **Teste com a conversa enviada**: dos 10 links, 7 baixam sem login; 1 post do Instagram só tem fotos; 2 vídeos do Facebook (`share/v`) são de perfil pessoal e só abrem com os cookies do Facebook cadastrados.
- **Arquivos**: `src/Domain/Video/NormalizadorUrlVideoSocial.php`, `src/Infra/YtDlp/YtDlpClient.php`, `src/Service/Video/{ValidadorUrlPlataforma,BaixarVideoService,AtualizarYtDlpService}.php`, `src/Service/Video/Cookies/CookiesPlataformaService.php`, `src/Controller/Video/CookiesPlataformaController.php`, `src/Enum/PlataformaCookies.php`, `src/Exception/Video/CookiesPlataformaException.php`, `src/{Message,MessageHandler}/AtualizarYtDlp*.php`, `src/Command/AtualizarYtDlpCommand.php`, `src/Schedule.php`, `src/Infra/Zip/{EscritorZipEmFluxo,ArquivoParaZip}.php`, `src/Service/MediaItem/BaixarVariosZipService.php`, `src/Controller/MediaItem/BaixarVariosZipController.php`, `src/Exception/MediaItem/MediaItemException.php`, `devops/php/Dockerfile.prod`, `config/services.yaml`, `web/features/downloads-video/` (novo: `components/ModalAcessoRedes.tsx`)

---

### ✅ Melhoria 232 — Data Certa no Upload, Data e Horário na Fila e WEBM no Google Fotos

- **Status**: Concluído
- **Data**: 28 de novembro de 2026
- **Pedido**: os arquivos enviados ficavam com horário em GMT 0000; poder selecionar arquivos, mudar data e horário e distribuir horários na página de Upload; dois vídeos enviados não foram para o Google Fotos, só os prints.
- **Causas**:
  - o Upload Manual nunca lia a data de captura: usava o momento do envio, e a data do arquivo ficava gravada em UTC (`+00:00`). Nos prints do PS5 a data real está no nome (`Grand Theft Auto VI_20261127230003` = 27/11 às 23:00:03);
  - os dois vídeos eram `.webm`, formato que o Google Fotos recusa ("There was an error while trying to create this media item");
  - JPEG sem EXIF (prints de console) entra no Google Fotos com a data do envio.
- **Solução**:
  - **Data detectada** (`DetectorDataCapturaService`), sempre em horário de Brasília, nesta ordem: data escolhida na tela → EXIF da foto (lido sem a extensão `exif`) ou `creation_time` do vídeo → data no nome do arquivo (PS5, Xbox, Android, WhatsApp, prints) → data de modificação do arquivo no computador (o navegador envia) → momento do envio.
  - **Fila de envio**: cada arquivo mostra a data e de onde ela veio; clicar edita. Botão **Data e horário** para a seleção (ou os visíveis): mesma data para todos, distribuir horários (entre dois horários ou um a cada X minutos, na ordem da data, do nome ou da fila) e adiantar/atrasar (para corrigir fuso), com prévia. Ordenar a fila por entrada, data, nome ou tamanho; Shift+clique seleciona um intervalo.
  - **Triagem**: botão **Data e horário** na barra de seleção, com o mesmo modal de distribuir horários dos Downloads.
  - **Google Fotos**: vídeo em formato recusado (WEBM, OGV...) vai como uma cópia temporária em MP4 (H.264 + AAC) com a data certa; o original continua na pasta. JPEG sem EXIF vai com uma cópia que tem a data de captura no EXIF (JPEG com EXIF fica intacto).
- **Arquivos**: `src/Service/MediaItem/Upload/DetectorDataCapturaService.php`, `src/Domain/MediaItem/DataNoNomeArquivo.php`, `src/DataObject/{IniciarEnvioUploadDTO,SessaoUploadManual}.php`, `src/Service/MediaItem/Upload/{ArmazemSessoesUploadService,EnvioEmPartesUploadService}.php`, `src/MessageHandler/ProcessarUploadManualMessageHandler.php`, `src/Service/MediaItem/UploadManualService.php`, `src/Infra/Video/ConversorVideoGoogleFotos.php`, `src/Infra/Imagem/MetadataImagemClient.php`, `src/Interface/MetadataImagemInterface.php`, `src/Service/GoogleFotos/EnviarGoogleFotosService.php`, `src/Exception/GoogleFotos/GoogleFotosAPIException.php`, `web/features/upload-manual/` (novos: `components/ModalDataHorarioFila.tsx`, `utils/dataCaptura.ts`)

---

### ✅ Melhoria 233 — Vídeos Baixados Sempre Compatíveis com WhatsApp (H.264 + AAC)

- **Status**: Concluído
- **Data**: 28 de novembro de 2026
- **Problema**: vídeos baixados do Instagram e do Facebook eram recusados pelo WhatsApp como "não compatível", embora tivessem extensão `.mp4`, porque vinham codificados em VP9 (Instagram) ou AV1 (Facebook).
- **Solução**:
  - `YtDlpClient`: seletor e ordenação ajustados para priorizar H.264 + AAC (`bv*[vcodec^=avc]+ba[acodec^=mp4a]/b[vcodec^=avc]/bv*+ba/b` com `--format-sort vcodec:h264,res:1080,acodec:aac`), escolhendo o arquivo único em H.264 + AAC quando a rede oferece.
  - `CompatibilizadorVideo`: após todo download (`BaixarVideoDownloadService::baixarParaStorage`), confere com `ffprobe` se o arquivo é `.mp4` com vídeo `h264` (`yuv420p`/`yuvj420p`) e áudio `aac`; se não for, converte no lugar com `ffmpeg` (`libx264` CRF 20 `veryfast`, `yuv420p`, dimensões pares, `aac` 160k e `+faststart`).
  - Os 7 vídeos do Instagram e Facebook baixados antes da correção foram convertidos no lugar para H.264 + AAC e tiveram tamanho e hashes atualizados no banco, sem reenvio duplicado ao Google Fotos.
- **Arquivos**: `src/Infra/Video/CompatibilizadorVideo.php`, `src/Infra/YtDlp/YtDlpClient.php`, `src/Service/Video/BaixarVideoDownloadService.php`

---

### ✅ Melhoria 234 — Editor de Vídeo (Cortar, Picotar, Ajustes de Cor, Horário e Google Fotos)

- **Status**: Concluído
- **Data**: 29 de novembro de 2026
- **Pedido**: nova funcionalidade de editor de vídeo para enviar vídeos grandes, cortar ou picotar trechos, aplicar ajustes básicos (brilho, contraste, saturação e efeitos), definir data/horário e enviar para o Google Fotos.
- **Solução**:
  - **Estúdio `/editor-video`**: abre vídeos do dispositivo (até 10 GB, envio em partes de 16 MB em segundo plano) ou vídeos já salvos na biblioteca do CirqueiraX (e pelo botão **Editar Vídeo** na Central de Mídias).
  - **Corte e picote**: linha do tempo interativa com alças arrastáveis, cursor, atalhos (`Espaço`, `S`, `I`, `O`, `←`, `→`), modo **Unir em 1 vídeo** ou **Picotar em clipes separados** (até 30 trechos) e prévia que pula partes cortadas.
  - **Cor e ajustes ao vivo**: 8 presets rápidos, sliders de brilho, contraste, saturação, exposição, matiz e nitidez, preto e branco, sépia, rotação (90°/180°/270°), espelhamento, volume/mudo, velocidade (0,5× a 2×) e botão **Original** para comparar antes/depois.
  - **Renderização em segundo plano**: fila dedicada `editor_video` (`messenger-editor-video`) com FFmpeg (`libx264` `yuv420p` + `aac` + `+faststart`), progresso real `0–100%`, gravação de `creation_time`, intervalo opcional em minutos entre clipes, classificação em categoria/álbum do Google Fotos e limpeza automática do vídeo bruto temporário.
  - **Permissão e navegação**: funcionalidade `editor_video` no backend e frontend, item na Sidebar e atalho no Dashboard.
- **Arquivos**: `src/Controller/EditorVideo/EditorVideoController.php`, `src/Service/EditorVideo/{GerenciarSessaoEditorVideoService,SolicitarExportacaoVideoService,ProcessarEdicaoVideoService}.php`, `src/Infra/EditorVideo/{ArmazemSessoesEditorVideoClient,RenderizadorFfmpegVideoClient}.php`, `src/Interface/{ArmazemEditorVideoInterface,RenderizadorVideoInterface}.php`, `src/Domain/EditorVideo/{RegrasEditorVideo,MontadorFiltroFfmpegVideo}.php`, `src/DataObject/EditorVideo/`, `src/Enum/{FuncionalidadeSistema,StatusEdicaoVideo,ModoExportacaoVideo}.php`, `src/Exception/EditorVideo/EditorVideoException.php`, `src/{Message,MessageHandler}/ProcessarEdicaoVideo*.php`, `config/{services.yaml,packages/messenger.yaml}`, `devops/{supervisord.conf,php/supervisord-prod.conf}`, `web/features/editor-video/`, `web/App.tsx`, `web/layouts/Sidebar.tsx`, `web/shared/utils/funcionalidadesSistema.ts`, `documentation/funcionalidades/EDITOR_VIDEO.md`

---

### ✅ Melhoria 235 — Retrospectiva do Ano em Aba Própria, no Estilo Stories

- **Status**: Concluído
- **Data**: 2 de dezembro de 2026
- **Pedido**: separar a Retrospectiva do ano da Cápsula Sonora (as duas ficavam na mesma aba) e refazer a retrospectiva no estilo do Wrapped do Spotify, com mais detalhes, visual bonito e animações.
- **Solução**:
  - **Abas separadas**: a antiga aba "Retrospectiva" virou **Cápsula sonora** (`?aba=capsula`) e a nova **Retrospectiva do ano** (`?aba=retrospectiva`) ficou ao lado. O atalho do resumo do mês anterior agora abre a Cápsula.
  - **Stories em tela cheia** (`PlayerRetrospectiva`): até 16 slides com barras de progresso, avanço automático, toque nas laterais para voltar/avançar, segurar para pausar, arrastar no celular, teclado (`←`, `→`, `Espaço`, `Esc`) e fundos com cores animadas. Slides: abertura, minutos (com contador e equivalências), quiz "qual foi sua música mais ouvida", música do ano (disco girando), top 5 músicas, corrida mês a mês dos 5 artistas, artista do ano (com posição entre os fãs do CirqueiraX), top 5 artistas, álbuns do ano, perfil de ouvinte, horário nobre, mês a mês com a música de cada mês, descobertas, recordes, arquivo do ano e cartão final.
  - **Perfil de ouvinte** (inspirado nos clubes do Wrapped, com nomes próprios): `ClassificadorPerfilOuvinte` dá nota 0–100 a seis traços (fidelidade, descoberta, repetição, madrugada, sessões longas, pulos) e escolhe Coração fiel, Explorador de sons, Modo repeat, Coruja da madrugada, Maratonista, Garimpeiro de faixas ou Eclético.
  - **Página de detalhes** abaixo dos stories: capa com botão para assistir, 6 números do ano, top 10 de artistas, músicas e álbuns, DNA de ouvinte, gráfico da corrida dos artistas, a música de cada mês, horários e dias da semana, hábitos (sessões, maratona, puladas, aleatório, repetição, fidelidade, ranking de fãs), descobertas, arquivo do ano e minutos por mês.
  - **API**: nova rota `GET /api/v1/musica/retrospectiva/{ano}/historia` (`ObterHistoriaRetrospectivaMusicaService`, com cache) e tops da retrospectiva ampliados de 5 para 10. Tudo sai das reproduções já guardadas, sem nenhuma chamada nova ao Spotify. Idade musical e gêneros do Wrapped ficaram de fora porque o banco não tem ano de lançamento nem gênero.
- **Arquivos**: `src/Controller/Musica/MusicaAnaliseController.php`, `src/Service/Musica/Analise/{ObterHistoriaRetrospectivaMusicaService,ObterRetrospectivaAnualMusicaService}.php`, `src/Domain/Musica/ClassificadorPerfilOuvinte.php`, `src/DataObject/Musica/Retrospectiva/`, `src/Enum/PerfilOuvinteMusica.php`, `src/Repository/AnaliseReproducaoMusicalRepository.php`, `web/features/musica/components/retrospectiva/`, `web/features/musica/utils/{retrospectiva,abasMusica}.ts`, `web/features/musica/{types,api}.ts`, `web/features/musica/hooks/`, `web/config/theme/theme.ts`

---

### ✅ Melhoria 236 — Azure DevOps: Árvore de Work Items com Filtros e Exportação

- **Status**: Concluído
- **Data**: 2 de dezembro de 2026
- **Pedido**: uma tela nova, com permissão própria, onde a pessoa cola o token (PAT) do Azure DevOps e o link ou o número de um item (Epic, Feature etc.). O sistema devolve todos os descendentes em cascata (Epic → Feature → Backlog → Task) com título, link e descrição, e permite filtrar por pessoa, tipo de item, estado e sprint.
- **Solução**:
  - **Permissão** `azure_devops` (Azure DevOps), item no menu lateral e rota `/azure-devops`.
  - **Conexão**: organização (nome ou endereço) e PAT só com **Work Items (Read)**. O token é validado em duas chamadas: `connectionData` para pegar o nome do dono, e uma WIQL mínima para conferir o escopo. Depois fica criptografado na tabela nova `conta_azure_devops`, uma por usuário, e nunca volta para o navegador. A tela ensina a gerar o token e tem link direto para a página de tokens da organização.
  - **Busca**:
    - aceita link `…/_workitems/edit/N`, link de board com `?workitem=N`, endereço `*.visualstudio.com`, `#N` ou só o número;
    - recusa link de outra organização.
  - **Árvore**:
    - WIQL `WorkItemLinks` com `Hierarchy-Forward` em `MODE (Recursive)`, no nível da organização (vale para qualquer projeto);
    - campos buscados em lotes de 200 pelo `workitemsbatch`, sem lista fixa, para funcionar em Agile, Scrum, CMMI e processos customizados;
    - ordem de leitura, nível, pai e total de filhos montados no backend;
    - limite de 2000 itens, com aviso quando passa disso.
  - **Descrição**:
    - o HTML vira texto legível (listas, quebras, tabelas e imagens);
    - Bug sem descrição usa os passos para reproduzir;
    - critérios de aceite à parte.
  - **Filtros**:
    - responsável, sprint e tag (listas tiradas dos próprios itens, com contagem);
    - estado e tipo (botões);
    - texto (número, título, descrição, sem diferenciar acentos);
    - **Esconder concluídos**.
    - Com filtro, os pais aparecem apagados para manter o contexto.
  - **Extras**:
    - resumo com o total, o percentual concluído, a barra a fazer/em andamento/concluído, as pessoas, os itens sem responsável e o esforço e as horas restantes;
    - modo árvore (expandir e recolher) ou lista;
    - painel de detalhes com o caminho até a raiz, os campos, as tags, a descrição, os critérios e os filhos clicáveis, além de abrir no Azure e copiar o link ou "#ID título";
    - exportação do que está filtrado para CSV (abre certo no Excel), Markdown com descrições ou JSON, ou cópia como lista com links;
    - as últimas 8 buscas como atalho.
- **Arquivos**:
  - backend: `src/Controller/AzureDevops/`, `src/Service/AzureDevops/`, `src/Infra/AzureDevops/AzureDevopsClient.php`, `src/Interface/AzureDevopsInterface.php`, `src/Domain/AzureDevops/`, `src/DataObject/AzureDevops/`, `src/Entity/ContaAzureDevops.php`, `src/Repository/ContaAzureDevopsRepository.php`, `src/Serializer/ContaAzureDevopsSerializer.php`, `src/Exception/AzureDevops/`, `src/Enum/FuncionalidadeSistema.php`, `src/Service/Usuario/ResolverPermissaoPorRotaService.php`, `config/services.yaml`, `migrations/Version20261202141659.php`;
  - frontend: `web/features/azure-devops/`, `web/App.tsx`, `web/layouts/{Sidebar,Header}.tsx`, `web/shared/utils/funcionalidadesSistema.ts`, `web/features/usuarios/utils/navegacaoUsuarios.ts`;
  - documentação: `documentation/funcionalidades/AZURE_DEVOPS.md`.

---

### ✅ Melhoria 237 — Azure DevOps: Copiar Tudo, Copiar Cada Item com os Filhos e Markdown Organizado

- **Status**: Concluído
- **Data**: 2 de dezembro de 2026
- **Pedido**:
  - um botão **Copiar tudo** ao lado do Exportar, que copia o mesmo conteúdo da exportação e deixa escolher o formato (Markdown, JSON etc.);
  - um ícone discreto de copiar em cada item, que copia o item e tudo abaixo dele;
  - um Markdown mais organizado;
  - a cópia sempre deve trazer tipo, número, título, link, estado, responsável e descrição.
- **Solução**:
  - **Copiar tudo**: menu com 5 formatos, que respeita os filtros como o Exportar:
    - Markdown;
    - texto simples (para Teams, WhatsApp ou e-mail);
    - JSON em árvore;
    - tabela que cola em colunas no Excel ou Sheets;
    - lista curta com links.
  - **Ícone de copiar em cada linha**:
    - apagado, e acende quando o mouse passa na linha;
    - abre os mesmos formatos e copia o item com todos os descendentes, sem os filtros;
    - o painel de detalhes ganhou o mesmo menu (**Copiar com filhos**).
  - **Markdown novo**:
    - título com o item raiz e uma linha de resumo (total por tipo e data);
    - seção **Estrutura**, com a árvore recuada e com links;
    - seção **Detalhes**: cada item tem um título cujo nível segue a hierarquia (Epic `###`, Feature `####`, Backlog `#####`, Task `######`) e uma lista de campos:
      - sempre tipo, link, estado, responsável e sprint;
      - área, tags, prioridade, esforço, horas e pai quando existem.
    - Abaixo dos campos vêm a descrição (as quebras de linha são mantidas) e os critérios de aceite.
    - Os itens são separados por `---`.
  - **JSON** em árvore, com os filhos dentro de cada item (`filhos`). Quando o filtro tira um item do meio, o filho fica sob o ancestral mais próximo que sobrou. Vale também para o arquivo exportado.
  - **Planilha** começa por Tipo, ID, Título, Link e Estado, e ganhou a coluna Critérios de aceite.
- **Arquivos**:
  - `web/features/azure-devops/utils/{exportacao,arvore}.ts`;
  - `web/features/azure-devops/hooks/useAzureDevops.ts`;
  - `web/features/azure-devops/components/{MenuCopiarAzureDevops,MenuExportarAzureDevops,LinhaItemAzureDevops,ArvoreItensAzureDevops,DetalheItemAzureDevops}.tsx`;
  - `web/features/azure-devops/AzureDevops.tsx`;
  - `documentation/funcionalidades/AZURE_DEVOPS.md`.

---

### ✅ Melhoria 238 — Azure DevOps: Filtros de Tipo, Responsável, Sprint e Tag com Seleção Múltipla

- **Status**: Concluído
- **Data**: 2 de dezembro de 2026
- **Pedido**:
  - poder filtrar quais tipos aparecem (task, feature, épico);
  - poder mostrar só os itens de certas pessoas;
  - nos dois casos, marcar vários valores, em vez de escolher um só.
- **Solução**:
  - **Tipo**, **Responsável**, **Sprint** e **Tag** viraram seletores de seleção múltipla, com caixas de marcar e a contagem de itens de cada valor.
    - O botão mostra os nomes marcados, ou "N selecionados" quando são mais de 2.
    - Acima de 6 opções aparece uma busca sem diferenciar acentos, e há botões para marcar todos (ou os encontrados) e limpar.
  - **Regra**: dentro de um filtro vale qualquer valor marcado; entre filtros diferentes valem todos juntos. Exemplo: Task **e** (Ana **ou** Bia).
    - "Sem responsável" e "Sem sprint" também podem ser marcados.
  - O novo filtro Tipo e os botões de tipo do resumo mexem na mesma seleção.
  - Na árvore, os pais dos itens filtrados continuam aparecendo, apagados.
  - O resumo, a cópia e a exportação seguem o que está filtrado.
- **Arquivos**:
  - `web/features/azure-devops/components/{SeletorMultiploAzureDevops,FiltrosAzureDevops}.tsx`;
  - `web/features/azure-devops/{types.ts,utils/arvore.ts}`;
  - `documentation/funcionalidades/AZURE_DEVOPS.md`.

---

### ✅ Melhoria 239 — Editor de Vídeo: Aba Efeitos, Tom da Imagem, Fundo Desfocado, Som Melhorado, Carimbo de Data e Dividir em Partes

- **Status**: Concluído
- **Data**: 3 de dezembro de 2026
- **Pedido**:
  - aprimorar o editor de vídeo com mais ferramentas e mais abas;
  - deixar o editor bem completo, sem travar a edição nem ficar pesado.
- **Solução**:
  - **Cor**:
    - Temperatura e Tonalidade;
    - estilos novos Filme, Dourado e Ártico (com prévia dos efeitos novos nas miniaturas).
  - **Efeitos** (aba nova): Desbotar, Granulação, Linhas de TV e Estabilizar imagem (este só na exportação).
  - **Quadro**: ao escolher uma proporção, dá para decidir como encaixar:
    - Cortar, com posição horizontal e vertical do corte;
    - Fundo desfocado, no estilo Reels/Status;
    - Barras pretas.
  - **Áudio**: Normalizar volume, Reduzir ruído e Realçar voz, todos aplicados na exportação.
  - **Texto**:
    - contorno nas letras;
    - carimbo de data, que mostra a data ou a data e a hora num dos 4 cantos e usa a data de cada clipe.
  - **Cortes**: Dividir em partes iguais (15s, 30s, 60s, 90s ou outro tempo), que liga o modo Picotar.
  - **Correção** de um problema antigo: texto com `%` sumia do vídeo final; apóstrofo agora sai como `’`.
  - **Captura de frame** aplica também os efeitos novos e o encaixe.
  - **Leveza**:
    - os efeitos novos aparecem na prévia como camadas compostas pela GPU, sem reprocessar quadros;
    - o fundo desfocado da prévia é um canvas de 64×36 atualizado até 2 vezes por segundo.
  - **No servidor**:
    - temperatura e tonalidade entram na mesma tabela de cor do brilho;
    - o fundo desfocado é borrado em tamanho 8× menor.
    - Assim, cada opção custa pouco na exportação. As exceções são Estabilizar e Linhas de TV, que deixam a exportação mais lenta.
- **Arquivos**:
  - backend: `src/Domain/EditorVideo/{MontadorFiltroFfmpegVideo,RegrasEditorVideo}.php`, `src/DataObject/EditorVideo/AjustesEdicaoVideoDTO.php`, `src/Infra/EditorVideo/RenderizadorFfmpegVideoClient.php`;
  - frontend: `web/features/editor-video/` (componentes novos `CamadasEfeitoVideo`, `ControlesAjusteVideo` e `SecoesExtrasVideo`; `PainelAjustesVideo`, `PlayerPreviewVideo`, `BarraFerramentasVideo`, `EditorVideo`, `hooks/useEditorVideo`, `utils/{filtrosVideo,capturaVideo,tempoVideo}`, `types`);
  - documentação: `documentation/funcionalidades/EDITOR_VIDEO.md`.

---

### ✅ Melhoria 240 — Editor de Vídeo: Cores da Exportação Iguais às da Edição (HDR e Contraste)

- **Status**: Concluído
- **Data**: 3 de dezembro de 2026
- **Pedido**: na exportação o vídeo saía com cores diferentes das da edição. O usuário escureceu e saturou na edição, e o vídeo final veio mais claro e sem relação com o que foi editado.
- **Causa**:
  - Os vídeos do GTA VI são **HDR** (PQ/BT.2020, gravação do PS5).
    - Na edição, o navegador mostra o HDR do jeito de cada aparelho: numa tela HDR, com pretos fundos e cores fortes.
    - Na exportação, o servidor converte para SDR com outra curva (`tonemap=hable`).
    - A base da imagem já era diferente antes de qualquer ajuste.
  - Um segundo problema afetava qualquer vídeo: o **contraste** da exportação usava o `eq` do FFmpeg, que mexe só na luz e tirava cor, enquanto a prévia usa o `contrast()` do CSS, canal a canal.
- **Solução**:
  - **Prévia fiel para HDR**:
    - Ao abrir um vídeo HDR, o servidor gera em segundo plano uma cópia leve (854 px) com a mesma conversão de cor da exportação.
    - O editor troca o player para ela sozinho, sem perder o ponto do vídeo.
    - Fila e worker próprios (`editor_video_previa`), para não atrasar exportações.
    - Aviso acima do player com o progresso.
    - Para arquivo do aparelho, o navegador detecta HDR e oferece "Preparar prévia com as cores finais".
  - **Contraste**: a exportação calcula o contraste com a mesma fórmula da prévia, na mesma tabela de cor do brilho.
  - Medido em quadro de teste:
    - contraste +30: prévia luz/saturação 112/179, exportação **antes** 109/139, **agora** 112/177;
    - brilho, saturação, matiz e sépia já batiam e continuam batendo.
- **Arquivos**:
  - backend:
    - `src/Service/EditorVideo/GerarPreviaCorVideoService.php`
    - `src/Message/GerarPreviaCorVideoMessage.php`
    - `src/MessageHandler/GerarPreviaCorVideoMessageHandler.php`
    - `src/Enum/StatusPreviaCorVideo.php`
    - `src/DataObject/EditorVideo/{EstadoPreviaCorVideoDTO,MetadataVideoInspecionadoDTO,SessaoEditorVideo}.php`
    - `src/Domain/EditorVideo/MontadorFiltroFfmpegVideo.php`
    - `src/Infra/EditorVideo/{ArmazemSessoesEditorVideoClient,RenderizadorFfmpegVideoClient}.php`
    - `src/Interface/{ArmazemEditorVideoInterface,RenderizadorVideoInterface}.php`
    - `src/Service/EditorVideo/{GerenciarSessaoEditorVideoService,GerenciarProjetosEditorVideoService}.php`
    - `src/Controller/EditorVideo/EditorVideoController.php`
    - `src/Exception/EditorVideo/EditorVideoException.php`
  - fila e worker: `config/packages/messenger.yaml`, `devops/php/supervisord-prod.conf`, `devops/supervisord.conf`
  - frontend:
    - `web/features/editor-video/components/AvisoPreviaCorVideo.tsx`
    - `web/features/editor-video/utils/corHdrVideo.ts`
    - `web/features/editor-video/hooks/useEditorVideo.ts`
    - `web/features/editor-video/components/PlayerPreviewVideo.tsx`
    - `web/features/editor-video/EditorVideo.tsx`
    - `web/features/editor-video/api.ts`
    - `web/features/editor-video/types.ts`
  - documentação: `documentation/funcionalidades/EDITOR_VIDEO.md`

---
