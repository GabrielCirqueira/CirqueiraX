<?php

declare(strict_types=1);

namespace App\Domain\Pronuncia;

use App\DataObject\Pronuncia\AnalisePronunciaDTO;
use App\DataObject\Pronuncia\PalavraPronunciadaDTO;
use App\Enum\IdiomaLinhaLetra;

final readonly class DetectorIdiomaLetra
{
    private const string PADRAO_SEPARADOR = "/[^\p{L}']+/u";
    private const string PADRAO_ACENTO_PORTUGUES = '/[ãõçáéíóúâêôàñ]/u';
    private const int PESO_ACENTO = 2;
    private const float PROPORCAO_APROXIMADA_ESTRANGEIRA = 0.5;
    private const float PROPORCAO_APROXIMADA_EMPATE = 0.34;
    private const int MINIMO_PALAVRAS_ESTRANGEIRAS = 2;

    private const array PALAVRAS_PORTUGUES = [
        'não', 'nao', 'você', 'voce', 'pra', 'que', 'uma', 'um', 'meu', 'minha', 'eu', 'ele', 'ela', 'com', 'tá', 'é', 'sou',
        'amor', 'saudade', 'quando', 'mais', 'porque', 'por', 'de', 'em', 'se', 'te', 'tudo', 'nada', 'só', 'vai', 'vou',
        'foi', 'esse', 'essa', 'isso', 'aqui', 'então', 'mas', 'como', 'já', 'gente', 'vida', 'noite', 'hoje', 'sem', 'seu', 'sua',
    ];

    private const array PALAVRAS_INGLES = [
        'the', 'you', 'and', 'i', 'is', 'my', 'it', 'to', 'in', 'of', 'your', 'on', 'be', "i'm", 'im', "don't", 'dont', 'we',
        'are', 'was', 'this', 'that', 'what', 'love', 'just', 'like', 'know', 'with', 'for', 'when', 'but', 'all', "can't",
        "i'll", "you're", 'gonna', 'wanna', 'got', 'get', 'never', 'her', 'his', 'she', 'he', 'they', 'them', 'there', "it's",
    ];

    /**
     * Decide o idioma linha a linha; as linhas sem pista nenhuma ("Oh", "Yeah") seguem o idioma da maioria da letra.
     *
     * @param list<string>                   $linhas
     * @param list<AnalisePronunciaDTO|null> $analises
     *
     * @return list<IdiomaLinhaLetra>
     */
    public function detectar(array $linhas, array $analises): array
    {
        $decididos = [];
        foreach ($linhas as $indice => $linha) {
            $decididos[] = $this->detectarLinha($linha, $analises[$indice] ?? null);
        }

        $principal = $this->principal($decididos);

        return array_map(static fn (?IdiomaLinhaLetra $idioma): IdiomaLinhaLetra => $idioma ?? $principal, $decididos);
    }

    /**
     * @param list<IdiomaLinhaLetra|null> $idiomas
     */
    public function principal(array $idiomas): IdiomaLinhaLetra
    {
        $contagem = array_count_values(array_map(static fn (IdiomaLinhaLetra $idioma): string => $idioma->value, array_filter($idiomas)));
        if ([] === $contagem) {
            return IdiomaLinhaLetra::Ingles;
        }

        arsort($contagem);

        return IdiomaLinhaLetra::from((string) array_key_first($contagem));
    }

    private function detectarLinha(string $linha, ?AnalisePronunciaDTO $analise): ?IdiomaLinhaLetra
    {
        $texto = str_replace('’', "'", mb_strtolower($linha));
        $palavras = preg_split(self::PADRAO_SEPARADOR, $texto, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $acentuadas = count(array_filter($palavras, static fn (string $palavra): bool => 1 === preg_match(self::PADRAO_ACENTO_PORTUGUES, $palavra)));
        $portugues = count(array_intersect($palavras, self::PALAVRAS_PORTUGUES)) + self::PESO_ACENTO * $acentuadas;
        $ingles = count(array_intersect($palavras, self::PALAVRAS_INGLES));
        $aproximada = $this->proporcaoAproximada($analise);

        return match (true) {
            $portugues > $ingles => IdiomaLinhaLetra::Portugues,
            $ingles > $portugues => IdiomaLinhaLetra::Ingles,
            $ingles > 0 => $aproximada >= self::PROPORCAO_APROXIMADA_EMPATE ? IdiomaLinhaLetra::Portugues : IdiomaLinhaLetra::Ingles,
            count($palavras) >= self::MINIMO_PALAVRAS_ESTRANGEIRAS && $aproximada >= self::PROPORCAO_APROXIMADA_ESTRANGEIRA => IdiomaLinhaLetra::Outro,
            default => null,
        };
    }

    private function proporcaoAproximada(?AnalisePronunciaDTO $analise): float
    {
        $palavras = $analise?->palavras() ?? [];
        if ([] === $palavras) {
            return 0.0;
        }

        return count(array_filter($palavras, static fn (PalavraPronunciadaDTO $palavra): bool => $palavra->isAproximada())) / count($palavras);
    }
}
