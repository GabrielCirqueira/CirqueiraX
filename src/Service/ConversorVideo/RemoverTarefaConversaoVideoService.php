<?php

declare(strict_types=1);

namespace App\Service\ConversorVideo;

use App\Entity\Usuario;
use App\Interface\ArmazemConversaoVideoInterface;

final readonly class RemoverTarefaConversaoVideoService
{
    public function __construct(
        private ArmazemConversaoVideoInterface $armazem,
    ) {
    }

    public function executar(Usuario $usuario, string $id): void
    {
        $tarefa = $this->armazem->buscar($usuario, $id);
        if ($tarefa->status->isProcessando()) {
            $this->armazem->solicitarCancelamento($tarefa);

            return;
        }

        $this->armazem->remover($tarefa);
    }
}
