<?php

declare(strict_types=1);

namespace App\Infra\AzureDevops;

use App\DataObject\AzureDevops\CredenciaisAzureDevopsDTO;
use App\DataObject\AzureDevops\LigacaoHierarquiaAzureDevopsDTO;
use App\Exception\AzureDevops\AzureDevopsException;
use App\Interface\AzureDevopsInterface;
use GuzzleHttp\ClientInterface;
use GuzzleHttp\Exception\BadResponseException;
use GuzzleHttp\Exception\GuzzleException;

final readonly class AzureDevopsClient implements AzureDevopsInterface
{
    private const string URL_BASE = 'https://dev.azure.com/';
    private const string CAMINHO_CONEXAO = '/_apis/connectionData';
    private const string CAMINHO_WIQL = '/_apis/wit/wiql';
    private const string CAMINHO_LOTE = '/_apis/wit/workitemsbatch';
    private const string VERSAO_API = '7.1';
    private const string VERSAO_API_PREVIA = '7.1-preview';
    private const string CABECALHO_SEM_REDIRECIONAR = 'X-TFS-FedAuthRedirect';
    private const string VALOR_SEM_REDIRECIONAR = 'Suppress';
    private const string USUARIO_BASIC_VAZIO = '';
    private const string TIPO_LIGACAO_FILHO = 'System.LinkTypes.Hierarchy-Forward';
    private const string CONSULTA_ARVORE = "SELECT [System.Id] FROM WorkItemLinks WHERE ([Source].[System.Id] = %d) AND ([System.Links.LinkType] = '%s') MODE (Recursive)";
    private const string CONSULTA_TESTE = 'SELECT [System.Id] FROM WorkItems WHERE [System.Id] = 1';
    private const string POLITICA_ERROS_OMITIR = 'Omit';
    private const int ITENS_POR_LOTE = 200;
    private const int TIMEOUT_SEGUNDOS = 30;
    private const int CODIGO_NAO_AUTORITATIVO = 203;
    private const int CODIGO_REQUISICAO_INVALIDA = 400;
    private const int CODIGO_NAO_AUTORIZADO = 401;
    private const int CODIGO_PROIBIDO = 403;
    private const int CODIGO_NAO_ENCONTRADO = 404;
    private const int CODIGO_MUITAS_REQUISICOES = 429;

    public function __construct(
        private ClientInterface $client,
    ) {
    }

    public function identificarUsuario(CredenciaisAzureDevopsDTO $credenciais): ?string
    {
        $dados = $this->requisitar($credenciais, 'GET', self::CAMINHO_CONEXAO, ['query' => ['api-version' => self::VERSAO_API_PREVIA]]);
        $usuario = is_array($dados['authenticatedUser'] ?? null) ? $dados['authenticatedUser'] : [];
        $nome = $usuario['providerDisplayName'] ?? $usuario['customDisplayName'] ?? null;

        return is_string($nome) && '' !== trim($nome) ? trim($nome) : null;
    }

    public function verificarAcessoItens(CredenciaisAzureDevopsDTO $credenciais): void
    {
        try {
            $this->requisitar($credenciais, 'POST', self::CAMINHO_WIQL, ['json' => ['query' => self::CONSULTA_TESTE], 'query' => ['$top' => 1]]);
        } catch (AzureDevopsException $erro) {
            if (self::CODIGO_NAO_ENCONTRADO === $erro->getCode()) {
                throw $erro;
            }

            throw AzureDevopsException::semPermissao();
        }
    }

    public function listarDescendentes(CredenciaisAzureDevopsDTO $credenciais, int $id): array
    {
        $dados = $this->requisitar($credenciais, 'POST', self::CAMINHO_WIQL, [
            'json' => ['query' => sprintf(self::CONSULTA_ARVORE, $id, self::TIPO_LIGACAO_FILHO)],
        ]);
        $relacoes = $dados['workItemRelations'] ?? null;
        if (!is_array($relacoes)) {
            throw AzureDevopsException::respostaInesperada();
        }

        $ligacoes = [];
        foreach ($relacoes as $relacao) {
            $pai = is_array($relacao) && is_array($relacao['source'] ?? null) ? ($relacao['source']['id'] ?? null) : null;
            $filho = is_array($relacao) && is_array($relacao['target'] ?? null) ? ($relacao['target']['id'] ?? null) : null;
            if (!is_int($pai) || !is_int($filho)) {
                continue;
            }

            $ligacoes[] = new LigacaoHierarquiaAzureDevopsDTO($pai, $filho);
        }

        return $ligacoes;
    }

    public function buscarCampos(CredenciaisAzureDevopsDTO $credenciais, array $ids): array
    {
        $itens = [];
        foreach (array_chunk($ids, self::ITENS_POR_LOTE) as $lote) {
            $dados = $this->requisitar($credenciais, 'POST', self::CAMINHO_LOTE, [
                'json' => ['ids' => $lote, 'errorPolicy' => self::POLITICA_ERROS_OMITIR],
            ]);
            $valores = $dados['value'] ?? null;
            if (!is_array($valores)) {
                throw AzureDevopsException::respostaInesperada();
            }

            foreach ($valores as $item) {
                if (!is_array($item) || !is_int($item['id'] ?? null) || !is_array($item['fields'] ?? null)) {
                    continue;
                }

                $itens[] = ['System.Id' => $item['id'], ...$item['fields']];
            }
        }

        return $itens;
    }

    /**
     * @param array<string, mixed> $opcoes
     *
     * @return array<string, mixed>
     */
    private function requisitar(CredenciaisAzureDevopsDTO $credenciais, string $metodo, string $caminho, array $opcoes): array
    {
        $consulta = is_array($opcoes['query'] ?? null) ? $opcoes['query'] : [];

        try {
            $resposta = $this->client->request($metodo, self::URL_BASE.rawurlencode($credenciais->organizacao).$caminho, [
                ...$opcoes,
                'query' => ['api-version' => self::VERSAO_API, ...$consulta],
                'auth' => [self::USUARIO_BASIC_VAZIO, $credenciais->token],
                'headers' => [self::CABECALHO_SEM_REDIRECIONAR => self::VALOR_SEM_REDIRECIONAR],
                'timeout' => self::TIMEOUT_SEGUNDOS,
                'allow_redirects' => false,
            ]);
        } catch (BadResponseException $erro) {
            throw $this->classificarErro($erro->getResponse()->getStatusCode(), $credenciais->organizacao);
        } catch (GuzzleException) {
            throw AzureDevopsException::servicoIndisponivel();
        }

        if (self::CODIGO_NAO_AUTORITATIVO === $resposta->getStatusCode()) {
            throw AzureDevopsException::tokenRecusado();
        }

        try {
            $dados = json_decode((string) $resposta->getBody(), true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw AzureDevopsException::tokenRecusado();
        }

        if (!is_array($dados)) {
            throw AzureDevopsException::respostaInesperada();
        }

        /* @var array<string, mixed> $dados */
        return $dados;
    }

    private function classificarErro(int $status, string $organizacao): AzureDevopsException
    {
        return match (true) {
            self::CODIGO_NAO_AUTORIZADO === $status => AzureDevopsException::tokenRecusado(),
            self::CODIGO_PROIBIDO === $status => AzureDevopsException::semPermissao(),
            self::CODIGO_NAO_ENCONTRADO === $status => AzureDevopsException::organizacaoNaoEncontrada($organizacao),
            self::CODIGO_MUITAS_REQUISICOES === $status => AzureDevopsException::muitasRequisicoes(),
            self::CODIGO_REQUISICAO_INVALIDA === $status => AzureDevopsException::consultaRecusada(),
            default => AzureDevopsException::servicoIndisponivel(),
        };
    }
}
