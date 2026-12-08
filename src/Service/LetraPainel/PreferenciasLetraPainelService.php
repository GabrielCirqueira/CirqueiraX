<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Domain\LetraPainel\ConversorPreferenciasLetraPainel;
use App\Domain\LetraPainel\OpcoesPreferenciaLetraPainel as Opcoes;
use App\Entity\PreferenciasLetraPainel;
use App\Entity\Usuario;
use App\Exception\LetraPainel\LetraPainelException;
use App\Repository\PreferenciasLetraPainelRepository;

final readonly class PreferenciasLetraPainelService
{
    public function __construct(
        private PreferenciasLetraPainelRepository $preferenciasRepository,
        private ConversorPreferenciasLetraPainel $conversor,
    ) {
    }

    /**
     * @return array<string, bool|int|string>
     */
    public function obter(Usuario $usuario): array
    {
        $salvas = $this->preferenciasRepository->buscarDoUsuario($usuario)?->config() ?? [];

        return [...Opcoes::PADRAO, ...$this->conversor->converter($salvas)];
    }

    /**
     * @param array<array-key, mixed> $recebidas
     *
     * @return array<string, bool|int|string>
     */
    public function salvar(Usuario $usuario, array $recebidas): array
    {
        $validas = [];
        foreach (array_intersect_key($recebidas, Opcoes::PADRAO) as $chave => $valor) {
            $validas[(string) $chave] = $this->validar((string) $chave, $valor);
        }

        $preferencias = $this->preferenciasRepository->buscarDoUsuario($usuario) ?? new PreferenciasLetraPainel($usuario);
        $this->preferenciasRepository->salvar(
            $preferencias->substituir([...$this->conversor->converter($preferencias->config()), ...$validas]),
        );

        return $this->obter($usuario);
    }

    private function validar(string $chave, mixed $valor): bool|int|string
    {
        $aceito = match (true) {
            isset(Opcoes::ESCOLHAS[$chave]) => is_string($valor) && in_array($valor, Opcoes::ESCOLHAS[$chave], true),
            isset(Opcoes::FAIXAS[$chave]) => is_int($valor) && $valor >= Opcoes::FAIXAS[$chave][0] && $valor <= Opcoes::FAIXAS[$chave][1],
            in_array($chave, Opcoes::LOGICAS, true) => is_bool($valor),
            in_array($chave, Opcoes::TEXTOS_LIVRES, true) => is_string($valor) && 1 === preg_match(Opcoes::PADRAO_TEXTO_LIVRE, $valor),
            default => false,
        };

        if (!$aceito || (!is_bool($valor) && !is_int($valor) && !is_string($valor))) {
            throw LetraPainelException::preferenciaInvalida($chave);
        }

        return $valor;
    }
}
