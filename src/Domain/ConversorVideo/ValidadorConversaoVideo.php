<?php

declare(strict_types=1);

namespace App\Domain\ConversorVideo;

use App\DataObject\ConversorVideo\IniciarConversaoVideoDTO;
use App\DataObject\ConversorVideo\MetadataVideoOrigemDTO;
use App\Exception\ConversorVideo\ConversorVideoException;

final class ValidadorConversaoVideo
{
    public function validar(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $origem, int $tamanhoOrigemBytes): void
    {
        if (!$especificacao->formato->atendeAcao($especificacao->acao)) {
            throw ConversorVideoException::formatoIncompativelComAcao();
        }

        $duracaoTrecho = $this->validarCorte($especificacao, $origem);

        if ($especificacao->acao->isExtrairAudio() && !$origem->temAudio()) {
            throw ConversorVideoException::videoSemAudio();
        }
        if ($especificacao->acao->isGerarGif() && $duracaoTrecho > RegrasConversaoVideo::LIMITE_GIF_SEGUNDOS) {
            throw ConversorVideoException::gifLongoDemais(RegrasConversaoVideo::LIMITE_GIF_SEGUNDOS);
        }
        if ($especificacao->acao->isComprimir() && $especificacao->codec->isCopiar()) {
            throw ConversorVideoException::compressaoExigeRecodificar();
        }
        if ($especificacao->acao->isConverter() && $especificacao->codec->isCopiar() && !$especificacao->resolucao->isOriginal()) {
            throw ConversorVideoException::compressaoExigeRecodificar();
        }

        $this->validarTamanhoAlvo($especificacao, $origem, $duracaoTrecho, $tamanhoOrigemBytes);
    }

    private function validarCorte(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $origem): float
    {
        $inicio = $especificacao->inicioSegundos ?? 0.0;
        $fim = $especificacao->fimSegundos ?? $origem->duracaoSegundos;
        $limite = $origem->duracaoSegundos + RegrasConversaoVideo::TOLERANCIA_DURACAO_SEGUNDOS;

        if ($fim > $limite || $inicio >= $fim || ($fim - $inicio) < RegrasConversaoVideo::DURACAO_MINIMA_CORTE_SEGUNDOS) {
            throw ConversorVideoException::corteInvalido();
        }

        return min($fim, $origem->duracaoSegundos) - $inicio;
    }

    private function validarTamanhoAlvo(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $origem, float $duracaoTrecho, int $tamanhoOrigemBytes): void
    {
        if (!$especificacao->temTamanhoAlvo()) {
            return;
        }
        if (!$especificacao->acao->isComprimir()) {
            throw ConversorVideoException::tamanhoAlvoSomenteComprimir();
        }
        if ($especificacao->formato->isWebm()) {
            throw ConversorVideoException::tamanhoAlvoIncompativelComFormato();
        }

        $alvoMb = (int) $especificacao->tamanhoAlvoMb;
        if (!$especificacao->temCorte() && $alvoMb * 1024 * 1024 >= $tamanhoOrigemBytes) {
            throw ConversorVideoException::tamanhoAlvoMaiorQueOriginal();
        }

        $totalKbps = RegrasConversaoVideo::bitrateTotalAlvoKbps($alvoMb, $duracaoTrecho);
        $audioKbps = RegrasConversaoVideo::bitrateAudioAlvoKbps($totalKbps, $origem->temAudio() && !$especificacao->removerAudio);
        if ($totalKbps - $audioKbps < RegrasConversaoVideo::BITRATE_VIDEO_MINIMO_KBPS) {
            $minimoKbps = RegrasConversaoVideo::BITRATE_VIDEO_MINIMO_KBPS + $audioKbps;
            $minimoMb = (int) ceil(($minimoKbps * 1000 * $duracaoTrecho) / (8 * 1024 * 1024 * RegrasConversaoVideo::APROVEITAMENTO_TAMANHO_ALVO));

            throw ConversorVideoException::tamanhoAlvoPequenoDemais(max(1, $minimoMb));
        }
    }
}
