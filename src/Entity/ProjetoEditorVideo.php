<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\DestinoExportacaoVideo;
use App\Enum\ModoExportacaoVideo;
use App\Repository\ProjetoEditorVideoRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ProjetoEditorVideoRepository::class)]
#[ORM\Table(name: 'projeto_editor_video')]
#[ORM\Index(name: 'IDX_PROJETO_EDITOR_VIDEO_USUARIO_ATUALIZADO', fields: ['usuario', 'atualizadoEm'])]
class ProjetoEditorVideo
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

    #[ORM\Column(type: Types::STRING, length: 30, enumType: ModoExportacaoVideo::class)]
    private ModoExportacaoVideo $modo;

    #[ORM\Column(type: Types::STRING, length: 30, enumType: DestinoExportacaoVideo::class)]
    private DestinoExportacaoVideo $destino;

    #[ORM\Column(type: Types::STRING, length: 36, nullable: true)]
    private ?string $mediaItemOrigemUuid = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $arquivoOrigem = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $arquivoMiniatura = null;

    /**
     * @var list<array<string, mixed>>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $arquivosSaida = [];

    /**
     * @var array<string, mixed>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $configuracao;

    #[ORM\Column(type: Types::FLOAT)]
    private float $duracaoOriginalSegundos = 0.0;

    #[ORM\Column(type: Types::FLOAT)]
    private float $duracaoFinalSegundos = 0.0;

    #[ORM\Column(type: Types::INTEGER)]
    private int $largura = 0;

    #[ORM\Column(type: Types::INTEGER)]
    private int $altura = 0;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $temAudio = true;

    #[ORM\Column(type: Types::BIGINT)]
    private string $tamanhoOrigemBytes = '0';

    #[ORM\Column(type: Types::INTEGER)]
    private int $totalTrechos = 1;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $criadoEm;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $atualizadoEm;

    /**
     * @param array<string, mixed> $configuracao
     */
    public function __construct(
        Usuario $usuario,
        string $titulo,
        ModoExportacaoVideo $modo,
        DestinoExportacaoVideo $destino,
        array $configuracao,
        float $duracaoOriginalSegundos,
        float $duracaoFinalSegundos,
        int $largura,
        int $altura,
        bool $temAudio,
        int $tamanhoOrigemBytes,
        int $totalTrechos,
        ?string $mediaItemOrigemUuid = null,
    ) {
        $this->uuid = Uuid::v7();
        $this->usuario = $usuario;
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->modo = $modo;
        $this->destino = $destino;
        $this->configuracao = $configuracao;
        $this->duracaoOriginalSegundos = max(0.0, $duracaoOriginalSegundos);
        $this->duracaoFinalSegundos = max(0.0, $duracaoFinalSegundos);
        $this->largura = max(0, $largura);
        $this->altura = max(0, $altura);
        $this->temAudio = $temAudio;
        $this->tamanhoOrigemBytes = (string) max(0, $tamanhoOrigemBytes);
        $this->totalTrechos = max(1, $totalTrechos);
        $this->mediaItemOrigemUuid = $mediaItemOrigemUuid;
        $this->criadoEm = new DateTimeImmutable();
        $this->atualizadoEm = $this->criadoEm;
    }

    /**
     * @param array<string, mixed> $configuracao
     */
    public function atualizarConfiguracao(
        string $titulo,
        ModoExportacaoVideo $modo,
        DestinoExportacaoVideo $destino,
        array $configuracao,
        float $duracaoOriginalSegundos,
        float $duracaoFinalSegundos,
        int $largura,
        int $altura,
        bool $temAudio,
        int $tamanhoOrigemBytes,
        int $totalTrechos,
    ): self {
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->modo = $modo;
        $this->destino = $destino;
        $this->configuracao = $configuracao;
        $this->duracaoOriginalSegundos = max(0.0, $duracaoOriginalSegundos);
        $this->duracaoFinalSegundos = max(0.0, $duracaoFinalSegundos);
        $this->largura = max(0, $largura);
        $this->altura = max(0, $altura);
        $this->temAudio = $temAudio;
        $this->tamanhoOrigemBytes = (string) max(0, $tamanhoOrigemBytes);
        $this->totalTrechos = max(1, $totalTrechos);
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    /**
     * @param list<array<string, mixed>> $arquivosSaida
     */
    public function registrarSaidas(array $arquivosSaida): self
    {
        $this->arquivosSaida = $arquivosSaida;
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function vincularMediaItemNaSaida(int $indice, string $mediaItemUuid): self
    {
        foreach ($this->arquivosSaida as $pos => $saida) {
            if ((int) ($saida['indice'] ?? -1) === $indice) {
                $this->arquivosSaida[$pos]['mediaItemUuid'] = $mediaItemUuid;
                $this->destino = DestinoExportacaoVideo::SalvarBiblioteca;
                $this->atualizadoEm = new DateTimeImmutable();
                break;
            }
        }

        return $this;
    }

    public function renomear(string $titulo): self
    {
        $this->titulo = mb_substr(trim($titulo), 0, self::TAMANHO_MAXIMO_TITULO);
        $this->atualizadoEm = new DateTimeImmutable();

        return $this;
    }

    public function definirArquivoOrigem(?string $arquivoOrigem): self
    {
        $this->arquivoOrigem = $arquivoOrigem;

        return $this;
    }

    public function definirArquivoMiniatura(?string $arquivoMiniatura): self
    {
        $this->arquivoMiniatura = $arquivoMiniatura;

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

    public function modo(): ModoExportacaoVideo
    {
        return $this->modo;
    }

    public function destino(): DestinoExportacaoVideo
    {
        return $this->destino;
    }

    public function mediaItemOrigemUuid(): ?string
    {
        return $this->mediaItemOrigemUuid;
    }

    public function arquivoOrigem(): ?string
    {
        return $this->arquivoOrigem;
    }

    public function arquivoMiniatura(): ?string
    {
        return $this->arquivoMiniatura;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function arquivosSaida(): array
    {
        return $this->arquivosSaida;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function saidaPorIndice(int $indice): ?array
    {
        foreach ($this->arquivosSaida as $saida) {
            if ((int) ($saida['indice'] ?? -1) === $indice) {
                return $saida;
            }
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    public function configuracao(): array
    {
        return $this->configuracao;
    }

    public function duracaoOriginalSegundos(): float
    {
        return $this->duracaoOriginalSegundos;
    }

    public function duracaoFinalSegundos(): float
    {
        return $this->duracaoFinalSegundos;
    }

    public function largura(): int
    {
        return $this->largura;
    }

    public function altura(): int
    {
        return $this->altura;
    }

    public function isTemAudio(): bool
    {
        return $this->temAudio;
    }

    public function tamanhoOrigemBytes(): int
    {
        return (int) $this->tamanhoOrigemBytes;
    }

    public function totalTrechos(): int
    {
        return $this->totalTrechos;
    }

    public function isPossuiMiniatura(): bool
    {
        return null !== $this->arquivoMiniatura && '' !== $this->arquivoMiniatura;
    }

    public function isPossuiOrigemLocal(): bool
    {
        return null !== $this->arquivoOrigem && '' !== $this->arquivoOrigem;
    }

    public function isPossuiSaidas(): bool
    {
        return [] !== $this->arquivosSaida;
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
