<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\SituacaoItemProjetoMidias;
use App\Enum\TipoItemProjetoMidias;
use App\Repository\ItemProjetoEditorMidiasRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ItemProjetoEditorMidiasRepository::class)]
#[ORM\Table(name: 'item_projeto_editor_midias')]
#[ORM\Index(name: 'IDX_ITEM_PROJETO_EDITOR_MIDIAS_PROJETO_ORDEM', fields: ['projeto', 'ordem'])]
class ItemProjetoEditorMidias
{
    private const int TAMANHO_MAXIMO_NOME = 255;
    private const int TAMANHO_MAXIMO_MIME = 100;

    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    private Uuid $uuid;

    #[ORM\ManyToOne(targetEntity: ProjetoEditorMidias::class)]
    #[ORM\JoinColumn(name: 'projeto_uuid', nullable: false, referencedColumnName: 'uuid', onDelete: 'CASCADE')]
    private ProjetoEditorMidias $projeto;

    #[ORM\Column(type: Types::STRING, length: 10, enumType: TipoItemProjetoMidias::class)]
    private TipoItemProjetoMidias $tipo;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $nome;

    #[ORM\Column(type: Types::STRING, length: 100)]
    private string $tipoMime;

    #[ORM\Column(type: Types::BIGINT)]
    private string $tamanhoBytes;

    #[ORM\Column(type: Types::INTEGER)]
    private int $ordem;

    #[ORM\Column(type: Types::STRING, length: 12, enumType: SituacaoItemProjetoMidias::class)]
    private SituacaoItemProjetoMidias $situacao = SituacaoItemProjetoMidias::Recebendo;

    /**
     * @var array<string, mixed>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $estado = [];

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $possuiEditado = false;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $possuiMiniatura = false;

    #[ORM\Column(type: Types::FLOAT, nullable: true)]
    private ?float $duracaoSegundos = null;

    #[ORM\Column(type: Types::BIGINT, nullable: true)]
    private ?string $modificadoEmMs = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private DateTimeImmutable $criadoEm;

    public function __construct(
        Uuid $uuid,
        ProjetoEditorMidias $projeto,
        TipoItemProjetoMidias $tipo,
        string $nome,
        string $tipoMime,
        int $tamanhoBytes,
        int $ordem,
        ?int $modificadoEmMs = null,
    ) {
        $this->uuid = $uuid;
        $this->projeto = $projeto;
        $this->tipo = $tipo;
        $this->nome = mb_substr(trim($nome), 0, self::TAMANHO_MAXIMO_NOME);
        $this->tipoMime = mb_substr(trim($tipoMime), 0, self::TAMANHO_MAXIMO_MIME);
        $this->tamanhoBytes = (string) $tamanhoBytes;
        $this->ordem = $ordem;
        $this->modificadoEmMs = null === $modificadoEmMs ? null : (string) $modificadoEmMs;
        $this->criadoEm = new DateTimeImmutable();
    }

    public function concluirEnvio(): self
    {
        $this->situacao = SituacaoItemProjetoMidias::Pronto;

        return $this;
    }

    /**
     * @param array<string, mixed> $estado
     */
    public function atualizarEstado(array $estado): self
    {
        $this->estado = $estado;

        return $this;
    }

    public function definirDuracao(?float $duracaoSegundos): self
    {
        $this->duracaoSegundos = $duracaoSegundos;

        return $this;
    }

    public function marcarEditado(bool $possuiEditado): self
    {
        $this->possuiEditado = $possuiEditado;

        return $this;
    }

    public function marcarMiniatura(bool $possuiMiniatura): self
    {
        $this->possuiMiniatura = $possuiMiniatura;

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

    public function projeto(): ProjetoEditorMidias
    {
        return $this->projeto;
    }

    public function tipo(): TipoItemProjetoMidias
    {
        return $this->tipo;
    }

    public function nome(): string
    {
        return $this->nome;
    }

    public function tipoMime(): string
    {
        return $this->tipoMime;
    }

    public function tamanhoBytes(): int
    {
        return (int) $this->tamanhoBytes;
    }

    public function ordem(): int
    {
        return $this->ordem;
    }

    public function situacao(): SituacaoItemProjetoMidias
    {
        return $this->situacao;
    }

    /**
     * @return array<string, mixed>
     */
    public function estado(): array
    {
        return $this->estado;
    }

    public function isPossuiEditado(): bool
    {
        return $this->possuiEditado;
    }

    public function isPossuiMiniatura(): bool
    {
        return $this->possuiMiniatura;
    }

    public function isPronto(): bool
    {
        return $this->situacao->isPronto();
    }

    public function isVideo(): bool
    {
        return $this->tipo->isVideo();
    }

    public function duracaoSegundos(): ?float
    {
        return $this->duracaoSegundos;
    }

    public function modificadoEmMs(): ?int
    {
        return null === $this->modificadoEmMs ? null : (int) $this->modificadoEmMs;
    }

    public function criadoEm(): DateTimeImmutable
    {
        return $this->criadoEm;
    }
}
