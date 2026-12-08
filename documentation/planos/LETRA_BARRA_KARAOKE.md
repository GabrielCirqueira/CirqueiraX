# Especificação — Visual "Karaokê + próxima linha" na barra (M251)

> **Status**: implementado como **M251** (o número M249 já era de outra melhoria). **Data**: 8 de dezembro de 2026. As diferenças estão na seção 10, no fim.
> **Para quem vai implementar**: este documento descreve o visual escolhido por inteiro, em texto. Não é preciso ver o rascunho. Medidas, cores, estados, opções e regras estão aqui.
> Base: M248 (letra na barra já funcionando) — [LETRA_PAINEL.md](../funcionalidades/LETRA_PAINEL.md) e [planos/LETRA_BARRA_TAREFAS.md](LETRA_BARRA_TAREFAS.md).
> Rascunho visual (para humanos): canvas "Letra na barra — rascunhos de layout", quadro "C configurável · protótipo".

---

## 0. Resumo em uma frase

Na barra aparece **um ícone redondo do player** e **a linha atual da música**, que **vai se pintando de verde** conforme é cantada. Ao lado, **apagada**, a **próxima linha**. O espaço ocupado na barra tem **largura fixa**. Em música **em português** aparece a letra normal. Em música **em inglês** aparece a **pronúncia** no tipo escolhido (Simples, Clara ou Fala natural), no lugar da letra ou embaixo dela. Cada parte liga e desliga nas configurações, e o layout se ajusta.

---

## 1. O que muda em relação ao que existe hoje (M248)

| Hoje (M248) | Passa a ser (M249) |
| :--- | :--- |
| Miniatura da capa do álbum à esquerda | **Ícone redondo do player** (ou equalizador, ou nada) |
| Equalizador de barras sempre visível | Opcional, no lugar do ícone |
| Linha verde de progresso **embaixo** do texto, quase encostando nas letras | **Removida.** O progresso aparece **pintando o próprio texto** |
| Fundo em "pílula" mais largo que o texto, com sobra vazia à direita | **Sem fundo.** O texto fica direto sobre a barra. A largura reservada é invisível |
| Modo de duas linhas cortando a linha de baixo, e altura mudando entre estados | Duas linhas só no modo "pronúncia embaixo", com tamanhos calculados pela altura da barra, sem cortar |
| Opções `mostrar`, `textoLongo`, `letreiro`, `alternar`, `letraNaoIngles`, `linhasMistas` | Substituídas pelas opções da seção 5 |
| Applet entra na zona da direita, entre os aplicativos e a bandeja | Instalador coloca o applet na **zona da esquerda**, logo depois do menu (seção 8) |

---

## 2. Anatomia (da esquerda para a direita)

Medidas para uma barra de **40 px** de altura (a do Mint do Gabriel). Para outras alturas, use as proporções entre parênteses, onde `H` é a altura da barra em pixels.

```
┌──────────────────────────── espaço reservado (largura fixa) ────────────────────────────┐
│ (●♪)  We were dancing│ till the morning light   ›  Holding on to every word…             │
│ ícone  └─ verde ─────┘└──── branco ───────────┘  sep.  próxima linha (apagada)           │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

| Peça | Tamanho em H = 40 | Regra geral | Cor |
| :--- | :--- | :--- | :--- |
| Caixa do applet (invisível) | altura 32 px; largura 190 / 250 / 300 px (compacta / normal / larga) | altura `H − 8` | sem fundo, sem borda |
| Espaço entre as peças | 6 px | — | — |
| Ícone do player | círculo de 17 px, com uma nota musical branca de 9 px no centro | `≈ 0,42·H` | fundo por player: Spotify `#1f9d5c`, navegador/YouTube Music `#c4302b`, outros `#5865a8` |
| Equalizador (se escolhido no lugar do ícone) | 3 barras de 2 px de largura, 2 px de espaço, altura variando de 2 a 11 px | — | `#3ecf8e` |
| Linha atual (modo de uma linha) | 11 px, negrito | `≈ 0,28·H`, mínimo 10 px | parte cantada `#3ecf8e`, resto `#ffffff` |
| Linha atual (modo duas linhas) | 10 px, negrito | — | igual |
| Pronúncia embaixo (modo duas linhas) | 9 px, normal | — | `#5ad19a` (não é pintada) |
| Separador "›" | 10 px | — | `#6d6c80` |
| Próxima linha | 9 px, normal | `≈ 0,22·H`, mínimo 9 px | `#8d8ca2` |
| Etiqueta de idioma (EN / PT) | 8 px, negrito, espaçamento de letras 0,06em, margem interna 1 px × 4 px, cantos 3 px | — | texto `#c9c8d8`, fundo `#3a394c` |
| Contagem até a 1ª linha ("0:12") | 9 px, negrito, margem interna 1 px × 5 px, cantos 10 px | — | texto `#16151f`, fundo `#3ecf8e` |
| Etiqueta "sem letra" | 9 px, margem interna 1 px × 6 px, cantos 10 px | — | texto `#c9c8d8`, fundo `#3a394c` |
| Barra de espera (instrumental) | 55 × 3 px, cantos 2 px | — | trilho `#3a394c`, preenchido `#3ecf8e` |
| Pontinhos de "buscando" | 3 círculos de 3,5 px com 2,5 px de espaço | — | `#f0a35b` |

- **Fonte**: a do tema da barra (não forçar outra). Todos os textos numa linha só, sem quebra.
- **Alinhamento**: tudo centralizado na vertical.
- No rascunho o espaço reservado aparece **tracejado**. Isso é só para mostrar a área no desenho. **No applet não há borda nem fundo.**

---

## 3. Estados (o que aparece em cada momento)

A ordem normal de uma música é: **Buscando → Introdução → Linha cantada ⇄ Instrumental → (Pausado a qualquer momento) → próxima música**.

### 3.1 Buscando a letra
Quando: a música trocou e a letra ainda não chegou do servidor (nem do cache).
- Ícone do player **cinza** (`#4a495c`).
- Texto: **título da música** (peso 500, branco).
- Depois: **3 pontinhos laranja** piscando um depois do outro (opacidade 0,25 → 1 → 0,25 em 1 s, com atraso de 0,2 s entre eles).

### 3.2 Introdução (antes da primeira linha)
Quando: a letra chegou e a posição ainda está antes do início da 1ª linha (descontando a antecipação).
- Ícone normal.
- Texto: **"Título — Artista"**, com o título em peso 500 branco e "— Artista" em peso normal `#a9a8bd`.
- **Etiqueta de idioma**: `EN`, `PT` ou `EN/PT` (letra misturada), conforme o idioma da letra inteira.
- **Contagem verde** com o tempo até a 1ª linha no formato `m:ss` ("0:12"), atualizada a cada segundo. Some quando faltar menos de 1 s.

### 3.3 Linha cantada
Quando: existe uma linha atual com texto.
- Ícone normal (ou equalizador animado, ou nada, conforme a opção).
- **Linha principal**, pintada de verde até o ponto atual (seção 4.2).
- Se "Próxima linha" estiver ligada: **"›"** e depois a **próxima linha** apagada.
- O que é a "linha principal" depende do idioma da linha e das opções (seção 4.1).

### 3.4 Trecho instrumental
Quando: a linha atual do LRC está vazia ou é só "♪" (pausa da letra), ou já passaram mais de 6 s desde o início da linha atual e faltam mais de 4 s para a próxima.
- Ícone normal.
- **Barra de espera** (55 × 3 px) enchendo de verde do início do trecho até o início da próxima linha.
- Se "Próxima linha" estiver ligada: **"›"** e a próxima linha em `#a9a8bd` (um pouco mais clara que o normal, porque é a única informação).
- Se estiver desligada: **"♪ ♪ ♪"** em `#a9a8bd`, 11 px, com espaçamento de letras 0,3em.

### 3.5 Pausado
Quando: o player está pausado.
- No lugar do ícone: **círculo cinza** (`#3a394c`) com o **símbolo de pausa** (duas barras `#c9c8d8`).
- A linha atual continua visível, mas apagada: parte cantada `#5e8f77` e resto `#8d8ca2`.
- A próxima linha some.
- Se a opção existente `esconderPausado` estiver ligada, o applet some por inteiro, como hoje.

### 3.6 Sem letra sincronizada
Quando: o servidor respondeu `nao_encontrada`, `simples` (sem tempo) ou `instrumental`.
- Ícone normal.
- **"Título — Artista"**, como na introdução.
- Etiqueta **"sem letra"** (ou "instrumental", quando for o caso).
- Com `semLetra = nada`, o applet fica vazio. Use largura 0, para não deixar um buraco na barra.

### 3.7 Erro
Quando: token recusado (401), sem conexão e sem cache, ou serviço local parado.
- Ícone cinza.
- Texto curto em `#f0a35b`: "token recusado", "sem conexão" ou "serviço parado".
- O menu da setinha explica e oferece a ação ("Abrir configurações", "Tentar de novo").
- **Nunca** cair em "Título — Artista" sem dizer o motivo. Esse foi o bug relatado na M248.

---

## 4. Regras de comportamento

### 4.1 Idioma e pronúncia

O servidor já manda, **para cada linha**, `idioma` (`en`, `pt` ou `outro`) e as três escritas da pronúncia (`simples`, `pronuncia` = Clara e `falaNatural`). A regra é aplicada **linha por linha**:

| Idioma da linha | `pronunciaIngles` | Linha principal | Embaixo (duas linhas) | Próxima linha |
| :--- | :--- | :--- | :--- | :--- |
| `pt` ou `outro` | qualquer | letra | — | letra da próxima |
| `en` | `desligada` | letra | — | letra da próxima |
| `en` | `lugar` (padrão) | pronúncia no tipo escolhido | — | pronúncia da próxima, se ela for `en`; senão, a letra dela |
| `en` | `embaixo` | letra | pronúncia no tipo escolhido | letra da próxima |

- "Tipo escolhido" = opção `tipoPronuncia`: `simples` → campo `simples`, `clara` → campo `pronuncia`, `falaNatural` → campo `falaNatural`.
- Música em português com refrão em inglês: só as linhas do refrão mudam. O resto mostra a letra.
- Trocar uma opção no menu aplica **na hora**, sem pedir a letra de novo, porque as três escritas já estão em memória.
- A tradução **não** aparece na barra. Ela fica no balão ao passar o mouse e no menu ("Traduzir esta música"), como já é hoje.

### 4.2 Pintura (karaokê)

O LRC comum só tem o **início de cada linha**, não de cada palavra. Por isso a pintura é proporcional ao tempo da linha:

```
inicio  = inicioMs da linha atual
fim     = inicioMs da próxima linha
duracao = min(fim - inicio, max(1500, caracteres_da_linha × 85))   // evita pintar devagar demais quando há um intervalo longo depois
fracao  = clamp((posicaoAtual + antecipacao + ajuste - inicio) / duracao, 0, 1)
corte   = índice do primeiro espaço a partir de round(fracao × caracteres)   // pinta sempre até o fim da palavra
          (se não houver espaço depois, corte = caracteres)
pintado = texto[0 .. corte]   → cor #3ecf8e
resto   = texto[corte ..]     → cor #ffffff
```

- Recalcular a cada **50 ms**, mas **só redesenhar quando o `corte` mudar**.
- Se o LRC tiver tempo por palavra (formato estendido `<mm:ss.xx>palavra`), use o tempo da palavra no lugar da proporção. Isso é opcional e pode ficar para depois.
- No modo `lugar`, pinta-se a **pronúncia**, com a mesma fração.
- No modo `embaixo`, pinta-se só a **letra**. A pronúncia embaixo fica toda verde-clara (`#5ad19a`), sem pintura.
- Com `pintarLinha = false`, a linha inteira fica branca.
- Ao trocar de linha: a linha nova entra com um *fade* de 150 ms (opacidade 0 → 1). Sem deslizar, para não chamar atenção demais.

### 4.3 Largura fixa e o que encolhe primeiro

O applet ocupa **sempre a mesma largura** (190, 250 ou 300 px em H = 40). Assim a barra não "pula" a cada linha e os outros itens nunca são empurrados.

Distribuição do espaço, nesta ordem:
1. Peças fixas: ícone ou equalizador, etiquetas e espaços.
2. **Linha principal** na largura natural dela.
3. Se sobrarem **≥ 40 px**: mostrar "›" e a **próxima linha** no que sobrar, cortada com "…".
4. Se sobrarem menos de 40 px: esconder "›" e a próxima linha.
5. Se a linha principal sozinha não couber: cortar a linha principal com "…".

Ou seja: **a próxima linha encolhe e some primeiro; a linha atual é a última a ser cortada.**

Com `semLetra = nada` e sem música tocando, a largura vai a 0.

### 4.4 Modo de duas linhas (só com `pronunciaIngles = embaixo` e linha `en`)

- Coluna com a letra em cima (10 px negrito) e a pronúncia embaixo (9 px), espaço de 1 px entre elas, altura de linha 1,15.
- Soma em H = 40: 11,5 + 1 + 10,4 ≈ 23 px, dentro dos 32 px da caixa. **Nada pode ser cortado em cima nem embaixo.**
- Em barras mais baixas (H < 32), não usar duas linhas: cair para o modo `lugar`.
- Linhas em português, na mesma música, continuam em **uma** linha de 11 px. A caixa mantém a altura, então a barra não muda de tamanho.

---

## 5. Configurações

Ficam em `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php` (lista de chaves, valores e padrões). Valem para a conta. A largura também pode ser definida só no computador, como hoje.

| Chave | Valores | Padrão | Rótulo na tela |
| :--- | :--- | :--- | :--- |
| `pronunciaIngles` | `desligada`, `lugar`, `embaixo` | `lugar` | Pronúncia nas músicas em inglês: Desligada · No lugar da letra · Embaixo da letra |
| `tipoPronuncia` | `simples`, `clara`, `falaNatural` | `simples` | Tipo de pronúncia: Simples · Clara · Fala natural |
| `proximaLinha` | sim/não | sim | Mostrar a próxima linha |
| `pintarLinha` | sim/não | sim | Pintar a linha enquanto é cantada (karaokê) |
| `iconeEsquerda` | `player`, `equalizador`, `nenhum` | `player` | Ícone à esquerda: Player · Equalizador · Nenhum |
| `largura` | `compacta`, `normal`, `larga` | `normal` | Largura na barra |
| `mostrarIdioma` | sim/não | sim | Mostrar EN/PT na introdução |
| `contagemIntro` | sim/não | sim | Mostrar contagem até a primeira linha |
| `antecipacaoMs` | 0–2000 | 400 | Antecipar a linha (ms) — **já existe** |
| `esconderPausado` | sim/não | **não** (antes era sim) | Esconder quando pausado — **já existe** |
| `semLetra` | `titulo`, `nada` | `titulo` | Música sem letra sincronizada — **já existe** |
| `player` | `auto`, `spotify`, `navegador`, nome | `auto` | De qual player ler — **já existe** |
| `tooltip` | `pronunciaETraducao`, `nada` | `pronunciaETraducao` | Ao passar o mouse — **já existe** |

**Chaves que saem**: `mostrar`, `intervaloAlternar`, `textoLongo`, `velocidadeLetreiro`, `letraNaoIngles`, `linhasMistas` e `tamanhoFonte` (o tamanho agora vem da altura da barra).

**Conversão das preferências já salvas**: usuários que já têm preferências guardadas não podem perder tudo. Na leitura (`PreferenciasLetraPainelService`), converta:
- `modoPronuncia` → `tipoPronuncia` (mesmo valor);
- `mostrar = letra` → `pronunciaIngles = desligada`;
- `mostrar = pronuncia` → `lugar`;
- `mostrar = letraEPronuncia` → `embaixo`;
- `mostrar = traducao` ou `alternar` → `lugar`;
- `largura` em caracteres → `compacta` se < 45, `normal` se < 70, `larga` acima disso.

Descarte as chaves antigas ao salvar.

---

## 6. O que fazer em cada parte do sistema

### 6.1 Backend (Symfony)

1. `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php`: trocar a lista de chaves pela da seção 5, com valores aceitos e padrões.
2. `PreferenciasLetraPainelService` (ou o equivalente em `src/Service/LetraPainel/`): conversão das chaves antigas (seção 5).
3. Rota de letra do painel (`GET /api/v1/letra-painel/letra`): conferir que cada linha devolve `inicioMs`, `texto`, `idioma`, `simples`, `pronuncia` e `falaNatural`, e que a letra inteira devolve `idioma` (`en`, `pt`, `misto`, `outro`). Pela documentação da M248 isso já existe. Só confirmar.
4. Nenhuma tabela nova.

### 6.2 Serviço local (Python, `letra-painel/`)

Hoje o serviço publica o **texto pronto**. Para pintar a 20 quadros por segundo sem inundar o D-Bus, ele passa a publicar o **estado estruturado**, e o applet calcula a pintura localmente.

1. **Nova propriedade D-Bus `EstadoJson`** (string com JSON) e sinal `Mudou`, disparado **só quando algo muda**: troca de linha, de estado, de opção, pausa, avanço manual ou correção de posição (a cada ~2 s).

```json
{
  "estado": "buscando | intro | linha | instrumental | pausado | semLetra | erro",
  "erro": null,
  "player": "spotify | navegador | outro",
  "titulo": "Morning Light",
  "artista": "The Example Band",
  "idiomaMusica": "en | pt | misto | outro",
  "posicaoMs": 83250,
  "posicaoLidaEm": 1765203121.512,
  "tocando": true,
  "inicioPrimeiraLinhaMs": 12000,
  "linha": {
    "inicioMs": 81000, "fimMs": 85200,
    "principal": "ui uer dénsin tiu de mórnin laiti",
    "embaixo": null,
    "idioma": "en"
  },
  "proxima": { "inicioMs": 85200, "texto": "roudin on tu évri uérdi iu sédi" },
  "opcoes": { "proximaLinha": true, "pintarLinha": true, "iconeEsquerda": "player", "largura": "normal", "mostrarIdioma": true, "contagemIntro": true, "antecipacaoMs": 400, "ajusteMs": 0 }
}
```

   - `principal`, `embaixo` e `proxima.texto` já saem com a regra de idioma e pronúncia da seção 4.1 aplicada. O applet não decide idioma, só desenha.
   - `fimMs` já vem com o limite de duração da seção 4.2.
   - O applet calcula a posição atual como `posicaoMs + (agora − posicaoLidaEm) × 1000` enquanto `tocando` for verdadeiro.
2. **Instrumental** (seção 3.4) é decidido no serviço.
3. **Erros**: preencher `estado = "erro"` com `erro` = `token`, `rede` ou `semCache`. Nunca cair em "semLetra" por causa de um erro.
4. Manter as propriedades antigas (`Texto` etc.) por uma versão, para quem ainda não atualizou o applet.
5. **Saídas de texto** (`saida --waybar` e `saida --genmon`): montam a linha com marcação Pango (`<span foreground="#3ecf8e">…</span>…`) **4 vezes por segundo**. As duas barras aceitam Pango. Próxima linha e largura seguem as mesmas regras, contando em caracteres: compacta 28, normal 38, larga 46.
6. Aumentar `letra-painel/VERSAO` (ex.: 1.1.0).

### 6.3 Applet do Cinnamon (`letra-painel/adaptadores/cinnamon/letra-painel@cirqueirax/`)

**Estrutura de widgets** (`applet.js`):

```
this.actor (do Applet.Applet)
└── St.BoxLayout  caixa       style_class "cxl-caixa", largura fixa, clip_to_allocation = true
    ├── St.Widget  icone      círculo do player (St.Bin com St.Icon da nota) OU equalizador (3 St.Widget) OU nada
    ├── St.BoxLayout coluna   vertical: true
    │   ├── St.Label linhaPrincipal   clutter_text: use_markup = true, ellipsize = END
    │   └── St.Label linhaEmbaixo     visível só no modo duas linhas
    ├── St.Label etiquetaIdioma       "EN"/"PT" (só na introdução)
    ├── St.Label contagem             "0:12" (só na introdução)
    ├── St.Widget barraEspera         trilho + preenchido (só no instrumental)
    ├── St.Label separador            "›"
    └── St.Label proximaLinha         ellipsize = END
```

**Passo a passo:**
1. Ao iniciar: ler `EstadoJson` e ligar no sinal `Mudou` do serviço `com.cirqueirax.LetraPainel` (Gio.DBusProxy).
2. Em cada `Mudou`: guardar o estado, mostrar e esconder as peças do estado atual (seção 3) e aplicar a largura (seção 4.3).
3. **Laço de 50 ms** (`Mainloop.timeout_add(50, …)`), ativo só quando `estado` for `linha` ou `instrumental` e `tocando` for verdadeiro:
   - calcular a posição atual e o `corte` (seção 4.2);
   - se o `corte` mudou: `linhaPrincipal.clutter_text.set_markup('<span foreground="#3ecf8e">' + esc(pintado) + '</span>' + esc(resto))`, com `esc = GLib.markup_escape_text`;
   - no instrumental: atualizar a largura do preenchido da barra de espera.
   - Parar o laço quando pausado ou fora desses estados, para não gastar CPU.
4. **Contagem da introdução**: timer de 1 s, só no estado `intro`.
5. **Distribuição da largura** (seção 4.3): depois de colocar os textos, medir com `get_preferred_width(-1)` a linha principal e as peças fixas. Calcular o que sobra para a próxima linha. Se for < 40 px, esconder separador e próxima linha. Fixar a largura da próxima linha com `set_width(sobra)`. Fazer isso na troca de linha ou de opção, **não** a cada 50 ms.
6. **Tamanhos de fonte** pela altura real: `H = this._panelHeight` (ou `this.actor.get_parent().height`), aplicando as proporções da seção 2 com `set_style('font-size: Npx')`.
7. **Troca de linha**: `linhaPrincipal.opacity = 0` e `ease({ opacity: 255, duration: 150 })`.
8. **Equalizador**: 3 `St.Widget` cuja altura alterna entre 2 e 11 px com `ease` em loop (900 ms, alternando, com atraso de 300 ms entre eles). Parar quando pausado.
9. **Pontinhos de "buscando"**: 3 `St.Widget` redondos, opacidade 64 → 255 em loop de 1 s, atraso de 200 ms entre eles.
10. **Mouse**: clique abre o menu; rolar a roda ajusta a sincronia em ±0,5 s (`AjustarSincronia`); clique do meio pausa ou toca (MPRIS `PlayPause`).
11. **Balão (tooltip)**: letra original, pronúncia e tradução (quando houver) da linha atual. Em português, só a letra e "Título — Artista".

**`stylesheet.css`** (novo ou atualizado):

```css
.cxl-caixa      { spacing: 6px; padding: 0 4px; }
.cxl-icone      { width: 17px; height: 17px; border-radius: 9px; }
.cxl-principal  { font-weight: bold; color: #ffffff; }
.cxl-embaixo    { color: #5ad19a; }
.cxl-separador  { color: #6d6c80; }
.cxl-proxima    { color: #8d8ca2; }
.cxl-idioma     { font-size: 8px; font-weight: bold; color: #c9c8d8; background-color: #3a394c; border-radius: 3px; padding: 1px 4px; }
.cxl-contagem   { font-size: 9px; font-weight: bold; color: #16151f; background-color: #3ecf8e; border-radius: 10px; padding: 1px 5px; }
.cxl-semletra   { font-size: 9px; color: #c9c8d8; background-color: #3a394c; border-radius: 10px; padding: 1px 6px; }
.cxl-espera     { width: 55px; height: 3px; border-radius: 2px; background-color: #3a394c; }
.cxl-espera-on  { height: 3px; border-radius: 2px; background-color: #3ecf8e; }
.cxl-erro       { color: #f0a35b; }
.cxl-pausado .cxl-principal { color: #8d8ca2; }
```

(Os tamanhos de fonte da linha principal, da de baixo e da próxima vêm do código, pelo passo 6.)

**Menu da setinha** (`PopupMenu`), de cima para baixo:
1. Cabeçalho: "Título — Artista", com o idioma e o status embaixo ("Inglês · lendo Spotify" ou "Token recusado").
2. **Pronúncia nas músicas em inglês**: 3 itens de escolha única com bolinha (`PopupMenuItem` com `setOrnament(PopupMenu.Ornament.DOT)`): Desligada, No lugar da letra, Embaixo da letra.
3. **Tipo de pronúncia**: 3 itens de escolha única: Simples, Clara, Fala natural.
4. Chaves liga/desliga (`PopupSwitchMenuItem`): Próxima linha, Pintar a linha.
5. Submenu "Aparência": Ícone à esquerda (Player, Equalizador, Nenhum), Largura (Compacta, Normal, Larga).
6. Sincronia: −0,5 s · Zerar · +0,5 s, com o ajuste atual ("+1,0 s").
7. "Traduzir esta música", "Recarregar letra" e "Configurações…".

Cada mudança chama `DefinirPreferencia(chave, valor)` no serviço.

**Janela de configurações** (`settings-schema.json`): organizar em **páginas** com `layout` (`"type": "layout"` → `pages` → `sections`):
- **Letra e pronúncia**: pronunciaIngles (combobox), tipoPronuncia (combobox), proximaLinha (switch), pintarLinha (switch), semLetra (combobox).
- **Aparência**: iconeEsquerda (combobox), largura (combobox), mostrarIdioma (switch), contagemIntro (switch), tooltip (combobox), esconderPausado (switch).
- **Sincronia**: antecipacaoMs (spinbutton 0–2000, passo 50).
- **Avançado**: player (combobox).

Corrigir o bug do campo "Tamanho da letra" aparecendo vazio. O campo sai, porque `tamanhoFonte` foi removido.

### 6.4 Site (React)

1. `PreferenciasLetraPainel` (em `/musica/gerenciar`, seção "Letra na barra de tarefas"): trocar o formulário pelas chaves da seção 5, com os mesmos rótulos e agrupamentos da janela do Cinnamon. Usar botões segmentados (como Simples · Clara · Fala natural na página de pronúncia) para as opções de 2 ou 3 valores.
2. `types.ts` e `api.ts`: tipos novos das preferências.
3. Opcional, mas recomendado: uma **prévia ao vivo** da barra no formulário, com a mesma lógica da seção 4 e um seletor "Música em inglês / Música em português", como no protótipo.

### 6.5 Instalador (`letra-painel/servico/instalar.sh`)

1. **Posição na barra**: no Cinnamon, ler `gsettings get org.cinnamon enabled-applets`. Se `letra-painel@cirqueirax` não estiver na lista, adicionar `'panel1:left:1:letra-painel@cirqueirax:<id livre>'`, logo depois do menu (posição 1 da zona da esquerda). Se já estiver em outra zona, **não mover** (o usuário pode ter escolhido) e só avisar como mover.
2. Depois de instalar ou atualizar o applet: oferecer reiniciar o Cinnamon (`cinnamon --replace &` ou o aviso "Ctrl+Alt+Esc").
3. **Visual do terminal**: cabeçalho com nome e versão; passos numerados `[1/5] … ✓` com cores ANSI (verde para ok, amarelo para aviso, vermelho para erro); spinner no passo do Python; no fim, um quadro com conexão ("conectado como …"), player detectado e música tocando. Sem dependências extras.

---

## 7. Textos de exemplo (para testar e para a prévia do site)

Use estes textos inventados. **Não** use letras reais de músicas em código, testes ou documentação.

| Campo | Inglês | Português |
| :--- | :--- | :--- |
| Título — Artista | Morning Light — The Example Band | Café Esfriou — Banda Exemplo |
| Linha atual (letra) | We were dancing till the morning light | Volta pra casa que o café esfriou |
| Próxima linha (letra) | Holding on to every word you said | E a saudade sentou no meu lugar |
| Pronúncia Simples (atual / próxima) | ui uer dénsin tiu de mórnin laiti / roudin on tu évri uérdi iu sédi | — |
| Pronúncia Clara (atual / próxima) | uí uâr DÉN-sin TÍL dâ MÓR-nin LÁIT / RÔU-din ÓN tu É-vri UÂRD iu SÉD | — |
| Fala natural (atual / próxima) | uí uâr DÉN-sin til-dâ MÓR-nin LÁIT / RÔU-di-nón tâ É-vri UÂRD iu SÉD | — |

(As pronúncias acima são ilustrativas. Na prática elas vêm do motor de pronúncia.)

---

## 8. Critérios de aceite

1. Música em **português**: aparece a letra normal, pintando de verde, com a próxima linha ao lado. Nenhuma pronúncia.
2. Música em **inglês**, padrão: aparece a **pronúncia Simples no lugar da letra**, pintando, com a próxima pronúncia ao lado.
3. Trocar no menu para **Clara** ou **Fala natural**: a barra muda na hora, sem piscar "buscando".
4. Trocar para **Embaixo da letra**: duas linhas, nada cortado em cima ou embaixo numa barra de 40 px.
5. **Desligada**: música em inglês mostra só a letra.
6. Música em português com **refrão em inglês**: só as linhas do refrão mostram pronúncia.
7. Desligar **Próxima linha**: o "›" e a próxima somem, e a linha atual tem mais espaço.
8. Desligar **Pintar a linha**: a linha inteira fica branca.
9. A **largura do applet não muda** entre uma linha e outra, e os aplicativos da barra não encolhem.
10. Linha longa: a próxima linha encolhe e some antes. A linha atual só é cortada com "…" se nem ela couber.
11. **Introdução**: "Título — Artista", EN/PT e a contagem descendo até a 1ª linha.
12. **Instrumental**: barra de espera enchendo e próxima linha (ou "♪ ♪ ♪").
13. **Pausado**: ícone de pausa, texto apagado e laço de 50 ms parado (conferir no `top` que o uso de CPU do Cinnamon não sobe).
14. **Token recusado** ou **sem rede**: aparece o motivo em laranja, nunca só o título.
15. Instalação nova: o applet já aparece na **zona da esquerda**, depois do menu.
16. Preferências antigas convertidas sem erro (seção 5).
17. Waybar/genmon: mesma regra de idioma e pronúncia, com a pintura atualizando 4 vezes por segundo.

---

## 9. Documentação a atualizar ao terminar

- `documentation/funcionalidades/LETRA_PAINEL.md`: estados, opções novas e o `EstadoJson`.
- `documentation/progresso/melhorias/MELHORIAS.md` e `MELHORIAS_13.md`: entrada **M249**.
- Este arquivo: status "implementado" e o que mudou em relação ao planejado.

---

## 10. Diferenças na implementação

- A chave de largura é `larguraBarra`: o programa já instalado esperava um número em `largura` e quebraria.
- A API continua mandando `pronuncia.{simples,clara,natural}`; `falaNatural` lê o campo `natural`.
- Não há propriedade D-Bus `EstadoJson` nem as antigas: o JSON sai pelo método `Obter` e pelo sinal `Mudou`.
- O instrumental por intervalo longo só começa se sobrarem 4 s depois da espera, para a linha antiga não voltar antes da próxima.
- O LRC com tempo por palavra ficou para depois.
- **M252**: o usuário pediu de volta o menu de player e os ajustes que esta especificação mandava remover. Voltaram o menu, os tamanhos, a largura em pixels e as opções de texto; a capa e outros liga/desliga viraram preferências. As larguras passaram a 240, 360 e 480 px. Onde este documento disser que uma opção sai, vale o `OpcoesPreferenciaLetraPainel.php`.
