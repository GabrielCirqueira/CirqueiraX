<?php

declare(strict_types=1);

namespace App\Service\Pronuncia;

use App\Entity\LetraMusicaPronuncia;
use App\Exception\Pronuncia\LetraMusicaException;
use App\Interface\BuscadorLetraMusicaInterface;
use App\Repository\LetraMusicaPronunciaRepository;

final readonly class ProcurarVersaoComTempoService
{
    public function __construct(
        private LetraMusicaPronunciaRepository $letraRepository,
        private BuscadorLetraMusicaInterface $buscadorLetra,
    ) {
    }

    public function executar(LetraMusicaPronuncia $letra): bool
    {
        try {
            $encontrada = $this->buscadorLetra->buscar($letra->titulo(), $letra->artista(), $letra->album(), $letra->duracaoMs(), $letra->versaoAlterada());
        } catch (LetraMusicaException) {
            return false;
        }

        $trocou = $letra->trocarSeSincronizada($encontrada);
        $this->letraRepository->salvar($letra);

        return $trocou;
    }
}
