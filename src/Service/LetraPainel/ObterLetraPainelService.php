<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\DataObject\LetraPainel\BuscarLetraPainelDTO;
use App\DataObject\Pronuncia\BuscarLetraMusicaDTO;
use App\DataObject\Pronuncia\LetraMusicaPronunciadaDTO;
use App\Domain\Pronuncia\NormalizadorTituloMusica;
use App\Service\Pronuncia\ObterLetraMusicaPronunciaService;

final readonly class ObterLetraPainelService
{
    private const string PREFIXO_CODIGO_BUSCA = 'busca:';
    private const string SEPARADOR_CHAVE = '|';
    private const string ALGORITMO_CHAVE = 'sha1';

    public function __construct(
        private ObterLetraMusicaPronunciaService $obterLetraService,
        private NormalizadorTituloMusica $normalizadorTitulo,
    ) {
    }

    public function executar(BuscarLetraPainelDTO $dto): LetraMusicaPronunciadaDTO
    {
        return $this->obterLetraService->executar(new BuscarLetraMusicaDTO(
            $this->codigoDaFaixa($dto),
            $dto->titulo,
            $dto->artista,
            $dto->album,
            $dto->duracaoMs,
        ));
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
