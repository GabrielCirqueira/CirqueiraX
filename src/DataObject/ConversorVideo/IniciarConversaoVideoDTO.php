<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

use App\Enum\AcaoConversaoVideo;
use App\Enum\CodecVideoSaida;
use App\Enum\FormatoSaidaVideo;
use App\Enum\PerfilQualidadeVideo;
use App\Enum\ResolucaoSaidaVideo;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarConversaoVideoDTO
{
    public function __construct(
        public AcaoConversaoVideo $acao,
        public FormatoSaidaVideo $formato,
        public CodecVideoSaida $codec = CodecVideoSaida::H264,
        public PerfilQualidadeVideo $perfil = PerfilQualidadeVideo::Equilibrada,
        public ResolucaoSaidaVideo $resolucao = ResolucaoSaidaVideo::Original,
        #[Assert\Range(min: 1, max: 3072, notInRangeMessage: 'O tamanho alvo deve ficar entre 1 e 3072 MB.')]
        public ?int $tamanhoAlvoMb = null,
        public bool $removerAudio = false,
        #[Assert\PositiveOrZero(message: 'O início do corte não pode ser negativo.')]
        public ?float $inicioSegundos = null,
        #[Assert\Positive(message: 'O fim do corte deve ser maior que zero.')]
        public ?float $fimSegundos = null,
    ) {
    }

    public function temTamanhoAlvo(): bool
    {
        return null !== $this->tamanhoAlvoMb;
    }

    public function temCorte(): bool
    {
        return (null !== $this->inicioSegundos && $this->inicioSegundos > 0.0) || null !== $this->fimSegundos;
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'acao' => $this->acao->value,
            'formato' => $this->formato->value,
            'codec' => $this->codec->value,
            'perfil' => $this->perfil->value,
            'resolucao' => $this->resolucao->value,
            'tamanhoAlvoMb' => $this->tamanhoAlvoMb,
            'removerAudio' => $this->removerAudio,
            'inicioSegundos' => $this->inicioSegundos,
            'fimSegundos' => $this->fimSegundos,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        return new self(
            acao: AcaoConversaoVideo::from((string) $dados['acao']),
            formato: FormatoSaidaVideo::from((string) $dados['formato']),
            codec: CodecVideoSaida::from((string) $dados['codec']),
            perfil: PerfilQualidadeVideo::from((string) $dados['perfil']),
            resolucao: ResolucaoSaidaVideo::from((string) $dados['resolucao']),
            tamanhoAlvoMb: isset($dados['tamanhoAlvoMb']) ? (int) $dados['tamanhoAlvoMb'] : null,
            removerAudio: (bool) ($dados['removerAudio'] ?? false),
            inicioSegundos: isset($dados['inicioSegundos']) ? (float) $dados['inicioSegundos'] : null,
            fimSegundos: isset($dados['fimSegundos']) ? (float) $dados['fimSegundos'] : null,
        );
    }
}
