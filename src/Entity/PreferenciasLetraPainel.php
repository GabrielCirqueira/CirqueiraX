<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\PreferenciasLetraPainelRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: PreferenciasLetraPainelRepository::class)]
#[ORM\Table(name: 'preferencias_letra_painel')]
#[ORM\UniqueConstraint(name: 'UNIQ_PREFERENCIAS_LETRA_PAINEL_USUARIO', fields: ['usuario'])]
class PreferenciasLetraPainel
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    private Uuid $uuid;

    #[ORM\ManyToOne(targetEntity: Usuario::class)]
    #[ORM\JoinColumn(name: 'usuario_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Usuario $usuario;

    /**
     * @var array<string, bool|int|string>
     */
    #[ORM\Column(type: 'json')]
    private array $config = [];

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    public function __construct(Usuario $usuario)
    {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    /**
     * @param array<string, bool|int|string> $parcial
     */
    public function mesclar(array $parcial): self
    {
        $this->config = [...$this->config, ...$parcial];
        $this->atualizadoEm = new \DateTimeImmutable();

        return $this;
    }

    /**
     * @return array<string, bool|int|string>
     */
    public function config(): array
    {
        return $this->config;
    }
}
