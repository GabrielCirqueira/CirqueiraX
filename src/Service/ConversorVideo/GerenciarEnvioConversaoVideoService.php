<?php

declare(strict_types=1);

namespace App\Service\ConversorVideo;

use App\DataObject\ConversorVideo\IniciarEnvioConversaoVideoDTO;
use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Entity\Usuario;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ArmazemConversaoVideoInterface;
use App\Interface\ConversorVideoInterface;

final readonly class GerenciarEnvioConversaoVideoService
{
    public function __construct(
        private ArmazemConversaoVideoInterface $armazem,
        private ConversorVideoInterface $conversor,
    ) {
    }

    public function iniciar(Usuario $usuario, IniciarEnvioConversaoVideoDTO $dto): TarefaConversaoVideo
    {
        if (!RegrasConversaoVideo::mimeOuNomePermitido($dto->tipoMime, $dto->nome)) {
            throw ConversorVideoException::tipoNaoPermitido();
        }
        if ($dto->tamanhoBytes <= 0) {
            throw ConversorVideoException::arquivoVazio();
        }
        if ($dto->tamanhoBytes > RegrasConversaoVideo::LIMITE_ARQUIVO_BYTES) {
            throw ConversorVideoException::arquivoGrandeDemais();
        }

        $this->armazem->limparExpiradas();
        if ($this->armazem->espacoLivreBytes() < ($dto->tamanhoBytes * 2) + RegrasConversaoVideo::FOLGA_DISCO_BYTES) {
            throw ConversorVideoException::semEspacoEmDisco();
        }

        return $this->armazem->criarEnvio($usuario, $dto->nome, $dto->tamanhoBytes, strtolower($dto->tipoMime), $dto->modificadoEmMs);
    }

    /**
     * @param resource $conteudo
     */
    public function receberParte(Usuario $usuario, string $id, int $indice, $conteudo): TarefaConversaoVideo
    {
        $tarefa = $this->armazem->buscar($usuario, $id);
        if (!$tarefa->status->isRecebendo()) {
            throw ConversorVideoException::tarefaNaoRecebePartes();
        }
        if ($indice < 0 || $indice >= $tarefa->totalPartes()) {
            throw ConversorVideoException::parteInvalida();
        }

        $gravados = $this->armazem->gravarParte($tarefa, $indice, $conteudo);
        if ($gravados !== RegrasConversaoVideo::tamanhoDaParte($indice, $tarefa->tamanhoBytes)) {
            throw ConversorVideoException::parteInvalida();
        }

        $tarefa->registrarParte($indice);
        $this->armazem->salvar($tarefa);

        return $tarefa;
    }

    public function concluir(Usuario $usuario, string $id): TarefaConversaoVideo
    {
        $tarefa = $this->armazem->buscar($usuario, $id);
        if (!$tarefa->status->isRecebendo()) {
            return $tarefa;
        }
        if (!$tarefa->isTodasPartesRecebidas() || $this->armazem->tamanhoGravado($tarefa) !== $tarefa->tamanhoBytes) {
            throw ConversorVideoException::partesFaltando();
        }

        $caminhoOrigem = $this->armazem->caminhoOrigem($tarefa);
        if (!RegrasConversaoVideo::conteudoDeVideo($this->armazem->detectarMimeReal($caminhoOrigem))) {
            $this->armazem->remover($tarefa);
            throw ConversorVideoException::conteudoNaoEhVideo();
        }

        try {
            $origem = $this->conversor->inspecionar($caminhoOrigem);
        } catch (ConversorVideoException $erro) {
            $this->armazem->remover($tarefa);
            throw $erro;
        }

        $tarefa->registrarInspecao($origem);
        $this->armazem->salvar($tarefa);

        return $tarefa;
    }
}
