<?php

declare(strict_types=1);

namespace App\DataObject;

use App\Entity\Usuario;
use App\Enum\OrigemMedia;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class IngestarMediaDTO
{
    public OrigemMedia $origem;

    /**
     * @param array<string, mixed> $metadata
     */
    public function __construct(
        public Usuario $usuario,
        #[Assert\NotBlank(message: 'O caminho do arquivo é obrigatório.')]
        public string $caminhoArquivo,
        OrigemMedia|string $origem,
        public array $metadata = [],
        public ?string $hash = null,
        public bool $ignorarSemelhancaVisual = false,
    ) {
        $this->origem = is_string($origem) ? (OrigemMedia::tryFrom($origem) ?? OrigemMedia::MANUAL) : $origem;
    }

    public function usuario(): Usuario
    {
        return $this->usuario;
    }

    public function caminhoArquivo(): string
    {
        return $this->caminhoArquivo;
    }

    public function origem(): OrigemMedia
    {
        return $this->origem;
    }

    /**
     * @return array<string, mixed>
     */
    public function metadata(): array
    {
        return $this->metadata;
    }

    public function isIgnorarSemelhancaVisual(): bool
    {
        return $this->ignorarSemelhancaVisual;
    }

    public function hash(): ?string
    {
        return $this->hash;
    }
}
