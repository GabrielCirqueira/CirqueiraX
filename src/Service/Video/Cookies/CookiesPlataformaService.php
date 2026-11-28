<?php

declare(strict_types=1);

namespace App\Service\Video\Cookies;

use App\Enum\PlataformaCookies;
use App\Exception\Video\CookiesPlataformaException;

/**
 * Guarda os cookies de login de cada rede em var/cookies/{rede}.txt, no formato Netscape que o yt-dlp lê.
 * Aceita o cookies.txt pronto ou o JSON da extensão Cookie-Editor, e guarda só os cookies da própria rede.
 */
final readonly class CookiesPlataformaService
{
    private const string CABECALHO_NETSCAPE = "# Netscape HTTP Cookie File\n# Gerado pelo CirqueiraX\n\n";
    private const int CAMPOS_LINHA_NETSCAPE = 7;
    private const string PREFIXO_HTTP_ONLY = '#HttpOnly_';
    private const int SEGUNDOS_POR_DIA = 86400;

    public function __construct(
        private string $projectDir,
    ) {
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function listarSituacao(): array
    {
        return array_map(fn (PlataformaCookies $plataforma): array => $this->situacao($plataforma), PlataformaCookies::cases());
    }

    /**
     * @return array<string, mixed>
     */
    public function salvar(PlataformaCookies $plataforma, string $conteudo): array
    {
        $conteudo = trim($conteudo);
        if ('' === $conteudo) {
            throw CookiesPlataformaException::conteudoVazio();
        }

        $linhas = $this->linhasDaRede($plataforma, $this->paraLinhasNetscape($conteudo));
        if ([] === $linhas) {
            throw CookiesPlataformaException::semCookiesDaRede($plataforma->nome());
        }

        if (null === $this->buscarCookie($linhas, $plataforma->cookieDeSessao())) {
            throw CookiesPlataformaException::semLogin($plataforma->nome());
        }

        $caminho = $this->caminho($plataforma);
        if (!is_dir(dirname($caminho))) {
            mkdir(dirname($caminho), 0775, true);
        }

        $temporario = $caminho.'.tmp';
        file_put_contents($temporario, self::CABECALHO_NETSCAPE.implode("\n", $linhas)."\n");
        chmod($temporario, 0640);
        rename($temporario, $caminho);

        return $this->situacao($plataforma);
    }

    public function remover(PlataformaCookies $plataforma): void
    {
        $caminho = $this->caminho($plataforma);
        if (is_file($caminho)) {
            unlink($caminho);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function situacao(PlataformaCookies $plataforma): array
    {
        $caminho = $this->caminho($plataforma);
        $base = [
            'plataforma' => $plataforma->value,
            'nome' => $plataforma->nome(),
            'configurado' => false,
            'logado' => false,
            'quantidade' => 0,
            'atualizadoEm' => null,
            'expiraEm' => null,
            'diasParaExpirar' => null,
        ];

        if (!is_file($caminho) || 0 === filesize($caminho)) {
            return $base;
        }

        $linhas = $this->linhasDaRede($plataforma, $this->paraLinhasNetscape((string) file_get_contents($caminho)));
        $sessao = $this->buscarCookie($linhas, $plataforma->cookieDeSessao());
        $expiracao = null === $sessao ? 0 : (int) $sessao[4];
        $temExpiracao = $expiracao > 0;

        return [
            ...$base,
            'configurado' => true,
            'logado' => null !== $sessao && (!$temExpiracao || $expiracao > time()),
            'quantidade' => count($linhas),
            'atualizadoEm' => date(\DateTimeInterface::ATOM, (int) filemtime($caminho)),
            'expiraEm' => $temExpiracao ? date(\DateTimeInterface::ATOM, $expiracao) : null,
            'diasParaExpirar' => $temExpiracao ? (int) floor(($expiracao - time()) / self::SEGUNDOS_POR_DIA) : null,
        ];
    }

    private function caminho(PlataformaCookies $plataforma): string
    {
        return $this->projectDir.'/var/cookies/'.$plataforma->value.'.txt';
    }

    /**
     * @return list<string>
     */
    private function paraLinhasNetscape(string $conteudo): array
    {
        $conteudo = trim($conteudo);
        if (str_starts_with($conteudo, '[') || str_starts_with($conteudo, '{')) {
            return $this->jsonParaNetscape($conteudo);
        }

        $linhas = [];
        foreach (preg_split('/\r\n|\r|\n/', $conteudo) ?: [] as $linha) {
            $linha = trim($linha);
            $ehComentario = '' === $linha || (str_starts_with($linha, '#') && !str_starts_with($linha, self::PREFIXO_HTTP_ONLY));
            if ($ehComentario) {
                continue;
            }

            if (self::CAMPOS_LINHA_NETSCAPE !== count(explode("\t", $linha))) {
                throw CookiesPlataformaException::formatoInvalido();
            }

            $linhas[] = $linha;
        }

        return $linhas;
    }

    /**
     * @return list<string>
     */
    private function jsonParaNetscape(string $conteudo): array
    {
        $dados = json_decode($conteudo, true);
        $cookies = is_array($dados) && isset($dados['cookies']) && is_array($dados['cookies']) ? $dados['cookies'] : $dados;
        if (!is_array($cookies)) {
            throw CookiesPlataformaException::formatoInvalido();
        }

        $linhas = [];
        foreach ($cookies as $cookie) {
            if (!is_array($cookie) || !isset($cookie['domain'], $cookie['name'])) {
                throw CookiesPlataformaException::formatoInvalido();
            }

            $dominio = (string) $cookie['domain'];
            $expiracao = (int) ($cookie['expirationDate'] ?? $cookie['expires'] ?? 0);
            $linhas[] = implode("\t", [
                $dominio,
                str_starts_with($dominio, '.') ? 'TRUE' : 'FALSE',
                (string) ($cookie['path'] ?? '/'),
                ($cookie['secure'] ?? false) ? 'TRUE' : 'FALSE',
                (string) max(0, $expiracao),
                (string) $cookie['name'],
                (string) ($cookie['value'] ?? ''),
            ]);
        }

        return $linhas;
    }

    /**
     * @param list<string> $linhas
     *
     * @return list<string>
     */
    private function linhasDaRede(PlataformaCookies $plataforma, array $linhas): array
    {
        return array_values(array_filter($linhas, function (string $linha) use ($plataforma): bool {
            $dominio = strtolower(ltrim(str_replace(self::PREFIXO_HTTP_ONLY, '', explode("\t", $linha)[0]), '.'));
            foreach ($plataforma->dominios() as $dominioRede) {
                if ($dominio === $dominioRede || str_ends_with($dominio, '.'.$dominioRede)) {
                    return true;
                }
            }

            return false;
        }));
    }

    /**
     * @param list<string> $linhas
     *
     * @return list<string>|null
     */
    private function buscarCookie(array $linhas, string $nome): ?array
    {
        foreach ($linhas as $linha) {
            $campos = explode("\t", $linha);
            if ($nome === $campos[5] && '' !== $campos[6]) {
                return $campos;
            }
        }

        return null;
    }
}
