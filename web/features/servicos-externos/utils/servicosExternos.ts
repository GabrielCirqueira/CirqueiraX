import { ANCORA_LETRA_PAINEL } from '@/features/letra-painel/utils/letraPainel'
import {
  AVISO_TOKEN_UNICO,
  EXPLICACAO_EXTENSAO,
  PASSOS_INSTALAR_EXTENSAO,
  URL_DOWNLOAD_EXTENSAO_YOUTUBE,
  VERSAO_EXTENSAO_YOUTUBE,
} from '@/features/youtube-music/utils/extensaoYoutubeMusic'
import {
  DESTAQUES_EXTENSAO_YTM_SPOTIFY_SKIN,
  EXPLICACAO_EXTENSAO_YTM_SPOTIFY_SKIN,
  PASSOS_INSTALAR_EXTENSAO_YTM_SPOTIFY_SKIN,
  URL_DOWNLOAD_EXTENSAO_YTM_SPOTIFY_SKIN,
  VERSAO_EXTENSAO_YTM_SPOTIFY_SKIN,
} from '@/features/youtube-music/utils/extensaoYtmSpotifySkin'
import versaoAgente from '../../../../agente/VERSAO?raw'
import versaoCirqueiraShot from '../../../../cirqueirashot/VERSAO?raw'
import versaoClipV from '../../../../clipv/VERSAO?raw'
import versaoLetraPainel from '../../../../letra-painel/VERSAO?raw'
import type { ServicoExterno, ServicoSemInstalacao } from '../types'

const VERSAO_LETRA_PAINEL = versaoLetraPainel.trim()
const VERSAO_AGENTE = versaoAgente.trim()
const VERSAO_SHOT = versaoCirqueiraShot.trim()
const VERSAO_CLIPV = versaoClipV.trim()

export const URL_DOWNLOAD_LETRA_PAINEL = `/build/letra-painel/cirqueirax-letra-painel-${VERSAO_LETRA_PAINEL}.tar.gz`
export const URL_DOWNLOAD_AGENTE = `/build/ferramentas/beamx-${VERSAO_AGENTE}.zip`
export const URL_DOWNLOAD_SHOT = `/build/ferramentas/snapx-${VERSAO_SHOT}.tar.gz`
export const URL_DOWNLOAD_CLIPV = `/build/ferramentas/stashx-${VERSAO_CLIPV}.tar.gz`

export const URL_RELEASES_MIXERX = 'https://github.com/GabrielCirqueira/mixerX/releases'

const ROTA_CONEXAO_YOUTUBE_MUSIC = '/musica/gerenciar#conexao-youtube-music'
const ROTA_LETRA_PAINEL = `/musica/gerenciar#${ANCORA_LETRA_PAINEL}`

const AVISO_CHROME =
  'Funciona no Chrome e em navegadores baseados em Chromium (Edge, Brave). A instalação é "sem compactação" porque a extensão não está na loja do Chrome.'

function comandoDeInstalacaoLetraPainel(origem: string): string {
  return `curl -fsSL ${origem}/build/letra-painel/instalar.sh | CIRQUEIRAX_URL=${origem} bash`
}

function passosPrograma(arquivo: string, pasta: string) {
  return [
    {
      texto: 'Baixe o pacote com o botão acima e abra o terminal na pasta onde ele ficou.',
    },
    {
      texto: 'Extraia o pacote e entre na pasta criada.',
      comando: `tar xzf ${arquivo} && cd ${pasta}`,
    },
    {
      texto:
        'Rode o instalador como seu usuário, sem sudo. Se faltar algum pacote do sistema, ele pede a senha sozinho.',
      comando: 'bash install.sh',
    },
  ]
}

export function montarServicosExternos(origem: string): ServicoExterno[] {
  return [
    {
      id: 'mixerx',
      nome: 'MixerX',
      categoria: 'Programa para Windows e Linux',
      plataformas: ['Windows', 'Linux'],
      versao: '1.2.2',
      logo: '/servicos/mixerx.svg',
      marca: ['Mixer', 'X'],
      resumo:
        'Limpa a voz do microfone com IA local para Discord, OBS e jogos, e equaliza o som do PC nos seus fones, em tempo real.',
      comoFunciona: [
        'O MixerX tem dois tratamentos que funcionam separados ou juntos. O primeiro cuida do microfone: tira ruído de ventilador e teclado com a IA DeepFilterNet3 (embutida, sem baixar nada), aplica uma cadeia de estúdio e manda o resultado para um microfone virtual.',
        'O segundo é o Equalizador do PC: captura o som que o computador toca, passa pelo equalizador de 10 bandas, reforço de graves, compressor e limitador em estéreo de verdade, e toca nos seus fones ou caixas.',
        'No Linux ele cria sozinho o microfone virtual "MixerX Microfone" e desvia a saída de som. No Windows usa o VB-Audio Virtual Cable para o microfone e um aparelho virtual livre para capturar o som do PC.',
        'É um programa à parte, feito em Rust com Tauri, e não conversa com o servidor do CirqueiraX.',
      ],
      recursos: [
        'Remoção de ruído com IA local, sem enviar áudio para a internet, com proteção para não cortar palavras curtas.',
        'Cadeia completa de estúdio: passa-alta, anti-zumbido, noise gate, EQ de 6 bandas, de-esser, compressor e limitador.',
        '34 vozes divertidas (esquilo, robô, caverna, rádio antigo e muitas outras), com controle de intensidade.',
        '9 perfis prontos para o microfone, como Discord e jogos, Headset, Notebook e Teclado barulhento.',
        'Testar meu mic: ouve a própria voz nos fones e grava 10 s para comparar antes e depois.',
        'Equalizador do PC com 14 perfis prontos (Graves fortes, Rock, Cinema, Jogos, Volume extra e outros).',
        'Reconecta sozinho se o microfone ou os fones forem desligados, com atalhos globais, bandeja do sistema e aviso "MUTADO" sobre os jogos.',
        'Modos Fácil, Completo e Avançado, com ajuste automático do ganho em 5 s.',
      ],
      requisitos: [
        'Windows ou Linux de 64 bits.',
        'No Windows: VB-Audio Virtual Cable para o microfone virtual. O próprio programa mostra o passo a passo.',
        'No Linux: PulseAudio ou PipeWire (nada para instalar à parte).',
      ],
      downloads: [
        {
          rotulo: 'Baixar no GitHub (versões)',
          url: URL_RELEASES_MIXERX,
          externo: true,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar no Windows',
          passos: [
            {
              texto:
                'Na página de versões, baixe o instalador MixerX_<versão>_x64-setup.exe da versão mais nova.',
            },
            {
              texto:
                'Abra o instalador (em português) e siga até o fim. A IA já vem dentro do programa.',
            },
            {
              texto:
                'Abra o MixerX e siga o assistente de boas-vindas. Para o Discord, escolha "CABLE Output" como microfone.',
            },
          ],
        },
        {
          titulo: 'Instalar no Linux',
          passos: [
            {
              texto:
                'Na página de versões, baixe o pacote .deb (Debian, Ubuntu, Mint) ou o .AppImage (qualquer distribuição).',
            },
            {
              texto:
                'No .deb, instale pelo terminal na pasta do download. No .AppImage, dê permissão e abra.',
              comando: 'sudo apt install ./MixerX*.deb',
            },
            { texto: 'No Discord ou OBS, escolha "MixerX Microfone" como microfone.' },
          ],
        },
      ],
      atualizar: [
        'Baixe a versão mais nova na mesma página e instale por cima. Perfis e configurações ficam guardados na pasta de dados do seu usuário.',
      ],
      remover: [
        'Windows: Configurações → Aplicativos → MixerX → Desinstalar. Linux: "sudo apt remove mixerx" ou apague o arquivo .AppImage.',
        'Se tiver instalado o VB-Cable só para o MixerX, desinstale-o separadamente.',
      ],
      avisos: [
        'O Equalizador do PC pede uma saída virtual livre no Windows. Se nenhum som chegar ao programa, siga o guia de 4 passos que aparece na página do equalizador.',
      ],
    },
    {
      id: 'extensao-youtube-music',
      nome: 'TrackX',
      categoria: 'Extensão do navegador',
      plataformas: ['Chrome', 'Edge', 'Brave'],
      versao: VERSAO_EXTENSAO_YOUTUBE,
      logo: '/servicos/extensao-youtube-music.svg',
      marca: ['Track', 'X'],
      resumo:
        'Registra no CirqueiraX o que você ouve no YouTube Music deste computador e toca no YouTube Music as músicas que você escolher aqui.',
      comoFunciona: [
        EXPLICACAO_EXTENSAO.replace('pela conexão acima', 'pela conexão da conta'),
        'A extensão só conversa com music.youtube.com, www.youtube.com e este servidor. Cada computador usa um token próprio, que você gera na página de gerenciamento da música e pode revogar a qualquer momento.',
        AVISO_TOKEN_UNICO,
      ],
      recursos: [
        'Horário exato, tempo ouvido e pulos de cada música.',
        'Botão ▶ dos relatórios toca a faixa direto no YouTube Music do computador.',
        'Popup com o estado da aba ("Lendo: nome da música") e botão para salvar o token.',
        'Funciona com a aba do navegador ou com o YouTube Music instalado como app do Chrome.',
        'Também registra músicas tocadas no YouTube normal (www.youtube.com): só vídeos da categoria Música, sem Shorts. No popup dá para ligar "Registrar também vídeos que não são música".',
      ],
      requisitos: [
        'Navegador Chrome ou Chromium com "Modo do desenvolvedor" ligado em chrome://extensions.',
        'Conta no CirqueiraX com acesso à Música para gerar o token.',
        'Opcional: o histórico do YouTube Music também é registrado pelo servidor, sem extensão.',
      ],
      downloads: [
        {
          rotulo: `Baixar a extensão (versão ${VERSAO_EXTENSAO_YOUTUBE})`,
          url: URL_DOWNLOAD_EXTENSAO_YOUTUBE,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar no Chrome',
          passos: PASSOS_INSTALAR_EXTENSAO.slice(0, 6).map((texto) => ({ texto })),
        },
      ],
      atualizar: [PASSOS_INSTALAR_EXTENSAO[6] ?? ''],
      remover: [
        'Em chrome://extensions, clique em "Remover" na extensão TrackX.',
        'Para parar de receber o que o aparelho envia, revogue o computador na página de gerenciamento da música.',
      ],
      avisos: [AVISO_CHROME],
      ligacao: { rotulo: 'Gerar o token da extensão', rota: ROTA_CONEXAO_YOUTUBE_MUSIC },
    },
    {
      id: 'extensao-ytm-spotify-skin',
      nome: 'SkinX',
      categoria: 'Extensão do navegador',
      plataformas: ['Chrome', 'Edge', 'Brave'],
      versao: VERSAO_EXTENSAO_YTM_SPOTIFY_SKIN,
      logo: '/servicos/extensao-ytm-spotify-skin.svg',
      marca: ['Skin', 'X'],
      resumo:
        'Deixa o YouTube Music com o layout do Spotify e mantém o destaque vermelho do YouTube.',
      comoFunciona: [
        EXPLICACAO_EXTENSAO_YTM_SPOTIFY_SKIN.replace(
          'a captura continua na extensão de cima',
          'a captura continua na extensão TrackX'
        ),
        'Ela só muda o visual da página do YouTube Music: não precisa de token, não tem login e não envia nada para o CirqueiraX. Pede acesso a music.youtube.com e às imagens que a página já carrega.',
      ],
      recursos: DESTAQUES_EXTENSAO_YTM_SPOTIFY_SKIN,
      requisitos: [
        'Navegador Chrome ou Chromium com "Modo do desenvolvedor" ligado em chrome://extensions.',
        'Nenhuma conta ou token.',
      ],
      downloads: [
        {
          rotulo: `Baixar a extensão (versão ${VERSAO_EXTENSAO_YTM_SPOTIFY_SKIN})`,
          url: URL_DOWNLOAD_EXTENSAO_YTM_SPOTIFY_SKIN,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar no Chrome',
          passos: PASSOS_INSTALAR_EXTENSAO_YTM_SPOTIFY_SKIN.slice(0, 4).map((texto) => ({ texto })),
        },
      ],
      atualizar: [PASSOS_INSTALAR_EXTENSAO_YTM_SPOTIFY_SKIN[4] ?? ''],
      remover: ['Em chrome://extensions, clique em "Remover" na extensão SkinX.'],
      avisos: [AVISO_CHROME],
    },
    {
      id: 'lyrix',
      nome: 'Lyrix',
      categoria: 'Applet e serviço para Linux',
      plataformas: ['Linux Mint (Cinnamon)', 'XFCE', 'Waybar e Polybar'],
      versao: VERSAO_LETRA_PAINEL,
      logo: '/servicos/lyrix.svg',
      marca: ['Lyri', 'x'],
      resumo:
        'O Lyrix mostra na barra de tarefas do Linux a linha da letra que está tocando, sincronizada, com pronúncia, tradução, fila de reprodução e volume.',
      comoFunciona: [
        'Um serviço em Python lê a música que toca no player do computador (Spotify, por exemplo) pelo padrão MPRIS e pede a letra ao CirqueiraX. A letra, a pronúncia e a tradução vêm do servidor; o tempo é acompanhado localmente.',
        'No Cinnamon, o applet desenha a linha atual na barra. Clique abre o menu (letra, fila, o que mostrar, aparência e posições), Ctrl + clique pausa, Ctrl + rodinha muda o volume e a rodinha ajusta a sincronia.',
        'Escolher uma música na fila faz o Spotify pular direto para ela (conta Premium). Sem Premium, o serviço avança com o som mudo para você não ouvir as músicas do meio.',
        'Para falar com o servidor, o computador usa um token próprio, gerado no site e guardado só na sua máquina.',
      ],
      recursos: [
        'Letra sincronizada com karaokê, próxima linha e capa da música.',
        'Pronúncia e tradução abaixo da letra original, com tamanho e cor próprios.',
        'Fila de reprodução, controle de volume e botão de pausa na barra.',
        'Posição de cada peça (esquerda ou direita), ações do mouse e aparência configuráveis.',
        'No XFCE, Waybar e Polybar o instalador mostra o módulo para você adicionar à barra.',
      ],
      requisitos: [
        'Linux com Python 3 e um player compatível com MPRIS (Spotify, navegador etc.).',
        'Cinnamon para o applet completo; outros ambientes recebem um módulo de barra mais simples.',
        'Token de computador gerado no CirqueiraX.',
        'Escolher música na fila exige Spotify Premium.',
      ],
      downloads: [
        {
          rotulo: `Baixar o pacote (versão ${VERSAO_LETRA_PAINEL})`,
          url: URL_DOWNLOAD_LETRA_PAINEL,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar pelo terminal (recomendado)',
          passos: [
            {
              texto:
                'Gere o token em "Computadores conectados" (botão abaixo), dando um nome para este computador, e copie.',
            },
            {
              texto: 'Abra o terminal no Linux e rode o comando, sem sudo.',
              comando: comandoDeInstalacaoLetraPainel(origem),
            },
            { texto: 'Cole o token quando o instalador pedir (Ctrl+Shift+V e Enter).' },
            {
              texto:
                'Toque uma música. No Cinnamon o applet já aparece à esquerda do painel; em outros ambientes siga a dica que o instalador mostrar.',
            },
          ],
        },
      ],
      atualizar: [
        'Rode o mesmo comando de instalação de novo. O token e as preferências são mantidos.',
      ],
      remover: [
        'Rode o desinstalador. Ele mantém o token por padrão; para apagar tudo, acrescente --tudo.',
        'bash ~/.local/share/cirqueirax-letra-painel/app/servico/desinstalar.sh',
        'Depois revogue o computador no site se não for usar de novo.',
      ],
      avisos: [
        'O pacote .tar.gz do botão é o mesmo que o instalador baixa; use o comando acima, que cuida do resto.',
      ],
      ligacao: { rotulo: 'Gerar o token do computador', rota: ROTA_LETRA_PAINEL },
    },
    {
      id: 'agente-prints',
      nome: 'BeamX',
      categoria: 'Serviço em segundo plano',
      plataformas: ['Windows', 'Linux', 'macOS', 'WSL2'],
      versao: VERSAO_AGENTE,
      logo: '/servicos/agente-prints.svg',
      marca: ['Beam', 'X'],
      resumo:
        'Vigia a pasta de capturas de tela do computador e envia cada print novo ao CirqueiraX, que o categoriza sozinho.',
      comoFunciona: [
        'Um programa em Python fica em segundo plano e observa a pasta de screenshots. Quando um print novo aparece, ele espera o arquivo terminar de ser gravado, calcula a assinatura SHA-256 e envia a imagem pela API.',
        'Prints já enviados são ignorados (o agente guarda as assinaturas num arquivo local). Se a conexão falhar, ele tenta de novo com espera crescente; token inválido interrompe na hora.',
        'No servidor, o token do agente define a origem (empresa ou pessoal) e o print cai na categoria Prints, com envio ao Google Fotos se estiver vinculado.',
      ],
      recursos: [
        'Envio automático e sem duplicar, sem abrir nada.',
        'Inicia junto com o sistema (Windows, systemd no Linux, launchd no macOS).',
        'Comandos de status, teste de conexão e configuração (python agente.py status, test, config).',
        'No WSL2 vigia pastas do Windows com polling.',
      ],
      requisitos: [
        'Python 3.10 ou superior com pip e venv.',
        'Token do agente (começa com cx_ag_), emitido pelo administrador do CirqueiraX.',
        'Saber a pasta onde o sistema salva as capturas de tela.',
      ],
      downloads: [
        {
          rotulo: `Baixar o agente (versão ${VERSAO_AGENTE})`,
          url: URL_DOWNLOAD_AGENTE,
        },
      ],
      roteiros: [
        {
          titulo: 'Windows',
          passos: [
            { texto: 'Baixe o pacote e extraia numa pasta qualquer.' },
            {
              texto:
                'No PowerShell, dentro da pasta extraída, rode o assistente. Ele pergunta a URL do servidor e o token, copia o agente para %LOCALAPPDATA%\\CirqueiraX\\agente e inicia junto com o Windows.',
              comando: 'python agente\\agente.py install',
            },
          ],
        },
        {
          titulo: 'Linux',
          passos: [
            { texto: 'Baixe o pacote e extraia (o arquivo é um .zip).' },
            {
              texto: `Crie o arquivo .env a partir do exemplo e edite três linhas: SERVER_URL=${origem}/api/v1/ingestao/print, AGENT_TOKEN com o seu token e WATCH_DIR com a pasta das capturas.`,
              comando: 'cd agente && cp env/.env.pessoal.example .env && nano .env',
            },
            {
              texto: 'Rode o instalador do serviço (systemd de usuário).',
              comando: 'bash servico/instalar-servico-linux.sh',
            },
          ],
        },
        {
          titulo: 'WSL2',
          passos: [
            { texto: 'Baixe o pacote e extraia dentro do WSL.' },
            {
              texto:
                'Rode o assistente: ele configura a pasta em /mnt/c/... e liga o polling, porque essa montagem não avisa sobre arquivos novos.',
              comando: 'python3 agente/agente.py install',
            },
            { texto: 'Use só um agente por máquina: o do Windows ou o do WSL.' },
          ],
        },
        {
          titulo: 'macOS',
          passos: [
            {
              texto:
                'Baixe o pacote, extraia e crie o .env como no Linux (SERVER_URL, AGENT_TOKEN e WATCH_DIR).',
            },
            {
              texto:
                'Edite o arquivo com.cirqueirax.agente.plist para apontar para a pasta do agente, copie e carregue.',
              comando:
                'cp servico/com.cirqueirax.agente.plist ~/Library/LaunchAgents/ && launchctl load ~/Library/LaunchAgents/com.cirqueirax.agente.plist',
            },
          ],
        },
      ],
      atualizar: [
        'Baixe o pacote novo, extraia por cima e rode o instalador do seu sistema de novo. O arquivo .env e o histórico de enviados são mantidos.',
      ],
      remover: [
        'Windows: apague %LOCALAPPDATA%\\CirqueiraX\\agente e o arquivo cirqueirax-agente.vbs da pasta Inicializar (shell:startup).',
        'Linux: systemctl --user disable --now cirqueirax-agente.service e apague ~/.config/systemd/user/cirqueirax-agente.service.',
        'macOS: launchctl unload ~/Library/LaunchAgents/com.cirqueirax.agente.plist e apague o arquivo.',
        'Peça ao administrador para revogar o token do agente.',
      ],
      avisos: [
        'O token do agente é gerado pelo administrador no servidor. Sem ele, o agente não envia nada.',
      ],
    },
    {
      id: 'cirqueirax-shot',
      nome: 'SnapX',
      categoria: 'Programa para Linux',
      plataformas: ['Linux Mint (Cinnamon, X11)'],
      versao: VERSAO_SHOT,
      logo: '/servicos/cirqueirax-shot.svg',
      marca: ['Snap', 'X'],
      resumo:
        'Captura de tela com anotações: congela a tela, você escolhe a área e desenha por cima antes de copiar ou salvar.',
      comoFunciona: [
        'Ao apertar Print, a tela congela na hora (vídeos e animações param) e escurece um pouco. Você arrasta para escolher a área ou clica numa janela para pegá-la inteira, e anota por cima com a barra de ferramentas fixa no topo.',
        'Ao copiar, a imagem vai para a área de transferência (Ctrl+V cola) e, por padrão, também é salva em ~/Imagens/Capturas com data e hora. Se o StashX estiver instalado, a imagem entra no histórico dele.',
        'É um programa independente, que roda local e não envia nada pela internet. Se algo falhar ao abrir, o atalho cai para o gnome-screenshot.',
      ],
      recursos: [
        'Pincel, marca-texto, linha, seta, retângulo, elipse, texto, números e pixelar.',
        'Atalhos: V mover, P pincel, H marca-texto, L linha, A seta, R retângulo, E elipse, T texto, N número, B pixelar.',
        'Enter, Espaço ou Ctrl+C copia; Ctrl+S salva como; Ctrl+Z e Ctrl+Y desfazem e refazem; Ctrl+A pega a tela inteira.',
        'Configura sozinho Print, Shift+Print e Shift+Super+S no Cinnamon e guarda o que essas teclas faziam antes.',
      ],
      requisitos: [
        'Linux Mint 22.1 Cinnamon em X11. GNOME e Wayland não são suportados.',
        'Pacotes que o instalador cuida: python3-gi, GTK 3, xclip, libnotify, librsvg e outros (pede a senha se faltar algum).',
      ],
      downloads: [
        {
          rotulo: `Baixar o SnapX (versão ${VERSAO_SHOT})`,
          url: URL_DOWNLOAD_SHOT,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar',
          passos: [
            ...passosPrograma(`snapx-${VERSAO_SHOT}.tar.gz`, 'SnapX'),
            { texto: 'Aperte Print para capturar a tela.' },
          ],
        },
      ],
      atualizar: ['Baixe o pacote novo, extraia e rode "bash install.sh" de novo.'],
      remover: [
        'Dentro da pasta extraída, rode "bash uninstall.sh". Ele devolve as teclas de Print como estavam.',
        'As imagens salvas em Imagens/Capturas são mantidas.',
      ],
      avisos: [
        'Se Print não abrir o editor, confira em Configurações do sistema → Teclado → Atalhos o item "SnapX - Captura de tela". Para não copiar a imagem, instale o xclip.',
        'O pixelar é aplicado na imagem final e não dá para reverter depois de copiada.',
      ],
    },
    {
      id: 'clipv',
      nome: 'StashX',
      categoria: 'Programa e applet para Linux',
      plataformas: ['Linux Mint (Cinnamon, X11)'],
      versao: VERSAO_CLIPV,
      logo: '/servicos/clipv.svg',
      marca: ['Stash', 'X'],
      resumo:
        'O "Win+V" do Linux: histórico de tudo que você copia (textos, links, cores, imagens e arquivos), aberto com Super+V.',
      comoFunciona: [
        'Um serviço em segundo plano observa a área de transferência e guarda cada cópia num banco SQLite em ~/.local/share/clipv, com as imagens em PNG. O applet coloca um ícone na barra do Cinnamon e a janela abre com Super+V.',
        'Tudo fica no seu computador, sem criptografia, e nada é enviado para a internet. Senhas copiadas de gerenciadores que marcam o conteúdo como secreto (como o KeePassXC) são ignoradas; as copiadas de navegadores e terminais são gravadas, então pause a captura ou apague o item antes.',
        'Combina com o SnapX: o que o SnapX copia entra no histórico, e o ícone de câmera do StashX abre o SnapX.',
      ],
      recursos: [
        'Busca no histórico inteiro só de digitar; filtros por tipo com Tab.',
        'Colar com clique, Enter, Shift+Enter (sem formatação) ou Ctrl+1 a Ctrl+9.',
        'Fixar itens no topo (Ctrl+P) e apagar de verdade (Del ou lixeira).',
        'Temas (cirqueiraX escuro, Escuro, Claro, Meia-noite, Preto puro e do sistema), cor de destaque, tamanho, limite de itens e pausa.',
      ],
      requisitos: [
        'Linux Mint 22.1 Cinnamon em X11 para a instalação completa. XFCE e MATE usam ícone na bandeja; GNOME e Wayland não são suportados.',
        'Pacotes que o instalador cuida: python3-gi, GTK 3, xapp, xdotool e outros (pede a senha se faltar algum).',
      ],
      downloads: [
        {
          rotulo: `Baixar o StashX (versão ${VERSAO_CLIPV})`,
          url: URL_DOWNLOAD_CLIPV,
        },
      ],
      roteiros: [
        {
          titulo: 'Instalar',
          passos: [
            ...passosPrograma(`stashx-${VERSAO_CLIPV}.tar.gz`, 'StashX'),
            { texto: 'Copie qualquer coisa e aperte Super+V (tecla Windows + V).' },
          ],
        },
      ],
      atualizar: [
        'Baixe o pacote novo, extraia e rode "bash install.sh" de novo. O histórico é preservado.',
      ],
      remover: [
        'Dentro da pasta extraída, rode "bash uninstall.sh" para manter o histórico, ou "bash uninstall.sh --apagar-historico" para remover tudo.',
        'Para levar o histórico a outro PC, feche o StashX (~/.local/bin/clipv quit) e copie a pasta ~/.local/share/clipv.',
      ],
      avisos: [
        'Se Super+V não abrir, confira em Configurações do sistema → Teclado → Atalhos o item "StashX". Se o ícone não aparecer, adicione o applet "StashX - Área de transferência" pelo botão direito na barra.',
      ],
    },
  ]
}

export const SERVICOS_SEM_INSTALACAO: ServicoSemInstalacao[] = [
  {
    id: 'historico-youtube-music-servidor',
    nome: 'Histórico do YouTube Music sem extensão',
    resumo:
      'O servidor registra o que você ouve no YouTube Music em qualquer aparelho, sem instalar nada no computador ou no celular.',
    detalhes: [
      'Funciona pela conexão com a conta, em Música → Gerenciar. O que toca no celular ou na TV entra estimado.',
      'A extensão "TrackX" é opcional e deixa os horários e pulos exatos no computador.',
    ],
  },
  {
    id: 'syncthing',
    nome: 'Syncthing',
    resumo:
      'Replica as mídias organizadas pelo CirqueiraX para o celular e para outros computadores. O CirqueiraX só grava na pasta compartilhada; o Syncthing faz o resto.',
    detalhes: [
      'Você instala o Syncthing por conta própria (no Android, o Syncthing-Fork) e compartilha a pasta de mídias.',
      'A aba Sincronização fica no dashboard do administrador principal.',
    ],
  },
]
