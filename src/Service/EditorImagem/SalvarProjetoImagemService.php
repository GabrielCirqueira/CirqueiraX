<?php

declare(strict_types=1);

namespace App\Service\EditorImagem;

use App\DataObject\EditorImagem\SalvarProjetoImagemDTO;
use App\Entity\ProjetoEditorImagem;
use App\Entity\Usuario;
use App\Exception\EditorImagem\ProjetoEditorImagemException;
use App\Interface\ArmazenamentoProjetoImagemInterface;
use App\Repository\ProjetoEditorImagemRepository;
use App\Support\TextoUtil;
use JsonException;

final readonly class SalvarProjetoImagemService
{
    private const int LIMITE_DIMENSAO_MINIMA = 1;
    private const int LIMITE_DIMENSAO_MAXIMA = 16000;
    private const int LIMITE_CAMADAS_IMAGEM = 60;
    private const string CHAVE_LARGURA = 'largura';
    private const string CHAVE_ALTURA = 'altura';
    private const string CHAVE_ANOTACOES = 'anotacoes';
    private const string CHAVE_TELA = 'tela';
    private const string CHAVE_TIPO = 'tipo';
    private const string CHAVE_IMAGEM_ID = 'imagemId';
    private const string TIPO_RECORTE = 'recorte';
    private const string TIPO_IMAGEM = 'imagem';

    public function __construct(
        private ProjetoEditorImagemRepository $projetoRepository,
        private ArmazenamentoProjetoImagemInterface $armazenamento,
    ) {}

    public function criar(SalvarProjetoImagemDTO $dto, Usuario $usuario): ProjetoEditorImagem
    {
        $titulo = $this->validarTitulo($dto->titulo());
        $estadoCena = $this->decodificarEstadoCena($dto->estadoCenaJson());
        [$largura, $altura] = $this->extrairDimensoes($estadoCena);
        $idsCamadasReferenciadas = $this->extrairIdsCamadasImagem($estadoCena);
        $totalCamadas = $this->contarCamadasVisiveis($estadoCena);

        $projeto = new ProjetoEditorImagem(
            usuario: $usuario,
            titulo: $titulo,
            largura: $largura,
            altura: $altura,
            totalCamadas: $totalCamadas,
            estadoCena: $estadoCena,
            mediaItemOrigemUuid: $dto->mediaItemOrigemUuid(),
        );

        $this->persistirArquivos($projeto, $dto, $usuario, $estadoCena, $idsCamadasReferenciadas, []);
        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    public function atualizar(string $uuid, SalvarProjetoImagemDTO $dto, Usuario $usuario): ProjetoEditorImagem
    {
        $projeto = $this->projetoRepository->buscarDoUsuario($uuid, $usuario);
        if (null === $projeto) {
            throw ProjetoEditorImagemException::naoEncontrado();
        }

        $titulo = $this->validarTitulo($dto->titulo());
        $estadoCena = $this->decodificarEstadoCena($dto->estadoCenaJson());
        [$largura, $altura] = $this->extrairDimensoes($estadoCena);
        $idsCamadasReferenciadas = $this->extrairIdsCamadasImagem($estadoCena);
        $totalCamadas = $this->contarCamadasVisiveis($estadoCena);

        $arquivosCamadasAnteriores = $projeto->arquivosCamadas();
        $arquivosCamadasFinais = $this->persistirArquivos(
            $projeto,
            $dto,
            $usuario,
            $estadoCena,
            $idsCamadasReferenciadas,
            $arquivosCamadasAnteriores,
        );

        $projeto->atualizarConteudo(
            titulo: $titulo,
            largura: $largura,
            altura: $altura,
            totalCamadas: $totalCamadas,
            estadoCena: $estadoCena,
            mediaItemOrigemUuid: $dto->mediaItemOrigemUuid(),
            arquivosCamadas: $arquivosCamadasFinais,
        );

        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    /**
     * @param array<string, mixed>  $estadoCena
     * @param list<string>          $idsCamadasReferenciadas
     * @param array<string, string> $arquivosCamadasAnteriores
     *
     * @return array<string, string>
     */
    private function persistirArquivos(
        ProjetoEditorImagem $projeto,
        SalvarProjetoImagemDTO $dto,
        Usuario $usuario,
        array $estadoCena,
        array $idsCamadasReferenciadas,
        array $arquivosCamadasAnteriores,
    ): array {
        $usuarioId = (int) $usuario->getId();
        $projetoUuid = $projeto->uuidTexto();

        if (null !== $dto->miniatura()) {
            $arquivoMiniatura = $this->armazenamento->salvarMiniatura($usuarioId, $projetoUuid, $dto->miniatura());
            $projeto->definirArquivoMiniatura($arquivoMiniatura);
        }

        $this->sincronizarImagemBase($projeto, $dto, $usuarioId, $projetoUuid, $estadoCena);

        $arquivosCamadas = $this->sincronizarCamadas(
            $usuarioId,
            $projetoUuid,
            $dto,
            $idsCamadasReferenciadas,
            $arquivosCamadasAnteriores,
        );

        $projeto->atualizarConteudo(
            titulo: $projeto->titulo(),
            largura: $projeto->largura(),
            altura: $projeto->altura(),
            totalCamadas: $projeto->totalCamadas(),
            estadoCena: $estadoCena,
            mediaItemOrigemUuid: $projeto->mediaItemOrigemUuid(),
            arquivosCamadas: $arquivosCamadas,
        );

        return $arquivosCamadas;
    }

    /**
     * @param array<string, mixed> $estadoCena
     */
    private function sincronizarImagemBase(
        ProjetoEditorImagem $projeto,
        SalvarProjetoImagemDTO $dto,
        int $usuarioId,
        string $projetoUuid,
        array $estadoCena,
    ): void {
        if (null !== $dto->imagemBase()) {
            $arquivoBase = $this->armazenamento->salvarImagemBase($usuarioId, $projetoUuid, $dto->imagemBase());
            $projeto->definirArquivoImagemBase($arquivoBase);

            return;
        }

        if ($dto->manterImagemBase() && null === ($estadoCena[self::CHAVE_TELA] ?? null)) {
            return;
        }

        if (null !== ($estadoCena[self::CHAVE_TELA] ?? null)) {
            $this->armazenamento->removerImagemBase($usuarioId, $projetoUuid, $projeto->arquivoImagemBase());
            $projeto->definirArquivoImagemBase(null);
        }
    }

    /**
     * @param list<string>          $idsCamadasReferenciadas
     * @param array<string, string> $arquivosCamadasAnteriores
     *
     * @return array<string, string>
     */
    private function sincronizarCamadas(
        int $usuarioId,
        string $projetoUuid,
        SalvarProjetoImagemDTO $dto,
        array $idsCamadasReferenciadas,
        array $arquivosCamadasAnteriores,
    ): array {
        $arquivosFinais = [];

        foreach ($idsCamadasReferenciadas as $imagemId) {
            if (isset($arquivosCamadasAnteriores[$imagemId])) {
                $arquivosFinais[$imagemId] = $arquivosCamadasAnteriores[$imagemId];
            }
        }

        foreach ($dto->camadas() as $imagemId => $arquivo) {
            if (!in_array($imagemId, $idsCamadasReferenciadas, true)) {
                continue;
            }
            $arquivosFinais[$imagemId] = $this->armazenamento->salvarImagemCamada(
                $usuarioId,
                $projetoUuid,
                $imagemId,
                $arquivo,
            );
        }

        $this->armazenamento->removerCamadasObsoletas($usuarioId, $projetoUuid, array_values($arquivosFinais));

        return $arquivosFinais;
    }

    private function validarTitulo(string $titulo): string
    {
        if (TextoUtil::estaEmBranco($titulo)) {
            throw ProjetoEditorImagemException::tituloObrigatorio();
        }

        return trim($titulo);
    }

    /**
     * @return array<string, mixed>
     */
    private function decodificarEstadoCena(string $estadoCenaJson): array
    {
        if (TextoUtil::estaEmBranco($estadoCenaJson)) {
            throw ProjetoEditorImagemException::estadoCenaInvalido();
        }

        try {
            $decodificado = json_decode($estadoCenaJson, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw ProjetoEditorImagemException::estadoCenaInvalido();
        }

        if (!is_array($decodificado) || !isset($decodificado[self::CHAVE_ANOTACOES]) || !is_array($decodificado[self::CHAVE_ANOTACOES])) {
            throw ProjetoEditorImagemException::estadoCenaInvalido();
        }

        return $decodificado;
    }

    /**
     * @param array<string, mixed> $estadoCena
     *
     * @return array{0: int, 1: int}
     */
    private function extrairDimensoes(array $estadoCena): array
    {
        $largura = isset($estadoCena[self::CHAVE_LARGURA]) ? (int) $estadoCena[self::CHAVE_LARGURA] : 0;
        $altura = isset($estadoCena[self::CHAVE_ALTURA]) ? (int) $estadoCena[self::CHAVE_ALTURA] : 0;

        if (
            $largura < self::LIMITE_DIMENSAO_MINIMA
            || $altura < self::LIMITE_DIMENSAO_MINIMA
            || $largura > self::LIMITE_DIMENSAO_MAXIMA
            || $altura > self::LIMITE_DIMENSAO_MAXIMA
        ) {
            throw ProjetoEditorImagemException::dimensoesInvalidas();
        }

        return [$largura, $altura];
    }

    /**
     * @param array<string, mixed> $estadoCena
     *
     * @return list<string>
     */
    private function extrairIdsCamadasImagem(array $estadoCena): array
    {
        $ids = [];
        $anotacoes = $estadoCena[self::CHAVE_ANOTACOES];
        if (!is_array($anotacoes)) {
            return [];
        }

        foreach ($anotacoes as $anotacao) {
            if (!is_array($anotacao)) {
                continue;
            }
            if (($anotacao[self::CHAVE_TIPO] ?? null) !== self::TIPO_IMAGEM) {
                continue;
            }
            $imagemId = $anotacao[self::CHAVE_IMAGEM_ID] ?? null;
            if (is_string($imagemId) && '' !== $imagemId && !in_array($imagemId, $ids, true)) {
                $ids[] = $imagemId;
            }
        }

        if (count($ids) > self::LIMITE_CAMADAS_IMAGEM) {
            throw ProjetoEditorImagemException::limiteCamadasExcedido(self::LIMITE_CAMADAS_IMAGEM);
        }

        return $ids;
    }

    /**
     * @param array<string, mixed> $estadoCena
     */
    private function contarCamadasVisiveis(array $estadoCena): int
    {
        $anotacoes = $estadoCena[self::CHAVE_ANOTACOES];
        if (!is_array($anotacoes)) {
            return 0;
        }

        $total = 0;
        foreach ($anotacoes as $anotacao) {
            if (is_array($anotacao) && ($anotacao[self::CHAVE_TIPO] ?? null) !== self::TIPO_RECORTE) {
                ++$total;
            }
        }

        return $total;
    }
}
