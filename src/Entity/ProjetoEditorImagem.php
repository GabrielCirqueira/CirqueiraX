<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\ProjetoEditorImagemRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ProjetoEditorImagemRepository::class)]
#[ORM\Table(name: 'projeto_editor_imagem')]
#[ORM\Index(name: 'IDX_PROJETO_EDITOR_IMAGEM_USUARIO_ATUALIZADO', fields: ['usuario', 'atualizadoEm'])]
class ProjetoEditorImagem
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

    #[ORM\Column(type: Types::INTEGER)]
    private int $largura;

    #[ORM\Column(type: Types::INTEGER)]
    private int $altura;

    #[ORM\Column(type: Types::INTEGER)]
    private int $totalCamadas = 0;

    #[ORM\Column(type: Types::STRING, length: 36, nullable: true)]
    private ?string $mediaItemOrigemUuid = null;

    /**
     * @var array<string, mixed>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $estadoCena;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $arquivoMiniatura = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $arquivoImagemBase = null;

    /**
     * @var array<string, string>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $arquivosCamadas = [];

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $criadoEm;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $atualizadoEm;

    /**
     * @param array<string, mixed>  $estadoCena
     * @param array<string, string> $arquivosCamadas
     */
    public function __construct(
        Usuario $usuario,
        string $titulo,
        int $largura,
        int $altura,
        int $totalCamadas,
        array $estadoCena,
        ?string $mediaItemOrigemUuid = null,
        array $arquivosCamadas = [],
    ) {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->largura = $largura;
        $this->altura = $altura;
        $this->totalCamadas = $totalCamadas;
        $this->estadoCena = $estadoCena;
        $this->mediaItemOrigemUuid = $mediaItemOrigemUuid;
        $this->arquivosCamadas = $arquivosCamadas;
        $this->criadoEm = new DateTimeImmutable();
        $this->atualizadoEm = $this->criadoEm;
    }

    /**
     * @param array<string, mixed>  $estadoCena
     * @param array<string, string> $arquivosCamadas
     */
    public function atualizarConteudo(
        string $titulo,
        int $largura,
        int $altura,
        int $totalCamadas,
        array $estadoCena,
        ?string $mediaItemOrigemUuid,
        array $arquivosCamadas,
    ): self {
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->largura = $largura;
        $this->altura = $altura;
        $this->totalCamadas = $totalCamadas;
        $this->estadoCena = $estadoCena;
        $this->mediaItemOrigemUuid = $mediaItemOrigemUuid;
        $this->arquivosCamadas = $arquivosCamadas;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function renomear(string $titulo): self
    {
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function definirArquivoMiniatura(?string $arquivoMiniatura): self
    {
        $this->arquivoMiniatura = $arquivoMiniatura;

        return $this;
    }

    public function definirArquivoImagemBase(?string $arquivoImagemBase): self
    {
        $this->arquivoImagemBase = $arquivoImagemBase;

        return $this;
    }

    public function duplicarPara(string $novoTitulo): self
    {
        $copia = new self(
            usuario: $this->usuario,
            titulo: $novoTitulo,
            largura: $this->largura,
            altura: $this->altura,
            totalCamadas: $this->totalCamadas,
            estadoCena: $this->estadoCena,
            mediaItemOrigemUuid: $this->mediaItemOrigemUuid,
            arquivosCamadas: $this->arquivosCamadas,
        );
        $copia->definirArquivoMiniatura($this->arquivoMiniatura);
        $copia->definirArquivoImagemBase($this->arquivoImagemBase);

        return $copia;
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

    public function largura(): int
    {
        return $this->largura;
    }

    public function altura(): int
    {
        return $this->altura;
    }

    public function totalCamadas(): int
    {
        return $this->totalCamadas;
    }

    public function mediaItemOrigemUuid(): ?string
    {
        return $this->mediaItemOrigemUuid;
    }

    /**
     * @return array<string, mixed>
     */
    public function estadoCena(): array
    {
        return $this->estadoCena;
    }

    public function arquivoMiniatura(): ?string
    {
        return $this->arquivoMiniatura;
    }

    public function arquivoImagemBase(): ?string
    {
        return $this->arquivoImagemBase;
    }

    /**
     * @return array<string, string>
     */
    public function arquivosCamadas(): array
    {
        return $this->arquivosCamadas;
    }

    public function arquivoDaCamada(string $imagemId): ?string
    {
        return $this->arquivosCamadas[$imagemId] ?? null;
    }

    public function isComMiniatura(): bool
    {
        return null !== $this->arquivoMiniatura && '' !== $this->arquivoMiniatura;
    }

    public function isComImagemBase(): bool
    {
        return null !== $this->arquivoImagemBase && '' !== $this->arquivoImagemBase;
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
