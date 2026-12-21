<?php

declare(strict_types=1);

namespace App\Serializer;

use App\DataObject\Pronuncia\AnalisePronunciaDTO;
use App\DataObject\Pronuncia\LetraMusicaPronunciadaDTO;
use App\Domain\Pronuncia\DetectorIdiomaLetra;
use App\Entity\TokenLetraPainel;

final readonly class LetraPainelSerializer
{
    public function __construct(
        private DetectorIdiomaLetra $detectorIdioma,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function serializarLetra(LetraMusicaPronunciadaDTO $dto): array
    {
        $letra = $dto->letra;
        $traducoes = $letra->traducoes() ?? [];
        $idiomas = $this->detectorIdioma->detectar($letra->textosDasLinhas(), $dto->analises);
        $linhas = [];
        foreach ($letra->linhas() as $indice => $linha) {
            $linhas[] = [
                'inicioMs' => $linha->inicioMs,
                'texto' => $linha->texto,
                'traducao' => $traducoes[$indice] ?? null,
                'idioma' => $idiomas[$indice]->value,
                'pronuncia' => $this->serializarPronuncia($dto->analises[$indice] ?? null),
            ];
        }

        return [
            'uuid' => $letra->uuid()->toRfc4122(),
            'titulo' => $letra->titulo(),
            'artista' => $letra->artista(),
            'situacao' => $letra->situacao()->value,
            'versaoAlterada' => $letra->versaoAlterada()?->value,
            'duracaoOriginalMs' => $letra->duracaoOriginalMs(),
            'traduzida' => $letra->isTraduzida(),
            'idiomaPrincipal' => $this->detectorIdioma->principal($idiomas)->value,
            'linhas' => $linhas,
        ];
    }

    /**
     * @return array{uuid: string, nomeAparelho: string, criadoEm: string, ultimoUsoEm: ?string}
     */
    public function serializarToken(TokenLetraPainel $token): array
    {
        return [
            'uuid' => $token->uuid()->toRfc4122(),
            'nomeAparelho' => $token->nomeAparelho(),
            'criadoEm' => $token->criadoEm()->format(\DateTimeInterface::ATOM),
            'ultimoUsoEm' => $token->ultimoUsoEm()?->format(\DateTimeInterface::ATOM),
        ];
    }

    /**
     * @return array{simples: string, clara: string, natural: string}|null
     */
    private function serializarPronuncia(?AnalisePronunciaDTO $analise): ?array
    {
        if (null === $analise) {
            return null;
        }

        return [
            'simples' => $analise->simples(),
            'clara' => $analise->pronuncia(),
            'natural' => $analise->falaNatural(),
        ];
    }
}
