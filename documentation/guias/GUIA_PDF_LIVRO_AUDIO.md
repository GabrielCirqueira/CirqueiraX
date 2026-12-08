# Guia: como escrever um PDF para o Livro para Áudio

O Livro para Áudio só ouve o texto escrito do PDF, linha por linha, e a voz lê o que sobra depois de uma limpeza automática. Para o áudio sair claro, o PDF precisa ser um texto corrido, pensado para ser lido em voz alta.

Detalhes técnicos da funcionalidade: [funcionalidades/LIVROS_AUDIO.md](../funcionalidades/LIVROS_AUDIO.md).

---

## 1. Como o sistema lê o seu PDF

O sistema faz o mesmo que você faria se selecionasse todo o texto do PDF com o mouse e colasse num bloco de notas. Depois limpa esse texto e entrega para a voz.

1. **Pega só o texto selecionável.** Imagens, gráficos, prints e texto dentro de imagem não existem para ele. Um PDF escaneado (foto de páginas) dá erro, porque não tem texto nenhum.
2. **Lê na ordem dos blocos da página.** De cima para baixo; se a página tem duas colunas, lê a coluna da esquerda inteira e depois a da direita. Caixas laterais e quadros soltos entram onde o sistema achar que cabem, às vezes no meio de uma frase.
3. **Joga fora cabeçalho e rodapé.** Uma linha no topo (10% de cima) ou no pé (8% de baixo) da página que se repete em 3 páginas ou mais é apagada. Número de página sozinho numa linha também.
4. **Joga fora linhas sem letra nem número.** Linhas só com traços, pontinhos, estrelas ou setas somem.
5. **Reconhece títulos pelo tamanho da letra.** Uma linha com fonte pelo menos 20% maior que o texto normal vira título e ganha um ponto final, que vira uma pausa. Título quebrado em duas linhas vira uma frase só.
6. **Reconhece começo de capítulo.** Além do título grande, uma linha que começa com "Capítulo 1", "Capítulo IV", "Parte 2" ou "Chapter 3" marca um capítulo novo.
7. **Trata notas de rodapé.** Texto de letra pequena no pé da página é tratado como nota. No modo padrão, os marcadores como (5), [5] ou o número pequeno em cima da palavra somem, e a nota é lida no fim do capítulo como "Nota 5. …".
8. **Junta palavras quebradas.** "narra-" no fim de uma linha e "ção" na seguinte viram "narração".
9. **Emenda as linhas.** A voz lê tudo como um texto contínuo. As pausas vêm da pontuação, não da quebra de linha nem do espaço em branco.
10. **Descobre o idioma** pelas primeiras páginas (até umas 30 mil letras) e usa as regras de leitura dessa língua.

No leitor, o índice de capítulos vem dos marcadores do PDF (os "bookmarks" que aparecem na lateral de um leitor de PDF). Se o PDF não tiver marcadores, o sistema monta o índice com as linhas de letra bem maior que o texto.

Uma palavra que a voz pronuncia errado pode ser corrigida depois, no dicionário de pronúncia do próprio livro.

---

## 2. O que atrapalha a escuta

Tudo o que só faz sentido olhando a página vira ruído no áudio. A voz não vê linhas, cores, posições nem colunas: só ouve palavras numa fila.

| O que tem no PDF | O que acontece no áudio |
| --- | --- |
| Tabela | Cada linha vira uma fila de palavras e números sem nome de coluna: "Janeiro 1200 15% sim". Com colunas bem espaçadas, pode até ler a tabela coluna por coluna. Você perde qual número é de quê. |
| Símbolos (→, ✓, ★, ≥, ±, •, emoji) | A voz pode ler o nome do símbolo, ler outra coisa ou pular. Não dá para confiar em nenhum deles. Linhas feitas só de símbolos somem. |
| Duas colunas, caixas laterais, quadros de destaque | O texto da caixa pode entrar no meio de um parágrafo da coluna principal. |
| Cabeçalho ou rodapé que muda a cada página | Como não se repete, não é reconhecido e é lido toda vez (por exemplo, o nome de cada seção no topo). |
| Texto pequeno na parte de baixo da página | É tratado como nota de rodapé e vai para o fim do capítulo, ou some, mesmo que seja texto normal. |
| Texto com letra maior no meio do parágrafo | Vira título: ganha ponto final e pausa no lugar errado. |
| Imagem, gráfico, print, diagrama | É ignorado. Se a explicação estava só na imagem, você não ouve nada. |
| Lista sem pontuação | Os itens emendam numa frase só, sem pausa entre eles. |
| Link, e-mail, caminho de arquivo, código | Lido letra por letra ou pedaço por pedaço, longo e cansativo. |
| Siglas e abreviações ("p/", "qtd.", "obs.", "x") | Lidas de forma estranha ou soletradas. |
| Números romanos e números soltos | "II" pode virar "i i"; "3" sozinho na linha some, porque parece número de página. |
| PDF escaneado ou texto como imagem | Nada é lido. Se o PDF todo for assim, dá erro. |
| Texto em outro idioma no meio | É lido com o sotaque do idioma do livro. |

---

## 3. Regras de escrita

Escreva como se fosse ditar o texto para alguém que está dirigindo: tudo em frases completas, com pontuação, numa coluna só.

**Layout**

1. Uma coluna só, de margem a margem. Sem caixas, quadros, barras laterais nem texto solto pela página.
2. Mesmo tamanho de letra em todo o texto. Negrito e itálico podem: não mudam a leitura.
3. Nada de texto em letra pequena no pé da página, a não ser que seja de fato nota de rodapé.
4. Cabeçalho e rodapé: deixe vazios, ou com o mesmo texto em todas as páginas (por exemplo, só o nome do guia e o número da página).
5. Nada de texto dentro de imagem. Se precisar de imagem, explique em texto o que ela mostra.

**Títulos e capítulos**

6. Títulos com letra bem maior que o texto (por exemplo, 18 ou mais com o texto em 12), numa linha só, curtos.
7. Comece cada capítulo com "Capítulo 1", "Capítulo 2"… em algarismos, na mesma linha do nome: "Capítulo 3. Como montar o treino".
8. Use os estilos de título do Word ou do Google Docs (Título 1, Título 2). Assim o PDF sai com marcadores e o índice do leitor fica certo.

**Frases e pontuação**

9. Frases curtas, até umas 25 palavras. No áudio você não pode voltar o olho para reler.
10. Todo pedaço de texto termina com ponto, inclusive itens de lista. O ponto é o que cria a pausa.
11. Use vírgula onde quer uma pausa curta e ponto onde quer uma pausa maior. Dois pontos antes de uma explicação também funciona.
12. Nada de parênteses longos: viram um desvio difícil de acompanhar. Transforme em outra frase.

**Listas**

13. Anuncie a lista e quantos itens ela tem: "São três passos."
14. Comece cada item com uma palavra de ordem: "Primeiro, …", "Segundo, …", "Por último, …". A bolinha ou o número da lista não são ouvidos como separação.
15. Cada item termina com ponto.

**Números, siglas e palavras difíceis**

16. Números com a unidade escrita: "15 por cento", "3 quilos", "R$ 50" pode virar "50 reais".
17. Datas por extenso: "8 de dezembro de 2026", não "08/12/26".
18. Horários por extenso: "às 14 horas e 30 minutos".
19. Sem abreviações: "para", "quantidade", "observação", "vezes".
20. Sigla: escreva por extenso na primeira vez. Se a voz errar a sigla, use o dicionário de pronúncia do livro.
21. Nada de símbolos no lugar de palavras: "leva a" em vez de "→", "maior ou igual a" em vez de "≥", "certo" em vez de "✓".
22. Números romanos só em "Capítulo IV", e de preferência nem aí: use "Capítulo 4".
23. Links: não escreva o endereço. Diga onde fica: "no site do Ministério da Saúde".

**Ritmo para estudar ouvindo**

24. Comece cada capítulo dizendo do que ele trata, em uma ou duas frases.
25. Termine cada capítulo com um resumo curto: "Resumindo: …".
26. Repita o nome do conceito em vez de "isso", "aquele" ou "o item acima". No áudio não existe "acima".
27. Um idioma só no guia inteiro. Termo estrangeiro, só quando não tem tradução.

---

## 4. Como transformar tabelas e outros elementos em texto falado

A regra é uma só: tudo o que você entende olhando precisa virar uma frase que você entenderia ouvindo.

**Tabelas**

Troque cada linha da tabela por uma frase que diz o nome de cada coluna junto do valor. Se a tabela for grande, diga antes o que ela compara e, no fim, a conclusão.

Em vez da tabela:

| Treino | Séries | Repetições | Descanso |
| --- | --- | --- | --- |
| Agachamento | 4 | 10 | 90 s |
| Supino | 3 | 12 | 60 s |

Escreva:

> São dois exercícios. Agachamento: 4 séries de 10 repetições, com 90 segundos de descanso. Supino: 3 séries de 12 repetições, com 60 segundos de descanso.

Tabela muito grande (mais de umas 8 linhas): não leia linha por linha. Diga só o que importa: "O mês com mais vendas foi março, com 1.200 unidades. O pior foi julho, com 300."

**Antes e depois**

| Em vez de | Escreva |
| --- | --- |
| Peso: 80kg → 75kg ✓ | O peso caiu de 80 para 75 quilos. Meta atingida. |
| Obs.: tomar 2x/dia (manhã/noite) | Observação: tomar duas vezes por dia, uma de manhã e uma à noite. |
| ≥ 18 anos | Com 18 anos ou mais. |
| Prazo: 08/12/26 | Prazo: 8 de dezembro de 2026. |
| ★★★★☆ | Nota 4 de 5. |
| • Item A • Item B • Item C | São três itens. Primeiro, A. Segundo, B. Terceiro, C. |
| Veja a figura 3 abaixo. | A figura mostra que as vendas sobem de janeiro a março e caem em abril. |
| Acesse https://exemplo.com/guia/v2 | O guia completo está no site do exemplo, na seção Guias. |
| Custo: R$ 1.500,00 (+10% de taxa) | O custo é de 1.500 reais, mais 10 por cento de taxa. |
| Capítulo IV | Capítulo 4. |

**Fórmulas e contas**

Escreva a fórmula como uma frase: em vez de "IMC = peso / altura²", escreva "O IMC é o peso dividido pela altura ao quadrado". Depois dê um exemplo com números: "Para 80 quilos e 1 metro e 80, o IMC dá cerca de 24,7".

**Código, comandos e termos técnicos**

Não cole o código. Explique o que ele faz: "O comando lista os arquivos da pasta". Se precisar do código exato, deixe num anexo separado, fora do PDF que vai virar áudio.

**Passo a passo**

Numere falando: "Passo 1. Abra o aplicativo. Passo 2. Toque em Configurações." Sempre com ponto no fim de cada passo.

**Perguntas e respostas**

Para revisar ouvindo, use pergunta e resposta em frases separadas: "Pergunta: quanto tempo de descanso entre séries? Resposta: entre 60 e 90 segundos."

---

## 5. Como gerar o PDF e conferir antes de subir

Escreva no Word ou no Google Docs e salve direto como PDF. Não imprima em papel para escanear, nem tire print das páginas.

**Montando o arquivo**

1. Fonte comum (Arial, Calibri ou Times), tamanho 12 no texto todo.
2. Títulos com o estilo Título 1 (capítulos) e Título 2 (partes do capítulo), em tamanho 18 ou mais.
3. Layout em uma coluna, sem caixas de texto.
4. Cabeçalho e rodapé vazios, ou iguais em todas as páginas.
5. Para salvar: no Word, Arquivo, Salvar como, PDF, e marque a opção de criar indicadores usando títulos. No Google Docs, Arquivo, Fazer download, Documento PDF.

**Lista de conferência**

- [ ] Consigo selecionar o texto do PDF com o mouse.
- [ ] Colei todo o texto num bloco de notas e ele fez sentido lido de cima para baixo.
- [ ] Não tem nenhuma tabela. Cada tabela virou frases.
- [ ] Não tem símbolos, setas, estrelas nem emoji no lugar de palavras.
- [ ] Toda imagem tem uma frase explicando o que mostra.
- [ ] Todo item de lista e todo título terminam com ponto ou têm pausa clara.
- [ ] Números, datas e unidades estão escritos como se fala.
- [ ] Não tem links, e-mails nem código no texto.
- [ ] Cada capítulo começa com "Capítulo" e um número e termina com um resumo.
- [ ] Li um trecho em voz alta e entendi sem olhar a página.

O teste do bloco de notas é o mais fiel: o que você lê ali é quase exatamente o que a voz vai falar. Depois de subir, se alguma palavra sair errada, corrija no dicionário de pronúncia do livro, sem precisar refazer o PDF.
