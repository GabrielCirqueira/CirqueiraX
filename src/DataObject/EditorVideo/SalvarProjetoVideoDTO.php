<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Enum\ModoExportacaoVideo;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class SalvarProjetoVideoDTO
{
    /**
     * @param list<TrechoEdicaoVideoDTO> $trechos
     */
    public function __construct(
        public ModoExportacaoVideo $modo,
        #[Assert\NotBlank(message: 'Informe o nome do projeto.')]
        #[Assert\Length(max: 160)]
        public string $titulo,
        #[Assert\Valid]
        #[Assert\Count(min: 1, max: RegrasEditorVideo::MAXIMO_TRECHOS)]
        public array $trechos,
        #[Assert\Valid]
        public AjustesEdicaoVideoDTO $ajustes,
        public ?string $projetoUuid = null,
        #[Assert\Length(max: 40)]
        public ?string $dataCaptura = null,
        #[Assert\Range(min: 0, max: 1440)]
        public int $intervaloMinutosClipes = 1,
    ) {
    }
}
