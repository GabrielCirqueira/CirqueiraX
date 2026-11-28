<?php

declare(strict_types=1);

namespace App\Controller\MediaItem;

use App\Controller\Common\DefaultController;
use App\Entity\Usuario;
use App\Service\MediaItem\BaixarVariosZipService;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/media-itens/zip', name: 'api_media_itens_zip_')]
final class BaixarVariosZipController extends DefaultController
{
    public function __construct(
        private readonly BaixarVariosZipService $zipService,
    ) {
    }

    #[Route('', name: 'preparar', methods: ['POST'], priority: 10)]
    public function preparar(#[CurrentUser] Usuario $usuario, Request $request): Response
    {
        $dados = json_decode($request->getContent(), true);
        $uuids = is_array($dados) && is_array($dados['uuids'] ?? null) ? array_values(array_filter($dados['uuids'], 'is_string')) : [];

        return $this->created($this->zipService->preparar($usuario, $uuids));
    }

    #[Route('/{id}', name: 'baixar', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET'], priority: 10)]
    public function baixar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $arquivos = $this->zipService->arquivosDoPedido($usuario, $id);
        $nome = sprintf('cirqueirax_%s_%d_itens.zip', date('Y-m-d_His'), count($arquivos));

        $resposta = new StreamedResponse(function () use ($arquivos): void {
            set_time_limit(0);
            ignore_user_abort(false);
            while (ob_get_level() > 0) {
                ob_end_flush();
            }

            $this->zipService->escrever($arquivos, static function (string $bytes): void {
                echo $bytes;
                flush();
            });
        });

        $resposta->headers->set('Content-Type', 'application/zip');
        $resposta->headers->set('Content-Length', (string) $this->zipService->tamanhoTotal($arquivos));
        $resposta->headers->set('Content-Disposition', HeaderUtils::makeDisposition(HeaderUtils::DISPOSITION_ATTACHMENT, $nome));
        $resposta->headers->set('X-Accel-Buffering', 'no');
        $resposta->headers->set('Cache-Control', 'no-store');

        return $resposta;
    }
}
