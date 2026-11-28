<?php

declare(strict_types=1);

namespace App\DataObject;

use App\Domain\MediaItem\RegrasUploadManual;
use App\Enum\StatusSessaoUpload;

/**
 * Estado de um envio em partes, guardado em JSON ao lado do arquivo que está sendo montado.
 */
final class SessaoUploadManual
{
    /**
     * @param list<int> $partesRecebidas
     */
    public function __construct(
        public readonly string $id,
        public readonly int $usuarioId,
        public readonly string $nome,
        public readonly int $tamanhoBytes,
        public readonly string $tipoMime,
        public readonly ?string $categoriaId,
        public readonly int $criadaEm,
        public array $partesRecebidas = [],
        public StatusSessaoUpload $status = StatusSessaoUpload::Recebendo,
        public ?string $mediaItemUuid = null,
        public ?string $erro = null,
        public readonly ?int $modificadoEmMs = null,
        public readonly ?string $dataCaptura = null,
    ) {
    }

    public function totalPartes(): int
    {
        return RegrasUploadManual::totalPartes($this->tamanhoBytes);
    }

    public function registrarParte(int $indice): void
    {
        if (in_array($indice, $this->partesRecebidas, true)) {
            return;
        }
        $this->partesRecebidas[] = $indice;
        sort($this->partesRecebidas);
    }

    public function recebeuTudo(): bool
    {
        return count($this->partesRecebidas) === $this->totalPartes();
    }

    public function concluir(string $mediaItemUuid, bool $duplicado): void
    {
        $this->mediaItemUuid = $mediaItemUuid;
        $this->status = $duplicado ? StatusSessaoUpload::Duplicado : StatusSessaoUpload::Concluido;
        $this->erro = null;
    }

    public function falhar(string $erro): void
    {
        $this->status = StatusSessaoUpload::Erro;
        $this->erro = $erro;
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'id' => $this->id,
            'usuarioId' => $this->usuarioId,
            'nome' => $this->nome,
            'tamanhoBytes' => $this->tamanhoBytes,
            'tipoMime' => $this->tipoMime,
            'categoriaId' => $this->categoriaId,
            'criadaEm' => $this->criadaEm,
            'partesRecebidas' => $this->partesRecebidas,
            'status' => $this->status->value,
            'mediaItemUuid' => $this->mediaItemUuid,
            'erro' => $this->erro,
            'modificadoEmMs' => $this->modificadoEmMs,
            'dataCaptura' => $this->dataCaptura,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        /** @var list<int> $partes */
        $partes = array_values(array_map('intval', (array) ($dados['partesRecebidas'] ?? [])));

        return new self(
            id: (string) $dados['id'],
            usuarioId: (int) $dados['usuarioId'],
            nome: (string) $dados['nome'],
            tamanhoBytes: (int) $dados['tamanhoBytes'],
            tipoMime: (string) $dados['tipoMime'],
            categoriaId: isset($dados['categoriaId']) ? (string) $dados['categoriaId'] : null,
            criadaEm: (int) $dados['criadaEm'],
            partesRecebidas: $partes,
            status: StatusSessaoUpload::from((string) $dados['status']),
            mediaItemUuid: isset($dados['mediaItemUuid']) ? (string) $dados['mediaItemUuid'] : null,
            erro: isset($dados['erro']) ? (string) $dados['erro'] : null,
            modificadoEmMs: isset($dados['modificadoEmMs']) ? (int) $dados['modificadoEmMs'] : null,
            dataCaptura: isset($dados['dataCaptura']) ? (string) $dados['dataCaptura'] : null,
        );
    }
}
