<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\DataObject\LetraPainel\BuscarLetraPainelDTO;
use App\DataObject\LetraPainel\TituloVideoInterpretadoDTO;
use App\DataObject\Pronuncia\BuscarLetraMusicaDTO;
use App\DataObject\Pronuncia\LetraMusicaPronunciadaDTO;
use App\Domain\LetraPainel\InterpretadorTituloVideo;
use App\Domain\Pronuncia\NormalizadorTituloMusica;
use App\Service\Pronuncia\ObterLetraMusicaPronunciaService;

final readonly class ObterLetraPainelService
{
    private const string PREFIXO_CODIGO_BUSCA = 'busca:';
    private const string SEPARADOR_CHAVE = '|';
    private const string ALGORITMO_CHAVE = 'sha1';
    private const string ORIGEM_VIDEO = 'video';
    private const string ORIGEM_NAVEGADOR = 'navegador';

    public function __construct(
        private ObterLetraMusicaPronunciaService $obterLetraService,
        private NormalizadorTituloMusica $normalizadorTitulo,
        private InterpretadorTituloVideo $interpretadorTitulo,
    ) {
    }

    public function executar(BuscarLetraPainelDTO $dto): LetraMusicaPronunciadaDTO
    {
        $interpretado = in_array($dto->origem, [self::ORIGEM_VIDEO, self::ORIGEM_NAVEGADOR], true) ? $this->interpretadorTitulo->interpretar($dto->titulo, $dto->artista) : null;
        if (null !== $interpretado && (self::ORIGEM_VIDEO === $dto->origem || null !== $interpretado->versao || $interpretado->artistaNoTitulo)) {
            return $this->executarVideo($dto, $interpretado);
        }

        return $this->obterLetraService->executar(new BuscarLetraMusicaDTO(
            $this->codigoDaFaixa($dto),
            $dto->titulo,
            $dto->artista,
            $dto->album,
            $dto->duracaoMs,
        ));
    }

    /**
     * Vídeo comum do YouTube: o título traz "Artista - Música (slowed + reverb)" e o canal não é o artista, então tenta cada leitura do título até achar letra.
     */
    private function executarVideo(BuscarLetraPainelDTO $dto, TituloVideoInterpretadoDTO $interpretado): LetraMusicaPronunciadaDTO
    {
        $codigo = $this->codigoDoVideo($dto);
        $duracaoMs = null === $interpretado->versao ? 0 : $dto->duracaoMs;
        $resultado = null;
        foreach ($interpretado->variantes as $variante) {
            $resultado = $this->obterLetraService->executar(new BuscarLetraMusicaDTO($codigo, $variante->titulo, $variante->artista, $dto->album, $duracaoMs, $interpretado->versao));
            if ($resultado->letra->situacao()->temLinhas() || $resultado->letra->situacao()->isInstrumental()) {
                return $resultado;
            }
        }

        return $resultado;
    }

    private function codigoDoVideo(BuscarLetraPainelDTO $dto): string
    {
        $codigo = trim((string) $dto->codigoFaixa);
        if ('' !== $codigo) {
            return $codigo;
        }

        return self::PREFIXO_CODIGO_BUSCA.hash(self::ALGORITMO_CHAVE, mb_strtolower($dto->titulo).self::SEPARADOR_CHAVE.trim($dto->artista));
    }

    private function codigoDaFaixa(BuscarLetraPainelDTO $dto): string
    {
        $codigo = trim((string) $dto->codigoFaixa);
        if ('' !== $codigo) {
            return $codigo;
        }

        $chave = mb_strtolower($this->normalizadorTitulo->semSufixos($dto->titulo).self::SEPARADOR_CHAVE.trim($dto->artista));

        return self::PREFIXO_CODIGO_BUSCA.hash(self::ALGORITMO_CHAVE, $chave);
    }
}
