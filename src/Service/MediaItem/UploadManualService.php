<?php

declare(strict_types=1);

namespace App\Service\MediaItem;

use App\DataObject\ArquivoUploadManualDTO;
use App\DataObject\ClassificarManualDTO;
use App\DataObject\IngestarMediaDTO;
use App\DataObject\ResultadoUploadDTO;
use App\DataObject\UploadManualDTO;
use App\Entity\MediaItem;
use App\Entity\Usuario;
use App\Enum\OrigemMedia;
use App\Exception\MediaItem\UploadManualException;
use App\Interface\ArmazenamentoInterface;
use App\Repository\MediaItemRepository;
use App\Service\Ingestao\IngestarMediaService;
use App\Service\MediaItem\Upload\ArmazemSessoesUploadService;
use App\Support\MetadataKeys;
use Symfony\Component\HttpFoundation\File\Exception\FileException;

final readonly class UploadManualService
{
    private const string EXTENSAO_FALLBACK = 'bin';
    private const string FORMATO_NOME_ARQUIVO = 'upload_%s_%s.%s';
    private const string FORMATO_DATA_SUFIXO = 'Ymd_His';

    public function __construct(
        private MediaItemRepository $mediaItemRepository,
        private IngestarMediaService $ingestarMediaService,
        private ClassificarMediaItemService $classificarMediaItemService,
        private ArmazenamentoInterface $armazenamentoClient,
        private ExtratorMetadataService $extratorMetadataService,
        private ArmazemSessoesUploadService $armazemSessoes,
    ) {
    }

    /**
     * Envio antigo, num único POST multipart. O envio em partes usa processarArquivo direto.
     */
    public function executar(UploadManualDTO $dto, Usuario $usuario): ResultadoUploadDTO
    {
        $arquivo = $dto->arquivo();
        if (null === $arquivo) {
            throw UploadManualException::arquivoUploadNaoInformado();
        }

        $diretorioDestino = $this->armazemSessoes->pastaAguardandoCategoria();

        $extensao = $arquivo->guessExtension() ?? self::EXTENSAO_FALLBACK;
        $nomeArquivo = sprintf(self::FORMATO_NOME_ARQUIVO, date(self::FORMATO_DATA_SUFIXO), bin2hex(random_bytes(4)), $extensao);

        try {
            $arquivoMovido = $arquivo->move($diretorioDestino, $nomeArquivo);
        } catch (FileException) {
            throw UploadManualException::falhaAoSalvarArquivoDeUpload();
        }

        return $this->processarArquivo(new ArquivoUploadManualDTO(
            caminhoArquivo: $arquivoMovido->getPathname(),
            nomeOriginal: $dto->nomeOriginal(),
            categoriaId: $dto->categoriaId(),
            metadata: $dto->metadata(),
        ), $usuario);
    }

    /**
     * Recebe um arquivo já gravado no disco, calcula os hashes uma vez só, junta com um item igual
     * quando ele já existe e, com categoria, move o arquivo para a pasta dela.
     */
    public function processarArquivo(ArquivoUploadManualDTO $arquivo, Usuario $usuario): ResultadoUploadDTO
    {
        $caminhoArquivo = $arquivo->caminhoArquivo;

        try {
            $hash = $this->armazenamentoClient->calcularHash($caminhoArquivo);
        } catch (\Throwable) {
            $this->armazenamentoClient->remover($caminhoArquivo);
            throw UploadManualException::falhaAoCalcularHashDoArquivo();
        }

        $metadataExtraida = $this->extratorMetadataService->extrair($caminhoArquivo);
        $md5 = $metadataExtraida[MetadataKeys::HASH_MD5] ?? null;
        $hashVisual = $metadataExtraida[MetadataKeys::HASH_VISUAL] ?? null;

        $existente = $this->mediaItemRepository->buscarDuplicado(
            $usuario,
            $hash,
            is_string($md5) ? $md5 : null,
            (int) @filesize($caminhoArquivo),
            null,
            is_string($hashVisual) ? $hashVisual : null
        );

        if (null !== $existente) {
            return new ResultadoUploadDTO(
                mediaItem: $this->aproveitarExistente($existente, $caminhoArquivo, $metadataExtraida, $arquivo->categoriaId),
                duplicado: true,
            );
        }

        // A data de captura detectada no envio vale mais que a data de gravação do arquivo no servidor
        $dataDetectada = array_intersect_key($arquivo->metadata, array_flip([MetadataKeys::DATA, MetadataKeys::HORARIO, MetadataKeys::DATA_CRIACAO_ARQUIVO]));
        /** @var array<string, mixed> $metadata */
        $metadata = array_merge($arquivo->metadata, $metadataExtraida, $dataDetectada, array_filter([
            MetadataKeys::NOME_ORIGINAL => $arquivo->nomeOriginal,
            MetadataKeys::CATEGORIA_ID_DESEJADA => $arquivo->categoriaId,
        ]));

        $mediaItem = $this->ingestarMediaService->executar(new IngestarMediaDTO(
            usuario: $usuario,
            caminhoArquivo: $caminhoArquivo,
            origem: OrigemMedia::MANUAL,
            metadata: $metadata,
            hash: $hash,
        ));

        if (null !== $arquivo->categoriaId) {
            $mediaItem = $this->classificarMediaItemService->classificarManualmente(
                $mediaItem->uuid()?->toString() ?? '',
                new ClassificarManualDTO($arquivo->categoriaId)
            );
        }

        return new ResultadoUploadDTO(
            mediaItem: $mediaItem,
            duplicado: false,
        );
    }

    /**
     * O arquivo enviado é igual a um que já existe (por exemplo, um vídeo baixado antes em Downloads).
     * Se o arquivo antigo sumiu do disco, o novo volta para o mesmo lugar; senão o novo é descartado.
     * A categoria escolhida no envio é aplicada pelo fluxo normal, que também move o arquivo de pasta.
     *
     * @param array<string, mixed> $metadataExtraida
     */
    private function aproveitarExistente(MediaItem $existente, string $caminhoArquivo, array $metadataExtraida, ?string $categoriaId): MediaItem
    {
        $caminhoExistente = $existente->caminhoLocal();
        if (null !== $caminhoExistente && !$this->armazenamentoClient->existe($caminhoExistente)) {
            $this->armazenamentoClient->mover($caminhoArquivo, $caminhoExistente);
        }
        if ($this->armazenamentoClient->existe($caminhoArquivo)) {
            $this->armazenamentoClient->remover($caminhoArquivo);
        }

        $tentativas = ((int) ($existente->metadata()[MetadataKeys::TENTATIVAS_DUPLICADAS] ?? 0)) + 1;
        $existente->adicionarMetadata(MetadataKeys::TENTATIVAS_DUPLICADAS, $tentativas);
        $existente->adicionarMetadata(MetadataKeys::DATA_DETECCAO_DUPLICADO, (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM));
        $existente->mesclarMetadata($metadataExtraida);
        $this->mediaItemRepository->salvar($existente);

        if (null === $categoriaId || $categoriaId === $existente->categoriaId()) {
            return $existente;
        }

        return $this->classificarMediaItemService->classificarManualmente(
            $existente->uuid()?->toString() ?? '',
            new ClassificarManualDTO($categoriaId)
        );
    }
}
