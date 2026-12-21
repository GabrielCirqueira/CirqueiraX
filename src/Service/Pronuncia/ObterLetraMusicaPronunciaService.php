<?php

declare(strict_types=1);

namespace App\Service\Pronuncia;

use App\DataObject\Pronuncia\BuscarLetraMusicaDTO;
use App\DataObject\Pronuncia\LetraMusicaPronunciadaDTO;
use App\Entity\LetraMusicaPronuncia;
use App\Interface\BuscadorLetraMusicaInterface;
use App\Repository\LetraMusicaPronunciaRepository;

final readonly class ObterLetraMusicaPronunciaService
{
    public function __construct(
        private LetraMusicaPronunciaRepository $letraRepository,
        private BuscadorLetraMusicaInterface $buscadorLetra,
        private GerarAnalisePronunciaService $gerarAnalise,
        private ProcurarVersaoComTempoService $procurarVersaoComTempo,
    ) {
    }

    /**
     * Busca a letra uma vez só por faixa (fica salva) e gera a pronúncia de cada linha na hora, para já sair com as correções aprovadas.
     */
    public function executar(BuscarLetraMusicaDTO $dto): LetraMusicaPronunciadaDTO
    {
        $letra = $this->letraRepository->buscarPorCodigoFaixa($dto->codigoFaixa)
            ?? $this->buscarNova($dto);

        if ($letra->isHoraDeBuscarDeNovo() || $letra->isOutraBuscaSemLetra($dto->titulo, $dto->artista)) {
            $letra->trocarBusca($dto->titulo, $dto->artista, $dto->album(), $dto->duracaoMs, $this->buscadorLetra->buscar($dto->titulo, $dto->artista, $dto->album(), $dto->duracaoMs, $dto->versao), $dto->versao);
            $this->letraRepository->salvar($letra);
        }

        if ($letra->isHoraDeProcurarVersaoComTempo()) {
            $this->procurarVersaoComTempo->executar($letra);
        }

        return $this->pronunciar($letra);
    }

    public function pronunciar(LetraMusicaPronuncia $letra): LetraMusicaPronunciadaDTO
    {
        $analises = $letra->situacao()->temLinhas() ? $this->gerarAnalise->executarLinhas($letra->textosDasLinhas()) : [];

        return new LetraMusicaPronunciadaDTO($letra, $analises);
    }

    private function buscarNova(BuscarLetraMusicaDTO $dto): LetraMusicaPronuncia
    {
        $encontrada = $this->buscadorLetra->buscar($dto->titulo, $dto->artista, $dto->album(), $dto->duracaoMs, $dto->versao);
        $letra = new LetraMusicaPronuncia($dto->codigoFaixa, $dto->titulo, $dto->artista, $dto->album(), $dto->duracaoMs, $encontrada, $dto->versao);
        $this->letraRepository->salvar($letra);

        return $letra;
    }
}
