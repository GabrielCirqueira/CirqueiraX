<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

use App\Support\TextoUtil;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class FiltroProjetosImagemDTO
{
    private const int PAGINA_PADRAO = 1;
    private const int LIMITE_PADRAO = 24;
    private const int LIMITE_MAXIMO = 100;

    public function __construct(
        #[Assert\Positive(message: 'A página deve ser maior que zero.')]
        private int $pagina = self::PAGINA_PADRAO,
        #[Assert\Range(min: 1, max: self::LIMITE_MAXIMO, notInRangeMessage: 'O limite por página deve estar entre 1 e 100.')]
        private int $limite = self::LIMITE_PADRAO,
        #[Assert\Length(max: 120, maxMessage: 'A busca deve ter no máximo 120 caracteres.')]
        private ?string $busca = null,
    ) {}

    public function pagina(): int
    {
        return $this->pagina;
    }

    public function limite(): int
    {
        return $this->limite;
    }

    public function busca(): ?string
    {
        if (TextoUtil::estaEmBranco($this->busca)) {
            return null;
        }

        return trim((string) $this->busca);
    }
}
