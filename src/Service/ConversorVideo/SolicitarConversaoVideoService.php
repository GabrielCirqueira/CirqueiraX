<?php

declare(strict_types=1);

namespace App\Service\ConversorVideo;

use App\DataObject\ConversorVideo\IniciarConversaoVideoDTO;
use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Domain\ConversorVideo\ValidadorConversaoVideo;
use App\Entity\Usuario;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ArmazemConversaoVideoInterface;
use App\Message\ProcessarConversaoVideoMessage;
use Symfony\Component\Messenger\MessageBusInterface;

final readonly class SolicitarConversaoVideoService
{
    public function __construct(
        private ArmazemConversaoVideoInterface $armazem,
        private ValidadorConversaoVideo $validador,
        private MessageBusInterface $messageBus,
    ) {
    }

    public function executar(Usuario $usuario, string $id, IniciarConversaoVideoDTO $especificacao): TarefaConversaoVideo
    {
        $tarefa = $this->armazem->buscar($usuario, $id);
        if (!$tarefa->status->podeIniciarConversao() || null === $tarefa->origem) {
            throw ConversorVideoException::tarefaNaoPodeIniciar();
        }

        $this->validador->validar($especificacao, $tarefa->origem, $tarefa->tamanhoBytes);

        if ($this->armazem->espacoLivreBytes() < $tarefa->tamanhoBytes + RegrasConversaoVideo::FOLGA_DISCO_BYTES) {
            throw ConversorVideoException::semEspacoEmDisco();
        }

        $tarefa->agendar($especificacao);
        $this->armazem->salvar($tarefa);
        $this->messageBus->dispatch(new ProcessarConversaoVideoMessage($tarefa->usuarioId, $tarefa->id));

        return $tarefa;
    }
}
