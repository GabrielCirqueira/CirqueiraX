<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class TrechoEdicaoVideoDTO
{
    public function __construct(
        #[Assert\GreaterThanOrEqual(value: 0, message: 'O início do trecho não pode ser negativo.')]
        public float $inicioSegundos,
        #[Assert\Positive(message: 'O fim do trecho deve ser maior que zero.')]
        public float $fimSegundos,
        #[Assert\Length(max: 160)]
        public ?string $nomeArquivo = null,
        #[Assert\Length(max: 40)]
        public ?string $dataCaptura = null,
    ) {
    }

    public function duracaoSegundos(): float
    {
        return max(0.0, $this->fimSegundos - $this->inicioSegundos);
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'inicioSegundos' => $this->inicioSegundos,
            'fimSegundos' => $this->fimSegundos,
            'nomeArquivo' => $this->nomeArquivo,
            'dataCaptura' => $this->dataCaptura,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        return new self(
            inicioSegundos: (float) ($dados['inicioSegundos'] ?? 0.0),
            fimSegundos: (float) ($dados['fimSegundos'] ?? 0.0),
            nomeArquivo: is_string($dados['nomeArquivo'] ?? null) ? $dados['nomeArquivo'] : null,
            dataCaptura: is_string($dados['dataCaptura'] ?? null) ? $dados['dataCaptura'] : null,
        );
    }
}
