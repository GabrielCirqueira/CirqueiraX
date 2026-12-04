# Funcionalidade: Azure DevOps

A página **Azure DevOps** (`/azure-devops`) mostra tudo o que está abaixo de um work item. Você cola o link ou o número de um Epic, Feature ou Backlog e vê a árvore inteira em cascata (Epic → Feature → Backlog → Task, em qualquer profundidade). Cada item vem com título, link, descrição, estado, responsável e sprint. Foi criada na melhoria M236 e tem permissão própria: `azure_devops`.

---

## 1. Como usar

1. **Conectar** (uma vez): informe a organização (o nome em `dev.azure.com/<organização>` ou o endereço inteiro) e cole um token de acesso pessoal (PAT).
   - Para gerar o token: ícone de usuário → **Personal access tokens** → **New Token** → **Scopes: Custom defined** → **Work Items: Read**.
   - A tela mostra o link direto para a página de tokens da organização digitada.
2. **Explorar**: cole o link do item (`…/_workitems/edit/38485`, um link de board com `?workitem=38485`, um endereço `*.visualstudio.com`) ou só o número (`38485` ou `#38485`).
3. **Filtrar** a árvore:
   - por **tipo**, **responsável**, **sprint** e **tag**, com seleção múltipla:
     - cada filtro abre uma lista de caixas de marcar, montada com o que veio na árvore e com a contagem de cada valor;
     - acima de 6 opções aparece uma busca, e há botões para marcar todos e limpar;
     - dentro de um filtro, vale qualquer valor marcado (Ana **ou** Bia); entre filtros, valem todos juntos (Task **e** Ana ou Bia);
     - "Sem responsável" e "Sem sprint" também podem ser marcados;
   - por estado (botões, também com seleção múltipla); os botões de tipo do resumo e o filtro Tipo mexem na mesma seleção;
   - por texto, procurando no número, no título, na descrição e nos critérios de aceite, sem diferenciar acentos;
   - com o botão **Esconder concluídos**.
   - Com filtro ativo, a árvore mostra os itens que batem e também os pais deles, apagados, para manter o contexto.
4. **Ver** em árvore (expandir e recolher por item ou tudo de uma vez) ou em lista plana.
5. **Detalhes**: clicar num item abre o painel lateral. Ele mostra:
   - o caminho até a raiz, com cada pai clicável;
   - os campos do item e as tags;
   - a descrição em texto (para Bug sem descrição, os passos para reproduzir) e os critérios de aceite;
   - os filhos diretos;
   - os botões **Abrir no Azure**, **copiar link**, **copiar #ID e título** e **Copiar com filhos**.
6. **Exportar** o que está filtrado (ou só os marcados), em arquivo:
   - planilha CSV com `;` e BOM, que abre certo no Excel em português;
   - Markdown organizado por nível;
   - JSON em árvore.
7. **Marcar itens** (M245): cada linha tem uma caixa de seleção.
   - Clicar na caixa marca só aquele item (não abre o detalhe). Shift + clique marca o intervalo entre o último clicado e este.
   - **Todos**, no topo da lista, marca todos os itens que passam pelos filtros; clicar de novo desmarca.
   - Com itens marcados aparece o selo **N marcados** (o **×** desmarca tudo). **Copiar tudo** vira **Copiar marcados** e o **Exportar** também passa a usar só os marcados.
   - A hierarquia na cópia continua certa: cada item fica abaixo do ancestral mais próximo que também foi marcado.
   - Uma nova busca limpa a marcação.
8. **Copiar**:
   - **Copiar tudo** (ao lado do Exportar) copia o que está filtrado, ou só os marcados;
   - o ícone discreto em cada linha, que acende quando o mouse passa, e o **Copiar com filhos** do detalhe copiam o item e tudo abaixo dele. Com filtro ativo, só entram os itens abaixo que passam pelos filtros (o próprio item entra sempre), e o menu avisa isso (M246).
   - Os dois deixam escolher o formato:
     - Markdown;
     - texto simples (para Teams, WhatsApp ou e-mail);
     - JSON em árvore;
     - tabela que cola em colunas no Excel ou Sheets;
     - lista curta com links.
   - Todo formato traz tipo, número, título, link, estado, responsável e descrição.

Formato do Markdown:
- título com o item raiz e uma linha de resumo (total por tipo e data);
- `## Estrutura`: a árvore recuada, com links;
- `## Detalhes`: um título por item, com nível de acordo com a profundidade (de `###` até `######`), seguido de:
  - a lista de campos (tipo, link, estado, responsável, sprint e, quando existem, área, tags, prioridade, esforço, horas e pai);
  - a descrição e os critérios de aceite.
- No JSON e no Markdown, um item cujo pai ficou fora do filtro fica sob o ancestral mais próximo que sobrou.

Extras:
- O resumo mostra o total de itens, o percentual concluído, as pessoas envolvidas, os itens sem responsável e o esforço e as horas restantes. Uma barra divide os itens em a fazer, em andamento e concluído.
- As últimas 8 buscas ficam como atalho, salvas no navegador (`azure-devops:recentes`).

---

## 2. Como funciona

1. **Árvore**: uma consulta WIQL de links, de forma recursiva:
   `SELECT [System.Id] FROM WorkItemLinks WHERE [Source].[System.Id] = X AND [System.Links.LinkType] = 'System.LinkTypes.Hierarchy-Forward' MODE (Recursive)`.
   A consulta é feita no nível da organização, então o link pode ser de qualquer projeto.
2. **Campos**: `POST _apis/wit/workitemsbatch` em lotes de 200 IDs, com `errorPolicy: Omit`. Itens que o token não enxerga são pulados.
   - Todos os campos são pedidos (sem lista fixa) para funcionar em qualquer processo: Agile, Scrum, CMMI ou customizado.
3. **Ordem e níveis**: o backend monta a ordem de leitura (busca em profundidade a partir da raiz), o nível, o pai e o total de filhos de cada item.
4. **Limite**: até 2000 itens por busca. Acima disso, a resposta avisa (`truncado`) e sugere buscar um item mais abaixo.
5. **Descrição**: os campos ricos chegam em HTML e viram texto puro (listas viram `•`, imagens viram `[imagem]`, quebras de linha são mantidas). A ordem de preferência é:
   - `System.Description`;
   - `Microsoft.VSTS.TCM.ReproSteps`;
   - `Microsoft.VSTS.TCM.SystemInfo`.
6. **Esforço**: o primeiro campo preenchido entre `StoryPoints`, `Effort`, `Size` e `OriginalEstimate`.
7. **Sprint**: o último trecho de `System.IterationPath`. Se o caminho for só o projeto, o item fica "Sem sprint".
8. **Link**: `https://dev.azure.com/{org}/{projeto}/_workitems/edit/{id}`.
9. **Organização**: se o link colado for de outra organização, a busca é recusada com uma mensagem clara.

### Token

- Guardado só no backend, criptografado com `CriptografiaInterface` na tabela `conta_azure_devops` (uma por usuário). Nunca volta para o navegador.
- Ao conectar, o sistema faz duas chamadas:
  - `_apis/connectionData`, que confere o token e pega o nome do dono;
  - uma consulta WIQL mínima, que confere o escopo de work items.
- Autenticação Basic com usuário vazio (`:PAT`) e o cabeçalho `X-TFS-FedAuthRedirect: Suppress`, para receber 401 em vez de uma página de login.
- **Desconectar** apaga a linha. Também vale revogar o token no Azure DevOps.

### Erros

| Situação | Mensagem |
| :--- | :--- |
| 401, 203 ou resposta que não é JSON | Token recusado (expirado, revogado ou sem escopo) |
| 403 | Sem permissão para esses itens |
| 404 | Organização não encontrada |
| 400 | Consulta recusada (número errado ou projeto sem acesso) |
| 429 | Esperar um pouco |
| Raiz ausente no lote | Item não existe ou o token não tem acesso |

---

## 3. API

Todas exigem a permissão `azure_devops` (prefixo `/api/v1/azure-devops`).

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/azure-devops/status` | Organização, nome do dono do token, data da conexão e da última busca |
| `POST` | `/azure-devops/conectar` | `{ organizacao, token }`: valida e guarda o token |
| `POST` | `/azure-devops/desconectar` | Apaga o token |
| `POST` | `/azure-devops/explorar` | `{ referencia }`: link ou número. Devolve `{ raiz, organizacao, itens[], totalEncontrado, truncado, buscadoEm }` |

---

## 4. Arquivos

| Arquivo | Papel |
| :--- | :--- |
| `src/Controller/AzureDevops/AzureDevopsController.php` | Rotas |
| `src/Service/AzureDevops/*` | Conectar, desconectar, status e explorar a árvore |
| `src/Infra/AzureDevops/AzureDevopsClient.php` + `src/Interface/AzureDevopsInterface.php` | Chamadas à API REST 7.1 |
| `src/Domain/AzureDevops/InterpretadorReferenciaAzureDevops.php` | Lê o número e a organização do link colado |
| `src/Domain/AzureDevops/MapeadorItemTrabalhoAzureDevops.php` | Campos da API → item |
| `src/Domain/AzureDevops/ConversorHtmlTextoAzureDevops.php` | HTML dos campos ricos → texto |
| `src/Entity/ContaAzureDevops.php` | Conexão por usuário (token criptografado) |
| `src/Exception/AzureDevops/AzureDevopsException.php` | Mensagens de erro |
| `web/features/azure-devops/AzureDevops.tsx` | Página |
| `web/features/azure-devops/utils/arvore.ts` | Filtros, linhas da árvore, opções e resumo |
| `web/features/azure-devops/utils/exportacao.ts` | CSV, Markdown, JSON, texto simples, tabela e lista (exportar e copiar) |
| `web/features/azure-devops/components/SeletorMultiploAzureDevops.tsx` | Filtro de seleção múltipla (tipo, responsável, sprint, tag) |
| `web/features/azure-devops/components/MenuCopiarAzureDevops.tsx` | Menu de formatos de cópia (botão Copiar tudo e ícone de cada linha) |
| `web/features/azure-devops/components/*` | Conexão, busca, resumo, filtros, árvore e detalhes |
