<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use App\Enum\TipoItemProjetoMidias;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarItemProjetoMidiasDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O identificador da mídia é obrigatório.')]
        #[Assert\Uuid(message: 'O identificador da mídia é inválido.')]
        public string $uuid,
        public TipoItemProjetoMidias $tipo,
        #[Assert\NotBlank(message: 'O nome da mídia é obrigatório.')]
        #[Assert\Length(max: 255, maxMessage: 'O nome da mídia é longo demais.')]
        public string $nome,
        #[Assert\Positive(message: 'O tamanho da mídia é inválido.')]
        public int $tamanhoBytes,
        #[Assert\Length(max: 100)]
        public string $tipoMime = '',
        public ?int $modificadoEmMs = null,
    ) {}
}
