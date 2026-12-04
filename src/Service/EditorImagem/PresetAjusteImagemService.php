<?php

declare(strict_types=1);

namespace App\Service\EditorImagem;

use App\DataObject\EditorImagem\SalvarPresetAjusteImagemDTO;
use App\Entity\PresetAjusteImagem;
use App\Entity\Usuario;
use App\Exception\EditorImagem\PresetAjusteImagemException;
use App\Repository\PresetAjusteImagemRepository;

final readonly class PresetAjusteImagemService
{
    private const int LIMITE_POR_USUARIO = 100;
    private const float VALOR_ABSOLUTO_MAXIMO = 1000.0;
    private const string PADRAO_CHAVE = '/^[a-zA-Z]{1,40}$/';
    private const string PADRAO_COR = '/^#[0-9a-fA-F]{6}$/';

    public function __construct(
        private PresetAjusteImagemRepository $presetRepository,
    ) {}

    /**
     * @return list<PresetAjusteImagem>
     */
    public function listar(Usuario $usuario): array
    {
        return $this->presetRepository->listarDoUsuario($usuario);
    }

    public function criar(SalvarPresetAjusteImagemDTO $dto, Usuario $usuario): PresetAjusteImagem
    {
        if ($this->presetRepository->contarDoUsuario($usuario) >= self::LIMITE_POR_USUARIO) {
            throw PresetAjusteImagemException::limiteAtingido(self::LIMITE_POR_USUARIO);
        }

        $preset = new PresetAjusteImagem($usuario, $dto->nome(), $this->sanitizar($dto->ajustes()));
        $this->presetRepository->salvar($preset);

        return $preset;
    }

    public function atualizar(string $uuid, SalvarPresetAjusteImagemDTO $dto, Usuario $usuario): PresetAjusteImagem
    {
        $preset = $this->buscar($uuid, $usuario);
        $preset->atualizar($dto->nome(), $this->sanitizar($dto->ajustes()));
        $this->presetRepository->salvar($preset);

        return $preset;
    }

    public function apagar(string $uuid, Usuario $usuario): void
    {
        $this->presetRepository->remover($this->buscar($uuid, $usuario));
    }

    private function buscar(string $uuid, Usuario $usuario): PresetAjusteImagem
    {
        return $this->presetRepository->buscarDoUsuario($uuid, $usuario)
            ?? throw PresetAjusteImagemException::naoEncontrado();
    }

    /**
     * @param array<string, mixed> $ajustes
     *
     * @return array<string, bool|float|int|string>
     */
    private function sanitizar(array $ajustes): array
    {
        $validos = [];
        foreach ($ajustes as $chave => $valor) {
            if (!is_string($chave) || 1 !== preg_match(self::PADRAO_CHAVE, $chave)) {
                continue;
            }

            $limpo = $this->valorValido($valor);
            if (null !== $limpo) {
                $validos[$chave] = $limpo;
            }
        }

        if ([] === $validos) {
            throw PresetAjusteImagemException::ajustesInvalidos();
        }

        return $validos;
    }

    private function valorValido(mixed $valor): bool|float|int|string|null
    {
        if (is_bool($valor)) {
            return $valor;
        }

        if ((is_int($valor) || is_float($valor)) && is_finite((float) $valor) && abs((float) $valor) <= self::VALOR_ABSOLUTO_MAXIMO) {
            return $valor;
        }

        if (is_string($valor) && 1 === preg_match(self::PADRAO_COR, $valor)) {
            return strtoupper($valor);
        }

        return null;
    }
}
