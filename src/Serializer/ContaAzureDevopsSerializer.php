<?php

declare(strict_types=1);

namespace App\Serializer;

use App\Entity\ContaAzureDevops;

final class ContaAzureDevopsSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(?ContaAzureDevops $conta): array
    {
        if (null === $conta) {
            return [
                'conectada' => false,
                'organizacao' => null,
                'nomeUsuario' => null,
                'conectadoEm' => null,
                'ultimaBuscaEm' => null,
                'totalBuscas' => 0,
            ];
        }

        return [
            'conectada' => true,
            'organizacao' => $conta->organizacao(),
            'nomeUsuario' => $conta->nomeUsuario(),
            'conectadoEm' => $conta->conectadoEm()->format(\DateTimeInterface::ATOM),
            'ultimaBuscaEm' => $conta->ultimaBuscaEm()?->format(\DateTimeInterface::ATOM),
            'totalBuscas' => $conta->totalBuscas(),
        ];
    }
}
