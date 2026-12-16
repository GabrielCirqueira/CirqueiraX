<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\ProjetoEditorMidiasRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ProjetoEditorMidiasRepository::class)]
#[ORM\Table(name: 'projeto_editor_midias')]
#[ORM\Index(name: 'IDX_PROJETO_EDITOR_MIDIAS_USUARIO_ATUALIZADO', fields: ['usuario', 'atualizadoEm'])]
class ProjetoEditorMidias
{
    private const int TAMANHO_MAXIMO_TITULO = 255;

    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    private Uuid $uuid;

    #[ORM\ManyToOne(targetEntity: Usuario::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Usuario $usuario;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $titulo;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $criadoEm;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $atualizadoEm;

    public function __construct(Usuario $usuario, string $titulo)
    {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->criadoEm = new DateTimeImmutable();
        $this->atualizadoEm = $this->criadoEm;
    }

    public function renomear(string $titulo): self
    {
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->tocar();

        return $this;
    }

    public function tocar(): self
    {
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function uuid(): Uuid
    {
        return $this->uuid;
    }

    public function uuidTexto(): string
    {
        return $this->uuid->toRfc4122();
    }

    public function usuario(): Usuario
    {
        return $this->usuario;
    }

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function criadoEm(): DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): DateTimeImmutable
    {
        return $this->atualizadoEm;
    }
}
