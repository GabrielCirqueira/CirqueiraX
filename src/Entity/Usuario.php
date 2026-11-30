<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\FonteCapturaYoutubeMusic;
use App\Enum\FuncionalidadeSistema;
use App\Repository\UsuarioRepository;
use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UsuarioRepository::class)]
#[ORM\Table(name: 'usuario')]
#[ORM\UniqueConstraint(name: 'UNIQ_USUARIO_USERNAME', fields: ['username'])]
#[ORM\UniqueConstraint(name: 'UNIQ_USUARIO_EMAIL', fields: ['email'])]
class Usuario implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private ?int $id = null;

    #[ORM\Column(type: 'string', length: 255)]
    private string $nomeCompleto;

    #[ORM\Column(type: 'string', length: 100, unique: true)]
    private string $username;

    #[ORM\Column(type: 'string', length: 180, unique: true)]
    private string $email;

    #[ORM\Column(type: 'string')]
    private string $password;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $roles = [];

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $atualizadoEm;

    #[ORM\Column(type: 'smallint', options: ['default' => 30])]
    private int $metaEscutaMinutos = 30;

    #[ORM\Column(type: 'string', length: 150, nullable: true)]
    private ?string $pastaArmazenamento = null;

    #[ORM\Column(type: 'string', length: 20, enumType: FonteCapturaYoutubeMusic::class, options: ['default' => 'coletor'])]
    private FonteCapturaYoutubeMusic $fonteCapturaYoutubeMusic = FonteCapturaYoutubeMusic::Coletor;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $permissoes = [];

    public function __construct(string $nomeCompleto, string $username, string $email)
    {
        $this->nomeCompleto = $nomeCompleto;
        $this->username = $username;
        $this->email = $email;
        $this->password = '';
        $this->criadoEm = new DateTimeImmutable();
        $this->atualizadoEm = new DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNomeCompleto(): string
    {
        return $this->nomeCompleto;
    }

    public function setNomeCompleto(string $nomeCompleto): static
    {
        $this->nomeCompleto = $nomeCompleto;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    /** @return non-empty-string */
    public function getUserIdentifier(): string
    {
        return $this->email !== '' ? $this->email : $this->username;
    }

    public function setUsername(string $username): static
    {
        $this->username = $username;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    /** @return list<string> */
    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';

        return array_values(array_unique($roles));
    }

    /** @param list<string> $roles */
    public function setRoles(array $roles): static
    {
        $this->roles = $roles;

        return $this;
    }

    public function eraseCredentials(): void {}

    public function pastaArmazenamento(): string
    {
        return $this->pastaArmazenamento ?? 'usuarios/' . $this->username;
    }

    public function isAdmin(): bool
    {
        return in_array('ROLE_ADMIN', $this->getRoles(), true)
            || in_array('ROLE_SUPER_ADMIN', $this->getRoles(), true);
    }

    public function isAdministrador(): bool
    {
        return $this->isAdmin();
    }

    /**
     * @return list<string>
     */
    public function permissoes(): array
    {
        return array_values(array_unique($this->permissoes));
    }

    /**
     * @param list<string> $permissoes
     */
    public function definirPermissoes(array $permissoes): static
    {
        $validas = [];
        foreach ($permissoes as $permissao) {
            if (null === FuncionalidadeSistema::tryFrom($permissao)) {
                continue;
            }
            $validas[] = $permissao;
        }
        $this->permissoes = array_values(array_unique($validas));
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function possuiPermissao(FuncionalidadeSistema $funcionalidade): bool
    {
        if ($this->isAdministrador()) {
            return true;
        }

        return in_array($funcionalidade->value, $this->permissoes(), true);
    }

    public function isPodeCategorizarMidias(): bool
    {
        return $this->possuiPermissao(FuncionalidadeSistema::CentralMidias)
            || $this->possuiPermissao(FuncionalidadeSistema::GoogleFotos);
    }

    public function promoverAdministrador(): static
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_ADMIN';
        $this->roles = array_values(array_unique($roles));
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function rebaixarAdministrador(): static
    {
        $this->roles = array_values(array_filter(
            $this->roles,
            static fn (string $papel): bool => !in_array($papel, ['ROLE_ADMIN', 'ROLE_SUPER_ADMIN'], true),
        ));
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function fonteCapturaYoutubeMusic(): FonteCapturaYoutubeMusic
    {
        return $this->fonteCapturaYoutubeMusic;
    }

    public function definirFonteCapturaYoutubeMusic(FonteCapturaYoutubeMusic $fonte): static
    {
        $this->fonteCapturaYoutubeMusic = $fonte;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function getMetaEscutaMinutos(): int
    {
        return $this->metaEscutaMinutos;
    }

    public function definirMetaEscutaMinutos(int $minutos): static
    {
        $this->metaEscutaMinutos = max(5, min(600, $minutos));
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function getAtualizadoEm(): DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    public function getCriadoEm(): DateTimeImmutable
    {
        return $this->criadoEm;
    }
}
