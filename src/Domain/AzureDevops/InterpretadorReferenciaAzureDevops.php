<?php

declare(strict_types=1);

namespace App\Domain\AzureDevops;

use App\DataObject\AzureDevops\ReferenciaItemAzureDevopsDTO;
use App\Exception\AzureDevops\AzureDevopsException;

final readonly class InterpretadorReferenciaAzureDevops
{
    private const string PADRAO_SO_NUMERO = '/^#?\s*(\d{1,10})$/';
    private const string PADRAO_ID_NO_LINK = '~/_workitems/(?:edit|view)/(\d{1,10})~i';
    private const string PADRAO_ID_NA_CONSULTA = '/[?&]workitem=(\d{1,10})/i';
    private const string PADRAO_DEV_AZURE = '~^(?:https?://)?dev\.azure\.com/([^/?#\s]+)~i';
    private const string PADRAO_VISUALSTUDIO = '~^(?:https?://)?([^./?#\s]+)\.visualstudio\.com~i';
    private const string PADRAO_NOME_ORGANIZACAO = '/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/';

    /**
     * Aceita o número do item ("38485" ou "#38485") ou um link do item, do board ou da consulta que tenha o número.
     */
    public function interpretarItem(string $referencia): ReferenciaItemAzureDevopsDTO
    {
        $texto = trim($referencia);
        $id = $this->extrairId($texto);
        if (null === $id || $id <= 0) {
            throw AzureDevopsException::referenciaInvalida();
        }

        return new ReferenciaItemAzureDevopsDTO($id, $this->extrairOrganizacaoDoLink($texto));
    }

    /**
     * Aceita o nome da organização ou o endereço dela, como "https://dev.azure.com/minha-org/".
     */
    public function normalizarOrganizacao(string $organizacao): string
    {
        $texto = trim($organizacao);
        $nome = rawurldecode($this->extrairOrganizacaoDoLink($texto) ?? trim($texto, '/'));
        if (1 !== preg_match(self::PADRAO_NOME_ORGANIZACAO, $nome)) {
            throw AzureDevopsException::organizacaoInvalida();
        }

        return $nome;
    }

    private function extrairId(string $texto): ?int
    {
        foreach ([self::PADRAO_SO_NUMERO, self::PADRAO_ID_NO_LINK, self::PADRAO_ID_NA_CONSULTA] as $padrao) {
            if (1 === preg_match($padrao, $texto, $partes)) {
                return (int) $partes[1];
            }
        }

        return null;
    }

    private function extrairOrganizacaoDoLink(string $texto): ?string
    {
        foreach ([self::PADRAO_DEV_AZURE, self::PADRAO_VISUALSTUDIO] as $padrao) {
            if (1 === preg_match($padrao, $texto, $partes)) {
                return rawurldecode($partes[1]);
            }
        }

        return null;
    }
}
