<?php

declare(strict_types=1);

namespace App\Domain\AzureDevops;

final readonly class ConversorHtmlTextoAzureDevops
{
    private const array QUEBRAS = [
        '~<\s*br\s*/?>~i' => "\n",
        '~<\s*/\s*(p|div|h[1-6]|tr|ul|ol|table|blockquote|pre)\s*>~i' => "\n",
        '~<\s*li[^>]*>~i' => "\n• ",
        '~<\s*/\s*(td|th)\s*>~i' => ' | ',
        '~<\s*img[^>]*>~i' => '[imagem]',
    ];
    private const string PADRAO_ESTILOS_SCRIPTS = '~<\s*(style|script)[^>]*>.*?<\s*/\s*\1\s*>~is';
    private const string PADRAO_ESPACOS_LINHA = '/[ \t\x{00A0}]+/u';
    private const string PADRAO_LINHAS_VAZIAS = "/\n{3,}/";
    private const string ESPACO = ' ';
    private const string DUAS_QUEBRAS = "\n\n";
    private const int TAMANHO_MAXIMO = 20000;

    /**
     * Transforma o HTML dos campos ricos (descrição, passos para reproduzir, critérios de aceite) em texto puro legível.
     */
    public function converter(mixed $html): ?string
    {
        if (!is_string($html) || '' === trim($html)) {
            return null;
        }

        $texto = (string) preg_replace(self::PADRAO_ESTILOS_SCRIPTS, '', $html);
        $texto = (string) preg_replace(array_keys(self::QUEBRAS), array_values(self::QUEBRAS), $texto);
        $texto = html_entity_decode(strip_tags($texto), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $linhas = array_map(fn (string $linha): string => trim((string) preg_replace(self::PADRAO_ESPACOS_LINHA, self::ESPACO, $linha)), explode("\n", $texto));
        $texto = trim((string) preg_replace(self::PADRAO_LINHAS_VAZIAS, self::DUAS_QUEBRAS, implode("\n", $linhas)));

        return '' === $texto ? null : mb_substr($texto, 0, self::TAMANHO_MAXIMO);
    }
}
