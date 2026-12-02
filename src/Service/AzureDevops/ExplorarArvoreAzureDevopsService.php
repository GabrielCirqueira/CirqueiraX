<?php

declare(strict_types=1);

namespace App\Service\AzureDevops;

use App\DataObject\AzureDevops\ArvoreItensAzureDevopsDTO;
use App\DataObject\AzureDevops\CredenciaisAzureDevopsDTO;
use App\DataObject\AzureDevops\ItemTrabalhoAzureDevopsDTO;
use App\DataObject\AzureDevops\LigacaoHierarquiaAzureDevopsDTO;
use App\Domain\AzureDevops\InterpretadorReferenciaAzureDevops;
use App\Domain\AzureDevops\MapeadorItemTrabalhoAzureDevops;
use App\Entity\ContaAzureDevops;
use App\Entity\Usuario;
use App\Exception\AzureDevops\AzureDevopsException;
use App\Interface\AzureDevopsInterface;
use App\Interface\CriptografiaInterface;
use App\Repository\ContaAzureDevopsRepository;

final readonly class ExplorarArvoreAzureDevopsService
{
    private const int LIMITE_ITENS = 2000;
    private const int NIVEL_RAIZ = 0;

    public function __construct(
        private ContaAzureDevopsRepository $contaRepository,
        private AzureDevopsInterface $azureDevops,
        private CriptografiaInterface $criptografia,
        private InterpretadorReferenciaAzureDevops $interpretador,
        private MapeadorItemTrabalhoAzureDevops $mapeador,
    ) {
    }

    public function executar(Usuario $usuario, string $referencia): ArvoreItensAzureDevopsDTO
    {
        $conta = $this->contaRepository->buscarDoUsuario($usuario) ?? throw AzureDevopsException::naoConectado();
        $alvo = $this->interpretador->interpretarItem($referencia);
        if (null !== $alvo->organizacao && 0 !== strcasecmp($alvo->organizacao, $conta->organizacao())) {
            throw AzureDevopsException::outraOrganizacao($alvo->organizacao, $conta->organizacao());
        }

        $credenciais = new CredenciaisAzureDevopsDTO($conta->organizacao(), $this->criptografia->descriptografar($conta->tokenCriptografado()));
        $paiPorFilho = $this->indexarPais($this->azureDevops->listarDescendentes($credenciais, $alvo->id), $alvo->id);
        $ordem = $this->ordenarEmProfundidade($alvo->id, $paiPorFilho);
        $totalEncontrado = count($ordem);
        $ordem = array_slice($ordem, 0, self::LIMITE_ITENS);

        $itens = $this->montarItens($conta, $credenciais, $ordem, $paiPorFilho);
        if (!isset($itens[$alvo->id])) {
            throw AzureDevopsException::itemNaoEncontrado($alvo->id);
        }

        $conta->registrarBusca();
        $this->contaRepository->salvar($conta);

        return new ArvoreItensAzureDevopsDTO(
            raiz: $alvo->id,
            organizacao: $conta->organizacao(),
            itens: array_values($itens),
            totalEncontrado: $totalEncontrado,
            truncado: $totalEncontrado > self::LIMITE_ITENS,
            buscadoEm: new \DateTimeImmutable(),
        );
    }

    /**
     * @param list<LigacaoHierarquiaAzureDevopsDTO> $ligacoes
     *
     * @return array<int, int>
     */
    private function indexarPais(array $ligacoes, int $raiz): array
    {
        $paiPorFilho = [];
        foreach ($ligacoes as $ligacao) {
            if ($ligacao->filho === $raiz || isset($paiPorFilho[$ligacao->filho])) {
                continue;
            }

            $paiPorFilho[$ligacao->filho] = $ligacao->pai;
        }

        return $paiPorFilho;
    }

    /**
     * @param array<int, int> $paiPorFilho
     *
     * @return list<int>
     */
    private function ordenarEmProfundidade(int $raiz, array $paiPorFilho): array
    {
        $filhosPorPai = [];
        foreach ($paiPorFilho as $filho => $pai) {
            $filhosPorPai[$pai][] = $filho;
        }

        $ordem = [];
        $visitados = [];
        $pilha = [$raiz];
        while ([] !== $pilha) {
            $atual = array_pop($pilha);
            if (isset($visitados[$atual])) {
                continue;
            }

            $visitados[$atual] = true;
            $ordem[] = $atual;
            foreach (array_reverse($filhosPorPai[$atual] ?? []) as $filho) {
                $pilha[] = $filho;
            }
        }

        return $ordem;
    }

    /**
     * @param list<int>       $ordem
     * @param array<int, int> $paiPorFilho
     *
     * @return array<int, ItemTrabalhoAzureDevopsDTO>
     */
    private function montarItens(ContaAzureDevops $conta, CredenciaisAzureDevopsDTO $credenciais, array $ordem, array $paiPorFilho): array
    {
        $camposPorId = array_column($this->azureDevops->buscarCampos($credenciais, $ordem), null, 'System.Id');
        $presentes = array_flip(array_keys($camposPorId));
        $totalFilhos = [];
        foreach ($paiPorFilho as $filho => $pai) {
            if (isset($presentes[$filho])) {
                $totalFilhos[$pai] = ($totalFilhos[$pai] ?? 0) + 1;
            }
        }

        $itens = [];
        $niveis = [];
        foreach ($ordem as $id) {
            if (!isset($camposPorId[$id])) {
                continue;
            }

            $pai = $paiPorFilho[$id] ?? null;
            $niveis[$id] = null === $pai ? self::NIVEL_RAIZ : ($niveis[$pai] ?? self::NIVEL_RAIZ) + 1;
            $itens[$id] = $this->mapeador->mapear($camposPorId[$id], $conta->organizacao())->naArvore($pai, $niveis[$id], $totalFilhos[$id] ?? 0);
        }

        return $itens;
    }
}
