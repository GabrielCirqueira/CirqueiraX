<?php

declare(strict_types=1);

namespace App\Domain\AzureDevops;

use App\DataObject\AzureDevops\ItemTrabalhoAzureDevopsDTO;

final readonly class MapeadorItemTrabalhoAzureDevops
{
    private const string URL_ITEM = 'https://dev.azure.com/%s/%s/_workitems/edit/%d';
    private const string URL_ITEM_SEM_PROJETO = 'https://dev.azure.com/%s/_workitems/edit/%d';
    private const string SEPARADOR_CAMINHO = '\\';
    private const string SEPARADOR_TAGS = ';';
    private const string SEM_TITULO = '(sem título)';
    private const string SEM_VALOR = '—';
    private const array CAMPOS_DESCRICAO = ['System.Description', 'Microsoft.VSTS.TCM.ReproSteps', 'Microsoft.VSTS.TCM.SystemInfo'];
    private const array CAMPOS_ESFORCO = ['Microsoft.VSTS.Scheduling.StoryPoints', 'Microsoft.VSTS.Scheduling.Effort', 'Microsoft.VSTS.Scheduling.Size', 'Microsoft.VSTS.Scheduling.OriginalEstimate'];

    public function __construct(
        private ConversorHtmlTextoAzureDevops $conversor,
    ) {
    }

    /**
     * @param array<string, mixed> $campos
     */
    public function mapear(array $campos, string $organizacao): ItemTrabalhoAzureDevopsDTO
    {
        $id = (int) $campos['System.Id'];
        $projeto = $this->texto($campos['System.TeamProject'] ?? null);
        $responsavel = is_array($campos['System.AssignedTo'] ?? null) ? $campos['System.AssignedTo'] : [];
        $sprintCaminho = $this->texto($campos['System.IterationPath'] ?? null);

        return new ItemTrabalhoAzureDevopsDTO(
            id: $id,
            tipo: $this->texto($campos['System.WorkItemType'] ?? null) ?? self::SEM_VALOR,
            titulo: $this->texto($campos['System.Title'] ?? null) ?? self::SEM_TITULO,
            estado: $this->texto($campos['System.State'] ?? null) ?? self::SEM_VALOR,
            responsavelNome: $this->texto($responsavel['displayName'] ?? null),
            responsavelEmail: $this->texto($responsavel['uniqueName'] ?? null),
            projeto: $projeto,
            link: $this->montarLink($organizacao, $projeto, $id),
            descricao: $this->primeiroTextoRico($campos, self::CAMPOS_DESCRICAO),
            criteriosAceite: $this->conversor->converter($campos['Microsoft.VSTS.Common.AcceptanceCriteria'] ?? null),
            sprint: $this->ultimoSegmento($sprintCaminho),
            sprintCaminho: $sprintCaminho,
            area: $this->texto($campos['System.AreaPath'] ?? null),
            tags: $this->separarTags($campos['System.Tags'] ?? null),
            prioridade: is_numeric($campos['Microsoft.VSTS.Common.Priority'] ?? null) ? (int) $campos['Microsoft.VSTS.Common.Priority'] : null,
            esforco: $this->primeiroNumero($campos, self::CAMPOS_ESFORCO),
            trabalhoRestante: $this->primeiroNumero($campos, ['Microsoft.VSTS.Scheduling.RemainingWork']),
            criadoEm: $this->texto($campos['System.CreatedDate'] ?? null),
            alteradoEm: $this->texto($campos['System.ChangedDate'] ?? null),
            fechadoEm: $this->texto($campos['Microsoft.VSTS.Common.ClosedDate'] ?? null),
        );
    }

    private function montarLink(string $organizacao, ?string $projeto, int $id): string
    {
        if (null === $projeto) {
            return sprintf(self::URL_ITEM_SEM_PROJETO, rawurlencode($organizacao), $id);
        }

        return sprintf(self::URL_ITEM, rawurlencode($organizacao), rawurlencode($projeto), $id);
    }

    /**
     * @param array<string, mixed> $campos
     * @param list<string>         $chaves
     */
    private function primeiroTextoRico(array $campos, array $chaves): ?string
    {
        foreach ($chaves as $chave) {
            $texto = $this->conversor->converter($campos[$chave] ?? null);
            if (null !== $texto) {
                return $texto;
            }
        }

        return null;
    }

    /**
     * @param array<string, mixed> $campos
     * @param list<string>         $chaves
     */
    private function primeiroNumero(array $campos, array $chaves): ?float
    {
        foreach ($chaves as $chave) {
            if (is_numeric($campos[$chave] ?? null)) {
                return (float) $campos[$chave];
            }
        }

        return null;
    }

    /**
     * @return list<string>
     */
    private function separarTags(mixed $tags): array
    {
        if (!is_string($tags)) {
            return [];
        }

        return array_values(array_filter(array_map('trim', explode(self::SEPARADOR_TAGS, $tags)), static fn (string $tag): bool => '' !== $tag));
    }

    private function ultimoSegmento(?string $caminho): ?string
    {
        if (null === $caminho || !str_contains($caminho, self::SEPARADOR_CAMINHO)) {
            return null;
        }

        $partes = explode(self::SEPARADOR_CAMINHO, $caminho);

        return end($partes) ?: null;
    }

    private function texto(mixed $valor): ?string
    {
        return is_string($valor) && '' !== trim($valor) ? trim($valor) : null;
    }
}
