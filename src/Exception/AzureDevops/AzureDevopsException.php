<?php

declare(strict_types=1);

namespace App\Exception\AzureDevops;

final class AzureDevopsException extends \DomainException
{
    private const int CODIGO_DADO_INVALIDO = 422;
    private const int CODIGO_NAO_ENCONTRADO = 404;
    private const int CODIGO_SEM_ACESSO = 403;
    private const int CODIGO_MUITAS_REQUISICOES = 429;
    private const int CODIGO_RESPOSTA_INESPERADA = 502;
    private const int CODIGO_INDISPONIVEL = 503;

    public static function naoConectado(): self
    {
        return new self('Conecte sua organização do Azure DevOps com um token (PAT) antes de buscar itens.', self::CODIGO_NAO_ENCONTRADO);
    }

    public static function organizacaoInvalida(): self
    {
        return new self('Informe o nome da organização como aparece no endereço: dev.azure.com/<organização>.', self::CODIGO_DADO_INVALIDO);
    }

    public static function referenciaInvalida(): self
    {
        return new self('Cole o link de um item do Azure DevOps (…/_workitems/edit/123) ou só o número do item.', self::CODIGO_DADO_INVALIDO);
    }

    public static function outraOrganizacao(string $organizacaoDoLink, string $organizacaoConectada): self
    {
        return new self(sprintf('O link é da organização "%s", mas o token conectado é da "%s". Conecte a organização certa para buscar esse item.', $organizacaoDoLink, $organizacaoConectada), self::CODIGO_DADO_INVALIDO);
    }

    public static function tokenRecusado(): self
    {
        return new self('O Azure DevOps recusou o token. Ele pode ter expirado ou sido revogado: gere outro e conecte de novo.', self::CODIGO_DADO_INVALIDO);
    }

    public static function semPermissao(): self
    {
        return new self('O token não tem acesso a esses itens. Confira se ele tem o escopo "Work Items (Read)" e se a sua conta enxerga o projeto.', self::CODIGO_SEM_ACESSO);
    }

    public static function organizacaoNaoEncontrada(string $organizacao): self
    {
        return new self(sprintf('A organização "%s" não foi encontrada no Azure DevOps. Confira o nome no endereço dev.azure.com.', $organizacao), self::CODIGO_NAO_ENCONTRADO);
    }

    public static function itemNaoEncontrado(int $id): self
    {
        return new self(sprintf('O item #%d não existe ou o token não tem acesso a ele.', $id), self::CODIGO_NAO_ENCONTRADO);
    }

    public static function consultaRecusada(): self
    {
        return new self('O Azure DevOps recusou a consulta desse item. Confira se o número está certo e se o item é de um projeto que a sua conta enxerga.', self::CODIGO_DADO_INVALIDO);
    }

    public static function muitasRequisicoes(): self
    {
        return new self('O Azure DevOps pediu para esperar um pouco antes da próxima busca. Tente de novo em alguns segundos.', self::CODIGO_MUITAS_REQUISICOES);
    }

    public static function servicoIndisponivel(): self
    {
        return new self('O Azure DevOps não respondeu agora. Tente de novo em instantes.', self::CODIGO_INDISPONIVEL);
    }

    public static function respostaInesperada(): self
    {
        return new self('O Azure DevOps respondeu num formato inesperado.', self::CODIGO_RESPOSTA_INESPERADA);
    }
}
