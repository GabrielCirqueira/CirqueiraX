<?php

declare(strict_types=1);

namespace App\Infra\Zip;

/**
 * Gera um .zip direto na saída, sem arquivo temporário e sem compressão (vídeo e foto já vêm comprimidos).
 * Como o tamanho de cada arquivo é conhecido antes, o tamanho final do .zip também é, e o navegador
 * mostra o progresso. O CRC de cada arquivo vai num "data descriptor" depois dos dados, então cada
 * arquivo é lido uma vez só. Passa a usar ZIP64 quando um arquivo ou a posição no .zip chega a 4 GB.
 */
final class EscritorZipEmFluxo
{
    private const int ASSINATURA_LOCAL = 0x04034B50;
    private const int ASSINATURA_DESCRITOR = 0x08074B50;
    private const int ASSINATURA_CENTRAL = 0x02014B50;
    private const int ASSINATURA_FIM = 0x06054B50;
    private const int ASSINATURA_FIM_ZIP64 = 0x06064B50;
    private const int ASSINATURA_LOCALIZADOR_ZIP64 = 0x07064B50;
    private const int ID_EXTRA_ZIP64 = 0x0001;
    private const int LIMITE_32_BITS = 0xFFFFFFFF;
    private const int LIMITE_16_BITS = 0xFFFF;
    private const int VERSAO_PADRAO = 20;
    private const int VERSAO_ZIP64 = 45;
    private const int SISTEMA_UNIX = 3;
    private const int FLAG_DESCRITOR_E_UTF8 = 0x0808;
    private const int METODO_SEM_COMPRESSAO = 0;
    private const int PERMISSAO_ARQUIVO = 0100644;
    private const int TAMANHO_BLOCO_LEITURA = 1048576;
    private const int ANO_MINIMO_DOS = 1980;

    /**
     * @param list<ArquivoParaZip> $arquivos
     */
    public function tamanhoTotal(array $arquivos): int
    {
        $posicao = 0;
        $central = '';
        foreach ($arquivos as $arquivo) {
            $central .= $this->entradaCentral($arquivo, 0, $posicao);
            $posicao += strlen($this->cabecalhoLocal($arquivo)) + $arquivo->tamanhoBytes + strlen($this->descritor($arquivo, 0));
        }

        return $posicao + strlen($central) + strlen($this->fim(count($arquivos), strlen($central), $posicao));
    }

    /**
     * @param list<ArquivoParaZip>   $arquivos
     * @param callable(string): void $escrever
     */
    public function escrever(array $arquivos, callable $escrever): void
    {
        $posicao = 0;
        $central = '';

        foreach ($arquivos as $arquivo) {
            $inicio = $posicao;
            $cabecalho = $this->cabecalhoLocal($arquivo);
            $escrever($cabecalho);
            $posicao += strlen($cabecalho);

            $crc = $this->copiarConteudo($arquivo, $escrever);
            $posicao += $arquivo->tamanhoBytes;

            $descritor = $this->descritor($arquivo, $crc);
            $escrever($descritor);
            $posicao += strlen($descritor);

            $central .= $this->entradaCentral($arquivo, $crc, $inicio);
        }

        $escrever($central);
        $escrever($this->fim(count($arquivos), strlen($central), $posicao));
    }

    /**
     * Copia o arquivo para a saída calculando o CRC32. Se o arquivo encolher no meio, completa com zeros
     * para o .zip não ficar com o tamanho errado.
     *
     * @param callable(string): void $escrever
     */
    private function copiarConteudo(ArquivoParaZip $arquivo, callable $escrever): int
    {
        $contexto = hash_init('crc32b');
        $restante = $arquivo->tamanhoBytes;
        $origem = @fopen($arquivo->caminho, 'rb');

        while ($restante > 0 && false !== $origem && !feof($origem)) {
            $bloco = fread($origem, min(self::TAMANHO_BLOCO_LEITURA, $restante));
            if (false === $bloco || '' === $bloco) {
                break;
            }
            hash_update($contexto, $bloco);
            $escrever($bloco);
            $restante -= strlen($bloco);
        }

        if (false !== $origem) {
            fclose($origem);
        }

        while ($restante > 0) {
            $zeros = str_repeat("\0", min(self::TAMANHO_BLOCO_LEITURA, $restante));
            hash_update($contexto, $zeros);
            $escrever($zeros);
            $restante -= strlen($zeros);
        }

        return (int) hexdec(hash_final($contexto));
    }

    private function precisaZip64(ArquivoParaZip $arquivo): bool
    {
        return $arquivo->tamanhoBytes >= self::LIMITE_32_BITS;
    }

    private function cabecalhoLocal(ArquivoParaZip $arquivo): string
    {
        $zip64 = $this->precisaZip64($arquivo);
        $tamanho32 = $zip64 ? self::LIMITE_32_BITS : $arquivo->tamanhoBytes;
        $extra = $zip64 ? pack('vvPP', self::ID_EXTRA_ZIP64, 16, $arquivo->tamanhoBytes, $arquivo->tamanhoBytes) : '';
        [$hora, $data] = $this->dataHoraDos($arquivo->modificadoEm);

        return pack(
            'VvvvvvVVVvv',
            self::ASSINATURA_LOCAL,
            $zip64 ? self::VERSAO_ZIP64 : self::VERSAO_PADRAO,
            self::FLAG_DESCRITOR_E_UTF8,
            self::METODO_SEM_COMPRESSAO,
            $hora,
            $data,
            0,
            $tamanho32,
            $tamanho32,
            strlen($arquivo->nome),
            strlen($extra),
        ).$arquivo->nome.$extra;
    }

    private function descritor(ArquivoParaZip $arquivo, int $crc): string
    {
        if ($this->precisaZip64($arquivo)) {
            return pack('VVPP', self::ASSINATURA_DESCRITOR, $crc, $arquivo->tamanhoBytes, $arquivo->tamanhoBytes);
        }

        return pack('VVVV', self::ASSINATURA_DESCRITOR, $crc, $arquivo->tamanhoBytes, $arquivo->tamanhoBytes);
    }

    private function entradaCentral(ArquivoParaZip $arquivo, int $crc, int $posicaoLocal): string
    {
        $tamanhoZip64 = $this->precisaZip64($arquivo);
        $posicaoZip64 = $posicaoLocal >= self::LIMITE_32_BITS;
        $camposExtra = ($tamanhoZip64 ? pack('PP', $arquivo->tamanhoBytes, $arquivo->tamanhoBytes) : '')
            .($posicaoZip64 ? pack('P', $posicaoLocal) : '');
        $extra = '' === $camposExtra ? '' : pack('vv', self::ID_EXTRA_ZIP64, strlen($camposExtra)).$camposExtra;
        $versao = '' === $extra ? self::VERSAO_PADRAO : self::VERSAO_ZIP64;
        $tamanho32 = $tamanhoZip64 ? self::LIMITE_32_BITS : $arquivo->tamanhoBytes;
        [$hora, $data] = $this->dataHoraDos($arquivo->modificadoEm);

        return pack(
            'VvvvvvvVVVvvvvvVV',
            self::ASSINATURA_CENTRAL,
            (self::SISTEMA_UNIX << 8) | $versao,
            $versao,
            self::FLAG_DESCRITOR_E_UTF8,
            self::METODO_SEM_COMPRESSAO,
            $hora,
            $data,
            $crc,
            $tamanho32,
            $tamanho32,
            strlen($arquivo->nome),
            strlen($extra),
            0,
            0,
            0,
            self::PERMISSAO_ARQUIVO << 16,
            $posicaoZip64 ? self::LIMITE_32_BITS : $posicaoLocal,
        ).$arquivo->nome.$extra;
    }

    private function fim(int $quantidade, int $tamanhoCentral, int $inicioCentral): string
    {
        $zip64 = $quantidade >= self::LIMITE_16_BITS
            || $tamanhoCentral >= self::LIMITE_32_BITS
            || $inicioCentral >= self::LIMITE_32_BITS;

        $fimPadrao = pack(
            'VvvvvVVv',
            self::ASSINATURA_FIM,
            0,
            0,
            $zip64 ? self::LIMITE_16_BITS : $quantidade,
            $zip64 ? self::LIMITE_16_BITS : $quantidade,
            $zip64 ? self::LIMITE_32_BITS : $tamanhoCentral,
            $zip64 ? self::LIMITE_32_BITS : $inicioCentral,
            0,
        );

        if (!$zip64) {
            return $fimPadrao;
        }

        $inicioFimZip64 = $inicioCentral + $tamanhoCentral;
        $fimZip64 = pack(
            'VPvvVVPPPP',
            self::ASSINATURA_FIM_ZIP64,
            44,
            (self::SISTEMA_UNIX << 8) | self::VERSAO_ZIP64,
            self::VERSAO_ZIP64,
            0,
            0,
            $quantidade,
            $quantidade,
            $tamanhoCentral,
            $inicioCentral,
        );
        $localizador = pack('VVPV', self::ASSINATURA_LOCALIZADOR_ZIP64, 0, $inicioFimZip64, 1);

        return $fimZip64.$localizador.$fimPadrao;
    }

    /**
     * @return array{int, int}
     */
    private function dataHoraDos(int $timestamp): array
    {
        $partes = getdate($timestamp);
        $ano = max(self::ANO_MINIMO_DOS, $partes['year']);

        return [
            ($partes['hours'] << 11) | ($partes['minutes'] << 5) | intdiv($partes['seconds'], 2),
            (($ano - self::ANO_MINIMO_DOS) << 9) | ($partes['mon'] << 5) | $partes['mday'],
        ];
    }
}
