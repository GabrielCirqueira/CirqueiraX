<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

final readonly class PerfilCorVideoDTO
{
    public function __construct(
        public string $transferencia = '',
        public string $primarias = '',
        public string $espacoCor = '',
        public string $faixaCor = '',
    ) {
    }

    public static function padraoSdr(): self
    {
        return new self();
    }

    public function isPq(): bool
    {
        return 'smpte2084' === strtolower(trim($this->transferencia));
    }

    public function isHlg(): bool
    {
        return 'arib-std-b67' === strtolower(trim($this->transferencia));
    }

    public function isHdr(): bool
    {
        return $this->isPq() || $this->isHlg();
    }

    public function isGamaAmpla(): bool
    {
        $primarias = strtolower(trim($this->primarias));
        $espaco = strtolower(trim($this->espacoCor));

        return 'bt2020' === $primarias || str_starts_with($espaco, 'bt2020');
    }

    public function isFaixaCompleta(): bool
    {
        $faixa = strtolower(trim($this->faixaCor));

        return 'pc' === $faixa || 'jpeg' === $faixa;
    }

    public function faixaEntradaFfmpeg(): string
    {
        return $this->isFaixaCompleta() ? 'pc' : 'tv';
    }

    public function transferenciaHdrFfmpeg(): string
    {
        return $this->isHlg() ? 'arib-std-b67' : 'smpte2084';
    }
}
