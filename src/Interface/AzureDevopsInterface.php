<?php

declare(strict_types=1);

namespace App\Interface;

use App\DataObject\AzureDevops\CredenciaisAzureDevopsDTO;
use App\DataObject\AzureDevops\LigacaoHierarquiaAzureDevopsDTO;

interface AzureDevopsInterface
{
    /**
     * Confere o token na organização e devolve o nome de quem é o dono dele.
     */
    public function identificarUsuario(CredenciaisAzureDevopsDTO $credenciais): ?string;

    public function verificarAcessoItens(CredenciaisAzureDevopsDTO $credenciais): void;

    /**
     * @return list<LigacaoHierarquiaAzureDevopsDTO>
     */
    public function listarDescendentes(CredenciaisAzureDevopsDTO $credenciais, int $id): array;

    /**
     * @param list<int> $ids
     *
     * @return list<array<string, mixed>>
     */
    public function buscarCampos(CredenciaisAzureDevopsDTO $credenciais, array $ids): array;
}
