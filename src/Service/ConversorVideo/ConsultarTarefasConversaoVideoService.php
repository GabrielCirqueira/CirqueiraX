<?php

declare(strict_types=1);

namespace App\Service\ConversorVideo;

use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Entity\Usuario;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ArmazemConversaoVideoInterface;

final readonly class ConsultarTarefasConversaoVideoService
{
    public function __construct(
        private ArmazemConversaoVideoInterface $armazem,
    ) {
    }

    /**
     * @return list<TarefaConversaoVideo>
     */
    public function listar(Usuario $usuario): array
    {
        $this->armazem->limparExpiradas();

        return $this->armazem->listar($usuario);
    }

    public function consultar(Usuario $usuario, string $id): TarefaConversaoVideo
    {
        return $this->armazem->buscar($usuario, $id);
    }

    /**
     * @return array{caminho: string, nome: string, mime: string}
     */
    public function saidaParaDownload(Usuario $usuario, string $id): array
    {
        $tarefa = $this->armazem->buscar($usuario, $id);
        $especificacao = $tarefa->especificacao;
        if (!$tarefa->status->isConcluida() || null === $tarefa->nomeSaida || null === $especificacao) {
            throw ConversorVideoException::saidaIndisponivel();
        }

        $caminho = $this->armazem->caminhoSaida($tarefa, RegrasConversaoVideo::nomeArquivoSaida($tarefa->nome, $especificacao->acao, $especificacao->formato));
        if (0 === $this->armazem->tamanhoDoArquivo($caminho)) {
            throw ConversorVideoException::saidaIndisponivel();
        }

        return ['caminho' => $caminho, 'nome' => $tarefa->nomeSaida, 'mime' => $especificacao->formato->mime()];
    }
}
