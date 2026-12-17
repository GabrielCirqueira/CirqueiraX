# Branding do Ecossistema CirqueiraX

> Identidade comum aos programas que levam a marca, dentro ou fora da aplicação web: nome, símbolo, cores, tipografia e estilo. Regras de componentes da aplicação web ficam em [DESIGN.md](DESIGN.md).

**Atualizado em:** 16/12/2026

---

## 1. O ecossistema

O CirqueiraX é o hub. Os outros programas funcionam por conta própria e se reconhecem pelo mesmo desenho de ícone, pelas mesmas cores e pelo mesmo jeito de escrever o nome.

| Programa | O que é | Fala com o servidor? | Ícone |
| :--- | :--- | :--- | :--- |
| CirqueiraX | Aplicação web, o hub | É o servidor | Existe |
| MixerX | Programa em Rust que trata a voz do microfone e o som do PC | Não | Existe |
| CirqueiraX Shot | Captura de tela com anotações, Linux | Não | Aplicado |
| ClipV | Histórico da área de transferência, Linux | Não | Aplicado |
| Lyrix | Letra sincronizada na barra de tarefas, Linux | Sim, com token | Aplicado |
| CirqueiraX — YouTube Music | Extensão que registra o que toca | Sim, com token | Aplicado |
| YT Music Spotify Skin | Extensão só visual | Não | Aplicado |
| Agente de prints | Serviço que envia capturas | Sim, com token | Aplicado |

## 2. Regras do símbolo

1. Tela de 64 × 64, com cantos de raio 14 e fundo `#141816`.
2. Desenho dentro da área central de 36 × 36, de (14,14) a (50,50).
3. Metade esquerda `#00ba9c`, metade direita `#ffffff`, divididas em x = 32.
4. Só duas cores chapadas: sem gradiente, sombra, contorno ou transparência.
5. Só linhas retas. Horizontais, verticais e diagonais de 29°: 5 × 9 em relação à vertical ou à horizontal.
6. Uma ideia por ícone, legível em 16 px. Vãos de pelo menos 2 unidades.
7. Contorno simétrico. Exceção: quando o sentido exige direção, como o play.

### Versões

| Arquivo | Esquerda | Direita | Onde usar |
| :--- | :--- | :--- | :--- |
| `<nome>.svg` | `#00ba9c` | `#ffffff` | Padrão: ícone do programa, aba, loja |
| `<nome>-sem-fundo-escuro.svg` | `#00ba9c` | `#ffffff` | Dentro de tela escura |
| `<nome>-sem-fundo-claro.svg` | `#00ba9c` | `#141816` | Dentro de tela clara |
| `<nome>-symbolic.svg` | `currentColor` | `currentColor` | Barra do sistema e bandeja |

## 3. Ícones que já existem

| Ícone | Desenho | Origem das medidas |
| :--- | :--- | :--- |
| CirqueiraX | X de duas peças, como duas setas apontando para o centro | `public/favicon.svg` |
| MixerX | Onda sonora: cinco barras com topo e base inclinados, a do meio dividida entre as duas cores | Medido numa captura de tela de 30 px |

O SVG do MixerX neste documento é uma reconstrução. Se houver diferença, vale o arquivo original do repositório do MixerX.

## 4. Ícones propostos

| Programa | Desenho | Por quê |
| :--- | :--- | :--- |
| CirqueiraX Shot | Quatro cantos de mira com um losango no centro | Seleção de área; o losango usa a mesma linha central do X |
| ClipV | Prancheta com um V vazado | Área de transferência, a inicial do nome e o Super+V |
| Lyrix | Balão com duas linhas vazadas | Letra cantada: linha atual e próxima |
| CirqueiraX — YouTube Music | Play com uma fatia separada à esquerda | Toca e registra o que tocou |
| YT Music Spotify Skin | Uma camada sobre a outra | Só troca a camada visual |
| Agente de prints | Seta subindo de uma bandeja | Envio automático da pasta para o servidor |

Os ícones das extensões não usam logo nem cor do YouTube ou do Spotify.

### Ícones das funções, dentro dos programas

O símbolo de duas cores identifica o programa. Botões e menus usam Lucide, em uma cor só, traço 2.

| Programa | Função → ícone Lucide |
| :--- | :--- |
| MixerX | Início `house` · Perfis `wand-sparkles` · Ajustes `sliders-horizontal` · Vozes `sparkles` · Testar mic `mic` · Áudio `speaker` · Equalizador `headphones` · Configurações `settings` |
| CirqueiraX Shot | Mover `mouse-pointer-2` · Pincel `brush` · Marca-texto `highlighter` · Linha `slash` · Seta `move-up-right` · Retângulo `square` · Elipse `circle` · Texto `type` · Números `list-ordered` · Pixelar `grid-3x3` |
| ClipV | Texto `text` · Link `link` · Cor `palette` · Imagem `image` · Arquivo `file` · Fixar `pin` · Apagar `trash-2` · Pausar captura `pause` · Abrir o Shot `camera` |
| Lyrix | Letra `align-left` · Pronúncia `audio-lines` · Tradução `languages` · Fila `list-music` · Volume `volume-2` · Sincronia `timer` |
| CirqueiraX — YouTube Music | Lendo `activity` · Tocar `play` · Token `key-round` |
| YT Music Spotify Skin | Biblioteca `library` · Tabela `table` · Tocando agora `panel-right` |
| Agente de prints | Pasta vigiada `folder-search` · Envio `upload` · Status `activity` · Teste de conexão `plug` |

## 5. Cores

| Papel | Hex | Uso |
| :--- | :--- | :--- |
| Símbolo | `#00ba9c` | Metade esquerda dos ícones. Não usar em botão |
| Fundo do ícone | `#141816` | Quadrado do ícone |
| Verde da interface | `#009966` | Botão principal, item ativo |
| Verde no hover | `#007e51` | Hover do botão; texto verde em fundo claro |
| Verde claro | `#2dba84` | Destaque do nome, ícones e status em tela escura |
| Fundo escuro | `#121315` | Janela |
| Painel escuro | `#161717` | Cartões |
| Elevado escuro | `#212423` | Campos, botões secundários, item ativo do menu |
| Borda escura | `#252927` | Contorno de cartões |
| Fundo claro | `#f8f9fa` | Janela |
| Painel claro | `#ffffff` | Cartões |
| Cinzas | `#f9fbfa` a `#191b1a` | Textos e superfícies, levemente esverdeados |

"Elevado escuro" e "borda escura" foram medidos na captura do MixerX.

### Contraste

| Combinação | Razão | Leitura |
| :--- | :--- | :--- |
| `#2dba84` sobre `#121315` | 7,5 | Serve para qualquer texto |
| `#ffffff` sobre `#007e51` | 5,1 | Serve para qualquer texto |
| `#ffffff` sobre `#009966` | 3,7 | Só texto grande ou em negrito a partir de 14 pt |
| `#2dba84` ou `#00ba9c` sobre branco | 2,5 | Não usar em texto |

## 6. Nome e tipografia

- Nomes em Poppins Bold ou mais pesada, letras um pouco juntas. Textos em Lato.
- A letra de assinatura, no fim do nome, vai em `#2dba84` na tela escura e `#007e51` na clara: Cirqueira**X**, Mixer**X**, Clip**V**, Lyri**x**.
- Nomes descritivos ficam em uma cor só: CirqueiraX Shot, CirqueiraX — YouTube Music, YT Music Spotify Skin, Agente de prints.
- Grafia: CirqueiraX, com C e X maiúsculos, em todo lugar.
- Assinatura dos programas externos: símbolo X e "CirqueiraX" em cinza no rodapé, como no MixerX.

## 7. Estilo de interface

- Referências: Linear, Vercel e macOS Sonoma. Tema escuro é o padrão dos programas externos.
- Cantos: cartões e janelas `xl`, botões e campos `lg`, etiquetas `md`, círculo só para o que é redondo.
- Cartões com tamanhos diferentes em grade de 12 colunas, que vira uma coluna em tela estreita.
- Um botão verde por tela. Os outros são escuros com borda.
- Todo elemento clicável reage ao mouse e ao foco.
- Textos na interface dizem o que aconteceu e o que fazer, em português simples.
- Exceções: a página de música da aplicação web e a YT Music Spotify Skin têm visual próprio por dentro.

## 8. Programa novo e pendências

### Passos para um programa novo

1. Escolher um nome curto, de preferência com letra de assinatura no fim.
2. Escolher uma única ideia para o ícone e desenhar pelas regras da seção 2.
3. Conferir em 64, 32 e 16 px, no escuro e no claro.
4. Exportar as quatro versões em SVG e o PNG de 16 a 512 px.
5. Usar as cores da seção 5 e as fontes da seção 6.
6. Pôr a assinatura no rodapé e a entrada em Serviços externos, se houver download.
7. Registrar o programa nas seções 1 e 4 e o SVG na seção 9.

### Pendências

- [ ] Aprovar os seis ícones propostos.
- [ ] Trocar o `</>` pelo X no menu, no topo do celular e no login.
- [x] Corrigir "cirqueiraX" para "CirqueiraX" no tema do ClipV e no Shot (login e rodapé do MixerX continuam).
- [ ] Comparar o SVG do MixerX com o arquivo original.
- [ ] Decidir os cantos: o DESIGN.md pede `xl`, `lg` e `md`; a melhoria M121 registra 8 px e pílula.
- [x] MixerX entrou na página Serviços externos, com download pelas versões do GitHub.

## 9. Código dos ícones

Cada bloco é o SVG completo da versão padrão. Para a versão sem fundo, apague o `<rect>`.

### CirqueiraX (`cirqueirax.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M14 14 L27 14 L32 23 L32 41 L27 50 L14 50 L24 32 Z"/>
  <path fill="#ffffff" d="M50 14 L37 14 L32 23 L32 41 L37 50 L50 50 L40 32 Z"/>
</svg>
```

### MixerX (`mixerx.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M32 14 L28 16.22 L28 47.78 L32 50 Z M26 20 L21 22.78 L21 41.22 L26 44 Z M19 26 L14 28.78 L14 35.22 L19 38 Z"/>
  <path fill="#ffffff" d="M32 14 L36 16.22 L36 47.78 L32 50 Z M38 20 L43 22.78 L43 41.22 L38 44 Z M45 26 L50 28.78 L50 35.22 L45 38 Z"/>
</svg>
```

### CirqueiraX Shot (`shot.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M14 14 L28 14 L25 19.4 L20 19.4 L20 25 L14 28.33 Z M14 50 L28 50 L25 44.6 L20 44.6 L20 39 L14 35.67 Z M32 23 L27 32 L32 41 Z"/>
  <path fill="#ffffff" d="M50 14 L36 14 L39 19.4 L44 19.4 L44 25 L50 28.33 Z M50 50 L36 50 L39 44.6 L44 44.6 L44 39 L50 35.67 Z M32 23 L37 32 L32 41 Z"/>
</svg>
```

### ClipV (`clipv.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M14 18 L22 18 L24.22 14 L32 14 L32 34.4 L26.22 24 L19 24 L32 47.4 L32 50 L14 50 Z"/>
  <path fill="#ffffff" d="M50 18 L42 18 L39.78 14 L32 14 L32 34.4 L37.78 24 L45 24 L32 47.4 L32 50 L50 50 Z"/>
</svg>
```

### Lyrix (`lyrix.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M14 14 L32 14 L32 21 L22.78 21 L20 26 L32 26 L32 30 L27.78 30 L25 35 L32 35 L32 50 L27 41 L14 41 Z"/>
  <path fill="#ffffff" d="M50 14 L32 14 L32 21 L41.22 21 L44 26 L32 26 L32 30 L36.22 30 L39 35 L32 35 L32 50 L37 41 L50 41 Z"/>
</svg>
```

### CirqueiraX — YouTube Music (`youtube-music.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M17.6 14 L22 16.44 L22 47.56 L17.6 50 Z M25 18.11 L32 22 L32 42 L25 45.89 Z"/>
  <path fill="#ffffff" d="M32 22 L50 32 L32 42 Z"/>
</svg>
```

### YT Music Spotify Skin (`spotify-skin.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M32 14 L14 24 L32 34 Z M14 29 L32 39 L32 50 L14 40 Z"/>
  <path fill="#ffffff" d="M32 14 L50 24 L32 34 Z M50 29 L32 39 L32 50 L50 40 Z"/>
</svg>
```

### Agente de prints (`agente-prints.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141816"/>
  <path fill="#00ba9c" d="M32 14 L22 32 L28 32 L28 40 L32 40 Z M14 30 L20 33.33 L20 44 L32 44 L32 50 L14 50 Z"/>
  <path fill="#ffffff" d="M32 14 L42 32 L36 32 L36 40 L32 40 Z M50 30 L44 33.33 L44 44 L32 44 L32 50 L50 50 Z"/>
</svg>
```
