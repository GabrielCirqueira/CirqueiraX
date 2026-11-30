<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Enum\DestinoExportacaoVideo;
use App\Enum\ModoExportacaoVideo;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class ExportarEdicaoVideoDTO
{
    /**
     * @param list<TrechoEdicaoVideoDTO> $trechos
     */
    public function __construct(
        public ModoExportacaoVideo $modo,
        #[Assert\NotBlank(message: 'Informe o nome do arquivo de saída.')]
        #[Assert\Length(max: 160)]
        public string $nomeBase,
        #[Assert\Valid]
        #[Assert\Count(min: 1, max: RegrasEditorVideo::MAXIMO_TRECHOS, minMessage: 'Selecione pelo menos um trecho.', maxMessage: 'O limite é de 30 trechos por exportação.')]
        public array $trechos,
        #[Assert\Valid]
        public AjustesEdicaoVideoDTO $ajustes,
        public DestinoExportacaoVideo $destino = DestinoExportacaoVideo::ApenasBaixar,
        public ?string $projetoUuid = null,
        public ?string $categoriaId = null,
        #[Assert\Length(max: 40)]
        public ?string $dataCaptura = null,
        #[Assert\Range(min: 0, max: 1440)]
        public int $intervaloMinutosClipes = 1,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'modo' => $this->modo->value,
            'destino' => $this->destino->value,
            'projetoUuid' => $this->projetoUuid,
            'nomeBase' => $this->nomeBase,
            'trechos' => array_map(static fn (TrechoEdicaoVideoDTO $trecho): array => $trecho->paraArray(), $this->trechos),
            'ajustes' => $this->ajustes->paraArray(),
            'categoriaId' => $this->categoriaId,
            'dataCaptura' => $this->dataCaptura,
            'intervaloMinutosClipes' => $this->intervaloMinutosClipes,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        $trechosBrutos = is_array($dados['trechos'] ?? null) ? $dados['trechos'] : [];
        $trechos = [];
        foreach ($trechosBrutos as $item) {
            if (is_array($item)) {
                $trechos[] = TrechoEdicaoVideoDTO::deArray($item);
            }
        }

        $ajustesBrutos = is_array($dados['ajustes'] ?? null) ? $dados['ajustes'] : [];

        return new self(
            modo: ModoExportacaoVideo::from((string) ($dados['modo'] ?? ModoExportacaoVideo::Unir->value)),
            nomeBase: (string) ($dados['nomeBase'] ?? 'video_editado'),
            trechos: $trechos,
            ajustes: AjustesEdicaoVideoDTO::deArray($ajustesBrutos),
            destino: DestinoExportacaoVideo::tryFrom((string) ($dados['destino'] ?? '')) ?? DestinoExportacaoVideo::ApenasBaixar,
            projetoUuid: is_string($dados['projetoUuid'] ?? null) && '' !== trim($dados['projetoUuid']) ? $dados['projetoUuid'] : null,
            categoriaId: is_string($dados['categoriaId'] ?? null) && '' !== trim($dados['categoriaId']) ? $dados['categoriaId'] : null,
            dataCaptura: is_string($dados['dataCaptura'] ?? null) && '' !== trim($dados['dataCaptura']) ? $dados['dataCaptura'] : null,
            intervaloMinutosClipes: (int) ($dados['intervaloMinutosClipes'] ?? 1),
        );
    }
}
