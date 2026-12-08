<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\DataObject\LetraPainel\GerarTokenLetraPainelDTO;
use App\DataObject\LetraPainel\TokenLetraPainelGeradoDTO;
use App\Entity\TokenLetraPainel;
use App\Entity\Usuario;
use App\Exception\LetraPainel\LetraPainelException;
use App\Repository\TokenLetraPainelRepository;

final readonly class GerarTokenLetraPainelService
{
    public const int LIMITE_APARELHOS_ATIVOS = 5;
    private const int BYTES_TOKEN = 32;
    private const string PREFIXO_TOKEN = 'cxlp_';
    private const string ALGORITMO_HASH = 'sha256';

    public function __construct(
        private TokenLetraPainelRepository $tokenRepository,
    ) {
    }

    public function executar(Usuario $usuario, GerarTokenLetraPainelDTO $dto): TokenLetraPainelGeradoDTO
    {
        if ($this->tokenRepository->contarAtivosDoUsuario($usuario) >= self::LIMITE_APARELHOS_ATIVOS) {
            throw LetraPainelException::limiteDeAparelhos(self::LIMITE_APARELHOS_ATIVOS);
        }

        $textoToken = self::PREFIXO_TOKEN.bin2hex(random_bytes(self::BYTES_TOKEN));
        $token = new TokenLetraPainel($usuario, $dto->nomeAparelho, hash(self::ALGORITMO_HASH, $textoToken));
        $this->tokenRepository->salvar($token);

        return new TokenLetraPainelGeradoDTO($token, $textoToken);
    }
}
