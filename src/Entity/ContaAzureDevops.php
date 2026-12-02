<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\ContaAzureDevopsRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ContaAzureDevopsRepository::class)]
#[ORM\Table(name: 'conta_azure_devops')]
#[ORM\UniqueConstraint(name: 'UNIQ_CONTA_AZURE_DEVOPS_USUARIO', fields: ['usuario'])]
#[ORM\HasLifecycleCallbacks]
class ContaAzureDevops
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    private Uuid $uuid;

    #[ORM\OneToOne(targetEntity: Usuario::class)]
    #[ORM\JoinColumn(name: 'usuario_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Usuario $usuario;

    #[ORM\Column(type: 'string', length: 100)]
    private string $organizacao;

    #[ORM\Column(type: 'text')]
    private string $tokenCriptografado;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $nomeUsuario = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $conectadoEm;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $ultimaBuscaEm = null;

    #[ORM\Column(type: 'integer')]
    private int $totalBuscas = 0;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    public function __construct(Usuario $usuario, string $organizacao, string $tokenCriptografado)
    {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->organizacao = $organizacao;
        $this->tokenCriptografado = $tokenCriptografado;
        $this->conectadoEm = new \DateTimeImmutable();
        $this->criadoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function atualizarDataModificacao(): void
    {
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public function conectar(string $organizacao, string $tokenCriptografado, ?string $nomeUsuario): self
    {
        $this->organizacao = $organizacao;
        $this->tokenCriptografado = $tokenCriptografado;
        $this->nomeUsuario = $nomeUsuario;
        $this->conectadoEm = new \DateTimeImmutable();

        return $this;
    }

    public function registrarBusca(): self
    {
        $this->ultimaBuscaEm = new \DateTimeImmutable();
        ++$this->totalBuscas;

        return $this;
    }

    public function uuid(): Uuid
    {
        return $this->uuid;
    }

    public function usuario(): Usuario
    {
        return $this->usuario;
    }

    public function organizacao(): string
    {
        return $this->organizacao;
    }

    public function tokenCriptografado(): string
    {
        return $this->tokenCriptografado;
    }

    public function nomeUsuario(): ?string
    {
        return $this->nomeUsuario;
    }

    public function conectadoEm(): \DateTimeImmutable
    {
        return $this->conectadoEm;
    }

    public function ultimaBuscaEm(): ?\DateTimeImmutable
    {
        return $this->ultimaBuscaEm;
    }

    public function totalBuscas(): int
    {
        return $this->totalBuscas;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }
}
