<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class SalvarPresetAjusteImagemDTO
{
    /**
     * @param array<string, mixed> $ajustes
     */
    public function __construct(
        #[Assert\NotBlank(message: 'Dê um nome para os ajustes.')]
        #[Assert\Length(max: 80, maxMessage: 'O nome deve ter no máximo 80 caracteres.')]
        private string $nome,
        #[Assert\NotNull(message: 'Os ajustes são obrigatórios.')]
        #[Assert\Count(min: 1, max: 40, minMessage: 'Os ajustes são obrigatórios.', maxMessage: 'Ajustes inválidos.')]
        private array $ajustes = [],
    ) {}

    public function nome(): string
    {
        return trim($this->nome);
    }

    /**
     * @return array<string, mixed>
     */
    public function ajustes(): array
    {
        return $this->ajustes;
    }
}
