<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\PresetAjusteImagemRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: PresetAjusteImagemRepository::class)]
#[ORM\Table(name: 'preset_ajuste_imagem')]
#[ORM\Index(name: 'IDX_PRESET_AJUSTE_IMAGEM_USUARIO_NOME', fields: ['usuario', 'nome'])]
class PresetAjusteImagem
{
    private const int TAMANHO_MAXIMO_NOME = 80;

    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    private Uuid $uuid;

    #[ORM\ManyToOne(targetEntity: Usuario::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Usuario $usuario;

    #[ORM\Column(type: Types::STRING, length: 80)]
    private string $nome;

    /**
     * @var array<string, bool|float|int|string>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $ajustes;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $criadoEm;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $atualizadoEm;

    /**
     * @param array<string, bool|float|int|string> $ajustes
     */
    public function __construct(Usuario $usuario, string $nome, array $ajustes)
    {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->nome = mb_substr(trim($nome), 0, self::TAMANHO_MAXIMO_NOME);
        $this->ajustes = $ajustes;
        $this->criadoEm = new DateTimeImmutable();
        $this->atualizadoEm = $this->criadoEm;
    }

    /**
     * @param array<string, bool|float|int|string> $ajustes
     */
    public function atualizar(string $nome, array $ajustes): self
    {
        $this->nome = mb_substr(trim($nome), 0, self::TAMANHO_MAXIMO_NOME);
        $this->ajustes = $ajustes;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function uuidTexto(): string
    {
        return $this->uuid->toRfc4122();
    }

    public function usuario(): Usuario
    {
        return $this->usuario;
    }

    public function nome(): string
    {
        return $this->nome;
    }

    /**
     * @return array<string, bool|float|int|string>
     */
    public function ajustes(): array
    {
        return $this->ajustes;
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
