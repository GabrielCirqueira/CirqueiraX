<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

final readonly class MetadataVideoOrigemDTO
{
    private const array TRANSFERENCIAS_HDR = ['smpte2084', 'arib-std-b67'];

    public function __construct(
        public float $duracaoSegundos,
        public int $largura,
        public int $altura,
        public string $codecVideo,
        public ?string $codecAudio,
        public float $quadrosPorSegundo,
        public string $transferenciaCor,
        public int $bitrateKbps,
    ) {
    }

    public function temAudio(): bool
    {
        return null !== $this->codecAudio && '' !== $this->codecAudio;
    }

    public function isHdr(): bool
    {
        return in_array($this->transferenciaCor, self::TRANSFERENCIAS_HDR, true);
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'duracaoSegundos' => $this->duracaoSegundos,
            'largura' => $this->largura,
            'altura' => $this->altura,
            'codecVideo' => $this->codecVideo,
            'codecAudio' => $this->codecAudio,
            'quadrosPorSegundo' => $this->quadrosPorSegundo,
            'transferenciaCor' => $this->transferenciaCor,
            'bitrateKbps' => $this->bitrateKbps,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        return new self(
            duracaoSegundos: (float) $dados['duracaoSegundos'],
            largura: (int) $dados['largura'],
            altura: (int) $dados['altura'],
            codecVideo: (string) $dados['codecVideo'],
            codecAudio: isset($dados['codecAudio']) ? (string) $dados['codecAudio'] : null,
            quadrosPorSegundo: (float) ($dados['quadrosPorSegundo'] ?? 0.0),
            transferenciaCor: (string) ($dados['transferenciaCor'] ?? ''),
            bitrateKbps: (int) ($dados['bitrateKbps'] ?? 0),
        );
    }
}
