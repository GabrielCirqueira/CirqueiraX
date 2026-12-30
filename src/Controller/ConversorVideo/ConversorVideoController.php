<?php

declare(strict_types=1);

namespace App\Controller\ConversorVideo;

use App\Controller\Common\DefaultController;
use App\DataObject\ConversorVideo\IniciarConversaoVideoDTO;
use App\DataObject\ConversorVideo\IniciarEnvioConversaoVideoDTO;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\TarefaConversaoVideoSerializer;
use App\Service\ConversorVideo\ConsultarTarefasConversaoVideoService;
use App\Service\ConversorVideo\GerenciarEnvioConversaoVideoService;
use App\Service\ConversorVideo\RemoverTarefaConversaoVideoService;
use App\Service\ConversorVideo\SolicitarConversaoVideoService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/conversor-video', name: 'api_conversor_video_')]
#[RequerPermissao(FuncionalidadeSistema::ConversorVideo)]
final class ConversorVideoController extends DefaultController
{
    private const string NOME_DOWNLOAD_PADRAO = 'video_convertido';

    public function __construct(
        private readonly GerenciarEnvioConversaoVideoService $gerenciarEnvioService,
        private readonly SolicitarConversaoVideoService $solicitarConversaoService,
        private readonly ConsultarTarefasConversaoVideoService $consultarTarefasService,
        private readonly RemoverTarefaConversaoVideoService $removerTarefaService,
        private readonly TarefaConversaoVideoSerializer $serializer,
    ) {
    }

    #[Route('/tarefas', name: 'listar', methods: ['GET'])]
    public function listar(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success(array_map($this->serializer->normalizar(...), $this->consultarTarefasService->listar($usuario)));
    }

    #[Route('/tarefas/envio', name: 'iniciar_envio', methods: ['POST'])]
    public function iniciarEnvio(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] IniciarEnvioConversaoVideoDTO $dto): Response
    {
        return $this->created($this->serializer->normalizar($this->gerenciarEnvioService->iniciar($usuario, $dto)));
    }

    #[Route('/tarefas/{id}/partes/{indice}', name: 'receber_parte', requirements: ['indice' => '\d+'], methods: ['PUT'])]
    public function receberParte(#[CurrentUser] Usuario $usuario, Request $request, string $id, int $indice): Response
    {
        $conteudo = $request->getContent(true);
        if (!is_resource($conteudo)) {
            throw ConversorVideoException::parteInvalida();
        }

        $tarefa = $this->gerenciarEnvioService->receberParte($usuario, $id, $indice, $conteudo);

        return $this->success(['recebidas' => count($tarefa->partesRecebidas), 'total' => $tarefa->totalPartes()]);
    }

    #[Route('/tarefas/{id}/concluir-envio', name: 'concluir_envio', methods: ['POST'])]
    public function concluirEnvio(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->serializer->normalizar($this->gerenciarEnvioService->concluir($usuario, $id)));
    }

    #[Route('/tarefas/{id}/converter', name: 'converter', methods: ['POST'])]
    public function converter(#[CurrentUser] Usuario $usuario, string $id, #[MapRequestPayload] IniciarConversaoVideoDTO $dto): Response
    {
        return $this->success($this->serializer->normalizar($this->solicitarConversaoService->executar($usuario, $id, $dto)), Response::HTTP_ACCEPTED);
    }

    #[Route('/tarefas/{id}', name: 'consultar', methods: ['GET'])]
    public function consultar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->serializer->normalizar($this->consultarTarefasService->consultar($usuario, $id)));
    }

    #[Route('/tarefas/{id}', name: 'remover', methods: ['DELETE'])]
    public function remover(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $this->removerTarefaService->executar($usuario, $id);

        return $this->noContent();
    }

    #[Route('/tarefas/{id}/download', name: 'baixar', methods: ['GET'])]
    public function baixar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $saida = $this->consultarTarefasService->saidaParaDownload($usuario, $id);
        $resposta = new BinaryFileResponse($saida['caminho']);
        $resposta->headers->set('Content-Type', $saida['mime']);
        $resposta->setContentDisposition(ResponseHeaderBag::DISPOSITION_ATTACHMENT, $saida['nome'], self::NOME_DOWNLOAD_PADRAO);

        return $resposta;
    }
}
