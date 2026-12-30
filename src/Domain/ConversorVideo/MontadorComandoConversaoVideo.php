<?php

declare(strict_types=1);

namespace App\Domain\ConversorVideo;

use App\DataObject\ConversorVideo\IniciarConversaoVideoDTO;
use App\DataObject\ConversorVideo\MetadataVideoOrigemDTO;
use App\DataObject\ConversorVideo\PassoConversaoVideoDTO;
use App\DataObject\ConversorVideo\PlanoConversaoVideoDTO;
use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Enum\CodecVideoSaida;
use App\Enum\FormatoSaidaVideo;
use App\Enum\PerfilQualidadeVideo;
use App\Exception\ConversorVideo\ConversorVideoException;

final class MontadorComandoConversaoVideo
{
    private const string THREADS = '3';
    private const string POOLS_X265 = 'pools=3';
    private const int ALTURA_GIF_PADRAO = 480;
    private const string PREFIXO_PASSADAS = 'passada';
    private const string FILTRO_HDR_PARA_SDR = 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p';
    private const string ROTULO_CONVERTENDO = 'Convertendo';
    private const string ROTULO_PASSADA_ANALISE = 'Analisando (passada 1 de 2)';
    private const string ROTULO_PASSADA_FINAL = 'Comprimindo (passada 2 de 2)';

    public function montar(TarefaConversaoVideo $tarefa, string $origem, string $saida, string $pastaTrabalho): PlanoConversaoVideoDTO
    {
        $especificacao = $tarefa->especificacao;
        $metadata = $tarefa->origem;
        if (null === $especificacao || null === $metadata) {
            throw ConversorVideoException::tarefaNaoPodeIniciar();
        }

        $duracao = $this->duracaoDoTrecho($especificacao, $metadata);
        $entrada = $this->argumentosEntrada($especificacao, $origem, $duracao);

        return match (true) {
            $especificacao->acao->isExtrairAudio() => $this->planoAudio($especificacao, $entrada, $saida, $duracao),
            $especificacao->acao->isGerarGif() => $this->planoGif($especificacao, $entrada, $saida, $duracao),
            default => $this->planoVideo($especificacao, $metadata, $entrada, $saida, $pastaTrabalho, $duracao),
        };
    }

    public function duracaoDoTrecho(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): float
    {
        $inicio = $especificacao->inicioSegundos ?? 0.0;
        $fim = min($especificacao->fimSegundos ?? $metadata->duracaoSegundos, $metadata->duracaoSegundos);

        return max(0.1, $fim - $inicio);
    }

    /**
     * @return list<string>
     */
    private function argumentosEntrada(IniciarConversaoVideoDTO $especificacao, string $origem, float $duracao): array
    {
        $argumentos = [];
        if (null !== $especificacao->inicioSegundos && $especificacao->inicioSegundos > 0.0) {
            array_push($argumentos, '-ss', $this->segundos($especificacao->inicioSegundos));
        }
        array_push($argumentos, '-i', $origem);
        if (null !== $especificacao->fimSegundos) {
            array_push($argumentos, '-t', $this->segundos($duracao));
        }

        return $argumentos;
    }

    /**
     * @param list<string> $entrada
     */
    private function planoAudio(IniciarConversaoVideoDTO $especificacao, array $entrada, string $saida, float $duracao): PlanoConversaoVideoDTO
    {
        $codec = match ($especificacao->formato) {
            FormatoSaidaVideo::Mp3 => ['-c:a', 'libmp3lame', '-b:a', $this->kbpsMp3($especificacao->perfil).'k'],
            FormatoSaidaVideo::M4a => ['-c:a', 'aac', '-b:a', $especificacao->perfil->bitrateAudioKbps().'k'],
            FormatoSaidaVideo::Opus => ['-c:a', 'libopus', '-b:a', min(192, $especificacao->perfil->bitrateAudioKbps()).'k'],
            FormatoSaidaVideo::Wav => ['-c:a', 'pcm_s16le'],
            default => ['-c:a', 'flac'],
        };

        $argumentos = [...$entrada, '-vn', '-map', '0:a:0', ...$codec, '-map_metadata', '0', $saida];

        return new PlanoConversaoVideoDTO([new PassoConversaoVideoDTO($argumentos, $duracao, self::ROTULO_CONVERTENDO)]);
    }

    /**
     * @param list<string> $entrada
     */
    private function planoGif(IniciarConversaoVideoDTO $especificacao, array $entrada, string $saida, float $duracao): PlanoConversaoVideoDTO
    {
        $altura = $especificacao->resolucao->alturaMaxima() ?? self::ALTURA_GIF_PADRAO;
        $quadros = match ($especificacao->perfil) {
            PerfilQualidadeVideo::SemPerdas, PerfilQualidadeVideo::Alta => 15,
            PerfilQualidadeVideo::Equilibrada => 12,
            PerfilQualidadeVideo::Maxima => 8,
        };
        $filtro = sprintf(
            "fps=%d,scale=-2:'min(%d,ih)':flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
            $quadros,
            $altura,
        );
        $argumentos = [...$entrada, '-an', '-vf', $filtro, '-loop', '0', $saida];

        return new PlanoConversaoVideoDTO([new PassoConversaoVideoDTO($argumentos, $duracao, self::ROTULO_CONVERTENDO)]);
    }

    /**
     * @param list<string> $entrada
     */
    private function planoVideo(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata, array $entrada, string $saida, string $pastaTrabalho, float $duracao): PlanoConversaoVideoDTO
    {
        if ($especificacao->codec->isCopiar()) {
            return $this->planoRemux($especificacao, $metadata, $entrada, $saida, $duracao);
        }
        if ($especificacao->temTamanhoAlvo()) {
            return $this->planoTamanhoAlvo($especificacao, $metadata, $entrada, $saida, $pastaTrabalho, $duracao);
        }

        $argumentos = [
            ...$entrada,
            '-map', '0:v:0',
            ...$this->argumentosFiltroVideo($especificacao, $metadata),
            ...$this->argumentosVideoQualidade($especificacao, $metadata),
            ...$this->argumentosAudio($especificacao, $metadata, null),
            '-map_metadata', '0',
            ...$this->argumentosContainer($especificacao->formato),
            $saida,
        ];

        return new PlanoConversaoVideoDTO([new PassoConversaoVideoDTO($argumentos, $duracao, self::ROTULO_CONVERTENDO)]);
    }

    /**
     * @param list<string> $entrada
     */
    private function planoRemux(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata, array $entrada, string $saida, float $duracao): PlanoConversaoVideoDTO
    {
        $semAudio = $especificacao->removerAudio || !$metadata->temAudio();
        if (!RegrasConversaoVideo::remuxPossivel($especificacao->formato, $metadata->codecVideo, $metadata->codecAudio, $semAudio)) {
            $recodificar = new IniciarConversaoVideoDTO(
                acao: $especificacao->acao,
                formato: $especificacao->formato,
                codec: ($especificacao->formato->isWebm() ? $especificacao->codec : CodecVideoSaida::H264),
                perfil: PerfilQualidadeVideo::Alta,
                resolucao: $especificacao->resolucao,
                removerAudio: $especificacao->removerAudio,
                inicioSegundos: $especificacao->inicioSegundos,
                fimSegundos: $especificacao->fimSegundos,
            );
            $argumentos = [
                ...$entrada,
                '-map', '0:v:0',
                ...$this->argumentosVideoQualidade($recodificar, $metadata),
                ...$this->argumentosAudio($recodificar, $metadata, null),
                '-map_metadata', '0',
                ...$this->argumentosContainer($especificacao->formato),
                $saida,
            ];
            $observacao = sprintf(
                'Os codecs deste vídeo não cabem em %s sem recodificar, então ele foi recodificado em alta qualidade.',
                strtoupper($especificacao->formato->extensao()),
            );

            return new PlanoConversaoVideoDTO([new PassoConversaoVideoDTO($argumentos, $duracao, self::ROTULO_CONVERTENDO)], [], $observacao);
        }

        $marcaHevc = $especificacao->formato->isMp4OuMov() && 'hevc' === $metadata->codecVideo ? ['-tag:v', 'hvc1'] : [];
        $audio = $semAudio ? ['-an'] : ['-map', '0:a:0?', '-c:a', 'copy'];
        $argumentos = [
            ...$entrada,
            '-map', '0:v:0',
            ...$audio,
            '-c:v', 'copy',
            ...$marcaHevc,
            '-map_metadata', '0',
            ...$this->argumentosContainer($especificacao->formato),
            $saida,
        ];

        return new PlanoConversaoVideoDTO([new PassoConversaoVideoDTO($argumentos, $duracao, self::ROTULO_CONVERTENDO)]);
    }

    /**
     * @param list<string> $entrada
     */
    private function planoTamanhoAlvo(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata, array $entrada, string $saida, string $pastaTrabalho, float $duracao): PlanoConversaoVideoDTO
    {
        $totalKbps = RegrasConversaoVideo::bitrateTotalAlvoKbps((int) $especificacao->tamanhoAlvoMb, $duracao);
        $audioKbps = RegrasConversaoVideo::bitrateAudioAlvoKbps($totalKbps, $metadata->temAudio() && !$especificacao->removerAudio);
        $videoKbps = max(RegrasConversaoVideo::BITRATE_VIDEO_MINIMO_KBPS, (int) floor($totalKbps - $audioKbps));
        $prefixo = rtrim($pastaTrabalho, '/').'/'.self::PREFIXO_PASSADAS;

        $filtro = $this->argumentosFiltroVideo($especificacao, $metadata);
        $primeira = [
            ...$entrada,
            '-map', '0:v:0',
            ...$filtro,
            ...$this->argumentosVideoBitrate($especificacao, $metadata, $videoKbps, 1, $prefixo),
            '-an',
            '-f', 'null',
            '/dev/null',
        ];
        $segunda = [
            ...$entrada,
            '-map', '0:v:0',
            ...$filtro,
            ...$this->argumentosVideoBitrate($especificacao, $metadata, $videoKbps, 2, $prefixo),
            ...$this->argumentosAudio($especificacao, $metadata, $audioKbps),
            '-map_metadata', '0',
            ...$this->argumentosContainer($especificacao->formato),
            $saida,
        ];

        return new PlanoConversaoVideoDTO(
            [
                new PassoConversaoVideoDTO($primeira, $duracao, self::ROTULO_PASSADA_ANALISE),
                new PassoConversaoVideoDTO($segunda, $duracao, self::ROTULO_PASSADA_FINAL),
            ],
            [$prefixo],
        );
    }

    /**
     * @return list<string>
     */
    private function argumentosFiltroVideo(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): array
    {
        $filtros = [];
        if ($this->precisaTonemap($especificacao, $metadata)) {
            $filtros[] = sprintf('setparams=color_primaries=bt2020:color_trc=%s:colorspace=bt2020nc', $metadata->transferenciaCor);
            $filtros[] = self::FILTRO_HDR_PARA_SDR;
        }

        $alturaMaxima = $especificacao->resolucao->alturaMaxima();
        if (null !== $alturaMaxima && $metadata->altura > $alturaMaxima) {
            $filtros[] = sprintf('scale=-2:%d', $alturaMaxima);
        }

        return [] === $filtros ? [] : ['-vf', implode(',', $filtros)];
    }

    private function precisaTonemap(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): bool
    {
        return $metadata->isHdr() && !$especificacao->formato->isWebm() && $especificacao->codec->isH264();
    }

    private function mantemHdr(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): bool
    {
        return $metadata->isHdr() && $especificacao->codec->isH265() && !$especificacao->formato->isWebm();
    }

    /**
     * @return list<string>
     */
    private function argumentosVideoQualidade(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): array
    {
        $perfil = $especificacao->perfil;
        if ($especificacao->formato->isWebm()) {
            return [
                '-c:v', 'libvpx-vp9',
                '-crf', (string) $perfil->crfVp9(),
                '-b:v', '0',
                '-row-mt', '1',
                '-deadline', 'good',
                '-cpu-used', '2',
                '-pix_fmt', 'yuv420p',
                '-threads', self::THREADS,
            ];
        }
        if ($especificacao->codec->isH265()) {
            return [
                '-c:v', 'libx265',
                '-preset', $perfil->presetX26x(),
                '-crf', (string) $perfil->crfH265(),
                ...$this->argumentosPixelFormat($especificacao, $metadata),
                '-tag:v', 'hvc1',
                '-x265-params', 'log-level=error:'.self::POOLS_X265,
            ];
        }

        return [
            '-c:v', 'libx264',
            '-preset', $perfil->presetX26x(),
            '-crf', (string) $perfil->crfH264(),
            ...$this->argumentosPixelFormat($especificacao, $metadata),
            '-threads', self::THREADS,
        ];
    }

    /**
     * @return list<string>
     */
    private function argumentosVideoBitrate(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata, int $videoKbps, int $passada, string $prefixo): array
    {
        $taxa = [
            '-b:v', $videoKbps.'k',
            '-maxrate', (int) round($videoKbps * 1.5).'k',
            '-bufsize', ($videoKbps * 2).'k',
        ];

        if ($especificacao->codec->isH265()) {
            return [
                '-c:v', 'libx265',
                '-preset', 'medium',
                ...$taxa,
                ...$this->argumentosPixelFormat($especificacao, $metadata),
                '-tag:v', 'hvc1',
                '-x265-params', sprintf('pass=%d:stats=%s.log:log-level=error:%s', $passada, $prefixo, self::POOLS_X265),
            ];
        }

        return [
            '-c:v', 'libx264',
            '-preset', 'medium',
            ...$taxa,
            ...$this->argumentosPixelFormat($especificacao, $metadata),
            '-pass', (string) $passada,
            '-passlogfile', $prefixo,
            '-threads', self::THREADS,
        ];
    }

    /**
     * @return list<string>
     */
    private function argumentosPixelFormat(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata): array
    {
        if ($this->mantemHdr($especificacao, $metadata)) {
            return [
                '-pix_fmt', 'yuv420p10le',
                '-color_primaries', 'bt2020',
                '-color_trc', $metadata->transferenciaCor,
                '-colorspace', 'bt2020nc',
            ];
        }
        if ($this->precisaTonemap($especificacao, $metadata)) {
            return [
                '-pix_fmt', 'yuv420p',
                '-color_range', 'tv',
                '-colorspace', 'bt709',
                '-color_primaries', 'bt709',
                '-color_trc', 'bt709',
            ];
        }

        return ['-pix_fmt', 'yuv420p'];
    }

    /**
     * @return list<string>
     */
    private function argumentosAudio(IniciarConversaoVideoDTO $especificacao, MetadataVideoOrigemDTO $metadata, ?int $bitrateAlvoKbps): array
    {
        if ($especificacao->removerAudio || !$metadata->temAudio()) {
            return ['-an'];
        }
        if ($especificacao->formato->isWebm()) {
            return ['-map', '0:a:0?', '-c:a', 'libopus', '-b:a', ($bitrateAlvoKbps ?? $especificacao->perfil->bitrateAudioKbps()).'k'];
        }
        if (null === $bitrateAlvoKbps && $especificacao->perfil->isSemPerdas() && RegrasConversaoVideo::audioCopiavel($especificacao->formato, $metadata->codecAudio)) {
            return ['-map', '0:a:0?', '-c:a', 'copy'];
        }

        return ['-map', '0:a:0?', '-c:a', 'aac', '-b:a', ($bitrateAlvoKbps ?? $especificacao->perfil->bitrateAudioKbps()).'k'];
    }

    /**
     * @return list<string>
     */
    private function argumentosContainer(FormatoSaidaVideo $formato): array
    {
        return $formato->isMp4OuMov() ? ['-movflags', '+faststart'] : [];
    }

    private function kbpsMp3(PerfilQualidadeVideo $perfil): int
    {
        return match ($perfil) {
            PerfilQualidadeVideo::SemPerdas => 320,
            PerfilQualidadeVideo::Alta => 256,
            PerfilQualidadeVideo::Equilibrada => 192,
            PerfilQualidadeVideo::Maxima => 128,
        };
    }

    private function segundos(float $valor): string
    {
        return sprintf('%.3F', $valor);
    }
}
