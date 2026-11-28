<?php

declare(strict_types=1);

namespace App\Service\MediaItem\Upload;

use App\Domain\MediaItem\DataNoNomeArquivo;
use App\Support\MetadataKeys;
use Symfony\Component\Process\Process;

/**
 * Descobre quando a foto ou o vídeo foi feito, sempre em horário de Brasília. Ordem:
 * data escolhida na tela → EXIF da foto / creation_time do vídeo → data no nome do arquivo
 * → data de modificação do arquivo no computador de quem enviou → momento do envio.
 */
final readonly class DetectorDataCapturaService
{
    public const string FONTE_MANUAL = 'manual';
    public const string FONTE_METADADO = 'metadado';
    public const string FONTE_NOME = 'nome_arquivo';
    public const string FONTE_MODIFICACAO = 'modificacao_arquivo';
    public const string FONTE_ENVIO = 'envio';

    private const string FUSO = 'America/Sao_Paulo';
    private const string CHAVE_FONTE = 'fonte_data';
    private const string HORARIO_PADRAO = '12:00:00';
    private const int TIMEOUT_FFPROBE = 30;
    private const int ANO_MINIMO = 2000;
    private const int BYTES_LEITURA_EXIF = 262144;
    private const int TAG_PONTEIRO_EXIF = 0x8769;
    private const int TAG_DATA_ORIGINAL = 0x9003;
    private const int TAG_FUSO_ORIGINAL = 0x9011;
    private const int TAG_DATA_HORA = 0x0132;

    /**
     * @return array<string, string>
     */
    public function detectar(string $caminhoArquivo, string $nomeOriginal, ?int $modificadoEmMs, ?string $dataEscolhida): array
    {
        $fuso = new \DateTimeZone(self::FUSO);

        $escolhida = $this->interpretarEscolhida($dataEscolhida, $fuso);
        if (null !== $escolhida) {
            return $this->resultado($escolhida, self::FONTE_MANUAL);
        }

        $embutida = $this->dataEmbutida($caminhoArquivo, $fuso);
        if (null !== $embutida) {
            return $this->resultado($embutida, self::FONTE_METADADO);
        }

        $modificacao = null !== $modificadoEmMs && $modificadoEmMs > 0
            ? (new \DateTimeImmutable('@'.intdiv($modificadoEmMs, 1000)))->setTimezone($fuso)
            : null;
        $modificacao = null !== $modificacao && $this->plausivel($modificacao) ? $modificacao : null;

        $doNome = DataNoNomeArquivo::extrair($nomeOriginal);
        if (null !== $doNome) {
            $horario = $doNome['horario']
                ?? (null !== $modificacao && $modificacao->format('Y-m-d') === $doNome['data'] ? $modificacao->format('H:i:s') : self::HORARIO_PADRAO);

            return $this->resultado(new \DateTimeImmutable($doNome['data'].' '.$horario, $fuso), self::FONTE_NOME);
        }

        if (null !== $modificacao) {
            return $this->resultado($modificacao, self::FONTE_MODIFICACAO);
        }

        return $this->resultado(new \DateTimeImmutable('now', $fuso), self::FONTE_ENVIO);
    }

    /**
     * @return array<string, string>
     */
    private function resultado(\DateTimeImmutable $data, string $fonte): array
    {
        return [
            MetadataKeys::DATA => $data->format('Y-m-d'),
            MetadataKeys::HORARIO => $data->format('H:i:s'),
            MetadataKeys::DATA_CRIACAO_ARQUIVO => $data->format(\DateTimeInterface::ATOM),
            self::CHAVE_FONTE => $fonte,
        ];
    }

    private function interpretarEscolhida(?string $valor, \DateTimeZone $fuso): ?\DateTimeImmutable
    {
        if (null === $valor || 1 !== preg_match('/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/', trim($valor))) {
            return null;
        }

        $data = \DateTimeImmutable::createFromFormat('Y-m-d H:i:s', substr(str_replace('T', ' ', trim($valor)).':00', 0, 19), $fuso);

        return false === $data ? null : $data;
    }

    private function dataEmbutida(string $caminho, \DateTimeZone $fuso): ?\DateTimeImmutable
    {
        $mime = @mime_content_type($caminho) ?: '';
        $data = match (true) {
            'image/jpeg' === $mime => $this->dataExifJpeg($caminho, $fuso),
            str_starts_with($mime, 'video/') => $this->dataVideo($caminho, $fuso),
            default => null,
        };

        return null !== $data && $this->plausivel($data) ? $data : null;
    }

    private function plausivel(\DateTimeImmutable $data): bool
    {
        return (int) $data->format('Y') >= self::ANO_MINIMO && $data->getTimestamp() <= time() + 86400;
    }

    /**
     * O creation_time do MP4/MOV vem em UTC. Vídeo do iPhone traz também o horário local com o fuso.
     */
    private function dataVideo(string $caminho, \DateTimeZone $fuso): ?\DateTimeImmutable
    {
        $process = new Process(['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_entries', 'format_tags', $caminho]);
        $process->setTimeout(self::TIMEOUT_FFPROBE);
        $process->run();

        $dados = json_decode($process->getOutput(), true);
        $tags = is_array($dados) && is_array($dados['format']['tags'] ?? null) ? array_change_key_case($dados['format']['tags']) : [];
        $valor = $tags['com.apple.quicktime.creationdate'] ?? $tags['creation_time'] ?? null;
        if (!is_string($valor) || '' === trim($valor)) {
            return null;
        }

        try {
            return (new \DateTimeImmutable($valor, new \DateTimeZone('UTC')))->setTimezone($fuso);
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * Lê o DateTimeOriginal do EXIF sem depender da extensão exif do PHP.
     */
    private function dataExifJpeg(string $caminho, \DateTimeZone $fuso): ?\DateTimeImmutable
    {
        $inicio = @file_get_contents($caminho, false, null, 0, self::BYTES_LEITURA_EXIF);
        $posicaoExif = is_string($inicio) ? strpos($inicio, "Exif\0\0") : false;
        if (false === $posicaoExif) {
            return null;
        }

        $tiff = substr((string) $inicio, $posicaoExif + 6);
        $formato = match (substr($tiff, 0, 2)) {
            'II' => ['v', 'V'],
            'MM' => ['n', 'N'],
            default => null,
        };
        if (null === $formato) {
            return null;
        }

        $ifdPrincipal = $this->lerIfd($tiff, $this->lerInteiro($tiff, 4, $formato[1]), $formato);
        $ifdExif = isset($ifdPrincipal[self::TAG_PONTEIRO_EXIF]) ? $this->lerIfd($tiff, (int) $ifdPrincipal[self::TAG_PONTEIRO_EXIF], $formato) : [];
        $texto = $ifdExif[self::TAG_DATA_ORIGINAL] ?? $ifdPrincipal[self::TAG_DATA_HORA] ?? null;
        if (!is_string($texto)) {
            return null;
        }

        $offset = $ifdExif[self::TAG_FUSO_ORIGINAL] ?? null;
        $fusoFoto = is_string($offset) && 1 === preg_match('/^[+-]\d{2}:\d{2}$/', $offset) ? new \DateTimeZone($offset) : $fuso;
        $data = \DateTimeImmutable::createFromFormat('Y:m:d H:i:s', trim($texto, "\0 "), $fusoFoto);

        return false === $data ? null : $data->setTimezone($fuso);
    }

    /**
     * @param array{string, string} $formato
     *
     * @return array<int, int|string>
     */
    private function lerIfd(string $tiff, int $posicao, array $formato): array
    {
        if ($posicao <= 0 || $posicao + 2 > strlen($tiff)) {
            return [];
        }

        $entradas = [];
        $quantidade = $this->lerInteiro($tiff, $posicao, $formato[0], 2);
        for ($i = 0; $i < $quantidade; ++$i) {
            $base = $posicao + 2 + ($i * 12);
            if ($base + 12 > strlen($tiff)) {
                break;
            }

            $tag = $this->lerInteiro($tiff, $base, $formato[0], 2);
            $tipo = $this->lerInteiro($tiff, $base + 2, $formato[0], 2);
            $contagem = $this->lerInteiro($tiff, $base + 4, $formato[1]);
            $valor = $this->lerInteiro($tiff, $base + 8, $formato[1]);
            $entradas[$tag] = 2 === $tipo
                ? ($contagem <= 4 ? substr($tiff, $base + 8, $contagem) : substr($tiff, $valor, $contagem))
                : $valor;
        }

        return $entradas;
    }

    private function lerInteiro(string $dados, int $posicao, string $formato, int $tamanho = 4): int
    {
        $bytes = substr($dados, $posicao, $tamanho);
        if (strlen($bytes) !== $tamanho) {
            return 0;
        }

        return (int) unpack($formato, $bytes)[1];
    }
}
