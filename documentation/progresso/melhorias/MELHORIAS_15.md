# Melhorias — M281 a M300

> Detalhamento das melhorias **M281–M300**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 287 — Editor de Mídias: Exportar Vídeos Aguenta Queda de Conexão

- **Status**: Concluído
- **Data**: 30 de dezembro de 2026
- **Pedido**: ao exportar 8 vídeos para o Google Fotos, todos deram "Sem conexão com o servidor. Tente novamente."
- **Causa**: nos logs do servidor, as consultas do navegador somem às 08:30:36 e voltam às 08:32:59: a conexão do usuário caiu por cerca de 2,5 minutos. A tela tratava a primeira consulta de andamento sem resposta como falha definitiva do vídeo, e os outros 7 falhavam na hora, porque cada um tentava criar a sessão sem rede. O servidor não teve erro: o vídeo 1 continuou renderizando e foi para a fila normalmente.
- **Solução**: a exportação de vídeos agora refaz as chamadas que falham por conexão (sem resposta, 502, 503 ou 504), com espera crescente de 2 a 10 s e até 60 tentativas (cerca de 9 minutos), em três pontos: criar a sessão do vídeo, consultar o andamento e pedir a exportação. A etapa aparece como "Sem conexão, tentando de novo..." e volta ao normal quando a rede volta. Se a resposta do pedido de exportação se perder, a tela consulta a sessão antes de pedir de novo: se já estiver na fila, só continua acompanhando, sem pedir duas vezes (o servidor também recusa o segundo pedido). Cancelar interrompe a espera.
- **Validação**: harness no Chromium com o hook real e a API simulada, 3 vídeos. Com o código antigo e uma queda de 9 s no meio da renderização, os 3 deram "Sem conexão com o servidor. Tente novamente." (o erro do relato). Com a correção, os 3 terminaram concluídos, e a tela mostrou "reconectando" durante a queda. Com a resposta do pedido de exportação perdida, os 3 terminaram e cada sessão recebeu um único pedido. tsc e Biome limpos no editor de mídias.
- **Não testado**: uma queda real de rede com vídeos reais enviados ao Google Fotos. Uma queda acima de cerca de 9 minutos ainda marca o vídeo com erro (o servidor segue renderizando). Recarregar a página durante a exportação ainda interrompe o acompanhamento.
- **Arquivos**: `web/features/editor-midias/hooks/useExportacaoVideos.ts`, `utils/reconexao.ts`, `types.ts`, `components/ModalExportarMidias.tsx`.

---

### ✅ Melhoria 286 — Compressor e Conversor de Vídeos (nova tela e nova permissão)

- **Status**: Concluído
- **Data**: 29 de dezembro de 2026
- **Pedido**: uma funcionalidade nova para enviar vídeos muito grandes e comprimir o tamanho em MB, com opções de compressão (sem perder qualidade, máxima compressão e outras), converter para MP4 e outras coisas úteis; em tela própria, com permissão própria e limite de 3 GB.
- **Solução**: tela `/conversor-video` e API `/api/v1/conversor-video`, protegidas pela permissão nova `conversor_video`. O vídeo sobe em partes de 4 MB (com retentativas), é conferido pelo tipo real do arquivo e por `ffprobe`, e a conversão roda na fila nova `conversor_video` (worker `messenger-conversor-video`), então a página pode ser fechada. Ações: comprimir (4 perfis de qualidade ou tamanho final em MB, em duas passadas), converter (MP4, MKV, WebM, MOV; "Manter original" só reempacota), extrair áudio (MP3, M4A, Opus, WAV, FLAC) e gerar GIF. Também: vários vídeos de uma vez, H.264 ou H.265, resolução, remover áudio, cortar trecho, tone mapping de HDR para SDR e aviso quando o resultado fica maior que o original. Sem tabela nova: o estado fica em `tarefa.json` na pasta da tarefa, e origem e resultado são apagados após 12 horas. O limite de 3 GB vale no navegador e no servidor.
- **Validação**: com ffmpeg real, em um vídeo de teste de 20 s (1080p, 21 MB): comprimir equilibrado (61%), sem perdas, máxima H.265 em 720p (7%), tamanho alvo de 4 MB (saiu 3,81 MB) e de 3 MB em H.265/MKV (saiu 2,86 MB), remux para MKV e MOV (menos de 1 s), WebM/VP9 em 480p, sem áudio em 360p, corte de 5 s a 12 s, MP3, WAV, Opus e GIF; HDR convertido para H.264 saiu SDR bt709 e em H.265 manteve `smpte2084`/10 bits; as recusas (alvo maior que o original, formato errado, corte inválido, GIF de 2 h, alvo de 1 MB para 2 h com o mínimo de 131 MB informado) funcionaram. phpstan e `lint:container` limpos. Front: tsc e Biome limpos e teste no Chromium com a API simulada (22 verificações: envio em partes, recusa de arquivo não vídeo e de 4 GB, avisos de tamanho alvo, progresso, "60% menor", download autenticado, GIF/áudio, celular sem rolagem horizontal, sem erros na página).
- **Não testado**: um envio e uma conversão reais de 3 GB no servidor de produção (só vídeos de teste curtos, com ffmpeg real, e a tela com API simulada). O servidor tem pouco disco livre (cerca de 14 GB): um vídeo de 3 GB exige uns 8 GB livres e o envio é recusado com mensagem clara quando falta espaço. Um deploy durante uma conversão a interrompe.
- **Arquivos**: `src/Controller/ConversorVideo/`, `src/Service/ConversorVideo/`, `src/Domain/ConversorVideo/`, `src/Infra/ConversorVideo/`, `src/DataObject/ConversorVideo/`, `src/Enum/` (ações, formatos, codecs, perfis, resoluções, status), `ProcessarConversaoVideoMessage` e handler, `TarefaConversaoVideoSerializer`, `FuncionalidadeSistema`, `ResolverPermissaoPorRotaService`, `messenger.yaml`, `services.yaml`, `supervisord*.conf`, e `web/features/conversor-video/` com Sidebar, rota, atalho do dashboard e `funcionalidadesSistema.ts`. Documentação em [CONVERSOR_VIDEO.md](../../funcionalidades/CONVERSOR_VIDEO.md).

---

### ✅ Melhoria 285 — Downloads: Vídeos Longos (2h30) em Segundo Plano

- **Status**: Concluído
- **Data**: 29 de dezembro de 2026
- **Pedido**: baixar um vídeo do X/Twitter de 2h30 dava erro de timeout e de tamanho; o sistema tinha que suportar downloads grandes.
- **Causa**: o `POST /api/v1/downloads` baixava o vídeo dentro da própria requisição, e tudo nela parava em 5 minutos: o yt-dlp (300 s), o PHP-FPM (`max_execution_time` 300), o nginx (300 s) e o axios (300 s). Um vídeo de 2h30 é HLS com milhares de fragmentos e leva bem mais que isso.
- **Solução**: o pedido virou assíncrono. `POST /api/v1/downloads` responde `202` com um id e despacha para a fila nova `download_video`, com worker próprio (`messenger-download-video`); `GET /api/v1/downloads/{id}` informa `na_fila`, `baixando`, `concluido` ou `erro`. No worker, o yt-dlp pode levar até 6 h e a conversão para H.264 até 4 h, com 4 fragmentos em paralelo e queda de conexão parada em 60 s. O front acompanha a cada 3 s, aguenta queda curta de rede e, se a aba for recarregada, retoma o mesmo pedido sem baixar de novo.
- **Validação**: serviço do pedido com cache e fila simulados (criar, andamento, erro, 404 para outro usuário e para id inexistente, URL inválida recusada antes de enfileirar); lógica de acompanhamento do front com servidor falso (espera, erro, 404, queda de rede curta e longa, 403). phpstan e `lint:container` limpos; fila e rotas conferidas em `debug:messenger` e `debug:router`.
- **Não testado**: um download real de 2h30 do X no servidor. Reiniciar o container (deploy) durante um download o interrompe.
- **Arquivos**: `DownloadController`, `PedidoDownloadService`, `BaixarVideoMessageHandler`, `BaixarVideoMessage`, `YtDlpClient`, `CompatibilizadorVideo`, `messenger.yaml`, `supervisord*.conf`, e `downloads-video` no front (`api.ts`, `types.ts`, `useFilaDownloadsStore.ts`, `utils/aguardarPedidoDownload.ts`).

---

### ✅ Melhoria 284 — Editor de Mídias: Exportar Vídeos no Download e Exportar Só Uma Mídia

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: com 11 imagens e 4 vídeos, ao exportar tudo só saíram as imagens; e não dava para abrir uma mídia e exportar só ela.
- **Causa**: o destino "ZIP" chamava a exportação só com as fotos (o modal avisava que vídeos não entravam e não oferecia outro jeito de baixá-los); e o modal só conhecia "Selecionadas" e "Tudo", ignorando a mídia aberta.
- **Solução**: o destino virou "Baixar no computador": as imagens vão no ZIP e cada vídeo é renderizado pelo servidor (um de cada vez, `apenas_baixar`) e baixado como arquivo. O modal ganhou "Só esta mídia", escolhida por padrão quando há uma foto ou vídeo aberto, e mostra o nome dela.
- **Validação**: no Chromium com a API simulada, 2 fotos e 1 vídeo: "Baixar no computador" com tudo baixou o ZIP das fotos e o `teste.mp4`; com o vídeo aberto, só 1 exportação e 1 download; com uma foto aberta, o modal diz 1 imagem e 0 vídeo. tsc e Biome limpos no editor de mídias.
- **Não testado**: com os seus 4 vídeos reais no servidor (renderização de verdade). O navegador pode pedir permissão para baixar vários arquivos.
- **Arquivos**: `web/features/editor-midias/EditorMidias.tsx`, `components/ModalExportarMidias.tsx`, `hooks/useExportacaoVideos.ts`.

---

### ✅ Melhoria 283 — Lyrix: YouTube no Chromium Continuava Sem Letra

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: depois de atualizar o Lyrix para a 1.8.0, "Love You Like A Love Song - Selena Gomez (Slowed + Reverb)" continuava "sem letra".
- **Causa**: o Chromium no Linux publica a música no MPRIS sem o endereço do vídeo. Sem o endereço o serviço mandava `origem=outro` e o servidor não interpretava o título (a M282 só reconhecia vídeo pelo endereço `youtube.com`). Por isso os códigos eram `busca:...` e não `yt:...`. A busca em si já achava a letra (3:09 de original contra 4:07 tocando, ritmo ×0,77).
- **Solução**: o serviço manda `origem=navegador` quando o player é um navegador sem endereço. O servidor, nesse caso, só usa a leitura de vídeo se o título tiver `Artista - Música` ou marca de slowed/sped up; o resto segue o caminho de antes. Sem código de faixa, o código de cache vem do título completo (antes, do trecho antes do hífen, que juntava versões diferentes do mesmo vídeo). Lyrix 1.8.1.
- **Validação**: ver no relatório da entrega (teste na API de produção com o título exato e `origem=navegador`).
- **Arquivos**: `letra-painel/core/mpris.py`, `letra-painel/core/servico.py`, `src/Service/LetraPainel/ObterLetraPainelService.php`, `src/Domain/LetraPainel/InterpretadorTituloVideo.php`.

---

### ✅ Melhoria 282 — Lyrix: Letra para Músicas do YouTube e Velocidade em Versões Slowed e Sped Up

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: ouvindo no YouTube normal o Lyrix só mostrava capa e nome, sem letra (no Spotify tem). Pediu letra também no YouTube, e que detecte versões slowed ou sped up e ajuste a rolagem pela música original (original 3:00 contra slowed 3:30 = letra mais lenta), com opção de aumentar e diminuir a velocidade, além do ajuste de atraso que já existia.
- **Causa**: o player do YouTube informa o título do vídeo ("Artista - Música (slowed + reverb)") e o canal como artista, e a busca de letra só aceitava faixas com duração ±4 s da que toca, o que nunca ocorre numa versão alterada.
- **Solução**: o serviço manda `origem=video`; o servidor interpreta o título (limpa o ruído, separa artista e música tentando as duas ordens, detecta slowed ou sped up) e busca no LRCLIB sem a trava de duração, escolhendo a duração mais repetida entre as letras achadas. A resposta traz `versaoAlterada` e `duracaoOriginalMs` (migração com 2 colunas em `letra_musica_pronuncia`). O serviço calcula o ritmo (original ÷ tocando) e multiplica a posição antes de achar a linha. Ajuste manual por música: menu do applet (mais lenta/rápida 5% e 1%, Automática), Shift + roda do mouse e `cirqueirax-letra ritmo`. Lyrix 1.8.0.
- **Validação**: 17 títulos reais do histórico do usuário passaram pelo interpretador; 9 músicas reais foram buscadas no LRCLIB com as durações tocando e todas vieram sincronizadas, com ritmo entre ×0,72 e ×0,91. Simulação do serviço Python: com Arctic Monkeys slowed (5:33 contra 4:33) a primeira linha entra em 35,5 s tocando (29,1 s no original), ritmo ×0,82; Spotify, duração igual e razão absurda ficam em ×1. phpstan, lint do container e mapeamento do Doctrine limpos; `py_compile` e `node --check` ok.
- **Limites**: não testado no applet do Cinnamon com o YouTube de verdade (só a conta e o menu por simulação); o ritmo automático é estimativa, então versões em loop ou com cauda de reverb longa pedem o ajuste manual. Remixes sem equivalente no LRCLIB continuam sem letra.
- **Arquivos**: `src/Domain/LetraPainel/InterpretadorTituloVideo.php`, `src/Infra/Lrclib/LrclibClient.php`, `src/Service/LetraPainel/ObterLetraPainelService.php`, `src/Entity/LetraMusicaPronuncia.php`, `migrations/Version20261221130000.php`, `letra-painel/core/` e o applet do Cinnamon.

---

### ✅ Melhoria 281 — Histórico de YouTube de 19 a 21/12 Registrado na Conta Principal

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: músicas ouvidas no YouTube normal (sábado, ontem e hoje) não estavam no histórico da conta principal; registrar a partir do histórico de exibição que o usuário colou.
- **O que foi feito**: 64 reproduções gravadas direto no banco de produção (script único, não é funcionalidade do sistema), na fonte `takeout` (tempo estimado, não exato), com a duração inteira de cada vídeo. Sábado 19/12: 16; ontem 20/12: 33; hoje 21/12: 15 (somadas às 3 que a extensão já tinha registrado de verdade). Repetições conforme o usuário disse: Arctic Monkeys 5 vezes hoje (2 já existiam, entraram mais 3) e 3 ontem, Legends Never Die 3 ontem, Dark Horse 1 ontem e 1 sábado. 5 vídeos novos criados e identificados como música; os outros 35 já estavam no catálogo. Projeção para a tela de música refeita (`app:musica:projetar-spotify -u 2 --sem-vinculo`).
- **Horários**: o YouTube não guarda a hora no histórico, então são aproximados: sábado 20:00–21:22, ontem 19:30–22:14, hoje 09:41–11:08 (Brasília), na ordem do histórico e uma música logo após a outra.
- **Decisões**: "Ariana Grande - bye" aparecia em "Hoje" só no JSON e não no texto colado, então não entrou hoje (só ontem e sábado). "stereo love" ficou em `revisar` (a IA não teve certeza de que é música) e só entra nos relatórios quando for confirmada. Nada foi apagado nem alterado nas reproduções existentes.
- **Desfazer**: as 64 linhas de `reproducao_youtube` são exatamente as com `usuario_id = 2`, `fonte = 'takeout'`, `importacao_youtube_uuid IS NULL` e `criado_em = '2026-12-21 11:21:13'` (horário de Brasília). Para reverter, apagar essas linhas e refazer a projeção com `app:musica:projetar-spotify -u 2 --sem-vinculo`. (O arquivo com os UUIDs ficava no container e sumiu no deploy seguinte.)
- **Arquivos**: nenhum do repositório; só este registro.

---

