<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

use App\Support\TextoUtil;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\Request;

final readonly class SalvarProjetoImagemDTO
{
    private const string CAMPO_TITULO = 'titulo';
    private const string CAMPO_ESTADO_CENA = 'estadoCena';
    private const string CAMPO_MEDIA_ORIGEM = 'mediaItemOrigemUuid';
    private const string CAMPO_MANTER_IMAGEM_BASE = 'manterImagemBase';
    private const string CAMPO_MINIATURA = 'miniatura';
    private const string CAMPO_IMAGEM_BASE = 'imagemBase';
    private const string CAMPO_CAMADAS = 'camadas';
    private const string VALOR_VERDADEIRO = '1';
    private const string VALOR_TRUE = 'true';

    /**
     * @param array<string, UploadedFile> $camadas
     */
    public function __construct(
        private string $titulo,
        private string $estadoCenaJson,
        private ?string $mediaItemOrigemUuid,
        private bool $manterImagemBase,
        private ?UploadedFile $miniatura,
        private ?UploadedFile $imagemBase,
        private array $camadas,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $titulo = trim((string) $request->request->get(self::CAMPO_TITULO, ''));
        $estadoCenaJson = (string) $request->request->get(self::CAMPO_ESTADO_CENA, '');
        $mediaItemOrigemRaw = $request->request->get(self::CAMPO_MEDIA_ORIGEM);
        $mediaItemOrigemUuid = is_string($mediaItemOrigemRaw) && !TextoUtil::estaEmBranco($mediaItemOrigemRaw)
            ? trim($mediaItemOrigemRaw)
            : null;

        $manterBaseRaw = strtolower(trim((string) $request->request->get(self::CAMPO_MANTER_IMAGEM_BASE, '')));
        $manterImagemBase = self::VALOR_VERDADEIRO === $manterBaseRaw || self::VALOR_TRUE === $manterBaseRaw;

        $miniatura = $request->files->get(self::CAMPO_MINIATURA);
        $imagemBase = $request->files->get(self::CAMPO_IMAGEM_BASE);
        $camadasRaw = $request->files->all(self::CAMPO_CAMADAS);

        $camadas = [];
        foreach ($camadasRaw as $imagemId => $arquivo) {
            if (is_string($imagemId) && $arquivo instanceof UploadedFile) {
                $camadas[$imagemId] = $arquivo;
            }
        }

        return new self(
            titulo: $titulo,
            estadoCenaJson: $estadoCenaJson,
            mediaItemOrigemUuid: $mediaItemOrigemUuid,
            manterImagemBase: $manterImagemBase,
            miniatura: $miniatura instanceof UploadedFile ? $miniatura : null,
            imagemBase: $imagemBase instanceof UploadedFile ? $imagemBase : null,
            camadas: $camadas,
        );
    }

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function estadoCenaJson(): string
    {
        return $this->estadoCenaJson;
    }

    public function mediaItemOrigemUuid(): ?string
    {
        return $this->mediaItemOrigemUuid;
    }

    public function manterImagemBase(): bool
    {
        return $this->manterImagemBase;
    }

    public function miniatura(): ?UploadedFile
    {
        return $this->miniatura;
    }

    public function imagemBase(): ?UploadedFile
    {
        return $this->imagemBase;
    }

    /**
     * @return array<string, UploadedFile>
     */
    public function camadas(): array
    {
        return $this->camadas;
    }
}
