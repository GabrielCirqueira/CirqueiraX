<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\ItemProjetoEditorMidias;
use App\Entity\ProjetoEditorMidias;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<ItemProjetoEditorMidias>
 */
class ItemProjetoEditorMidiasRepository extends ServiceEntityRepository
{
    private const int TAMANHO_BLOCO_CONSULTA = 200;

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ItemProjetoEditorMidias::class);
    }

    public function salvar(ItemProjetoEditorMidias $item, bool $flush = true): void
    {
        $this->getEntityManager()->persist($item);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function persistirTodos(): void
    {
        $this->getEntityManager()->flush();
    }

    public function remover(ItemProjetoEditorMidias $item): void
    {
        $this->getEntityManager()->remove($item);
        $this->getEntityManager()->flush();
    }

    public function buscarDoProjeto(ProjetoEditorMidias $projeto, string $uuid): ?ItemProjetoEditorMidias
    {
        if (!Uuid::isValid($uuid)) {
            return null;
        }

        return $this->findOneBy(['uuid' => Uuid::fromString($uuid), 'projeto' => $projeto]);
    }

    /**
     * @return list<ItemProjetoEditorMidias>
     */
    public function listarDoProjeto(ProjetoEditorMidias $projeto): array
    {
        /** @var list<ItemProjetoEditorMidias> $itens */
        $itens = $this->createQueryBuilder('i')
            ->where('i.projeto = :projeto')
            ->setParameter('projeto', $projeto->uuid(), 'uuid')
            ->orderBy('i.ordem', 'ASC')
            ->addOrderBy('i.criadoEm', 'ASC')
            ->getQuery()
            ->getResult();

        return $itens;
    }

    /**
     * @param list<string> $uuids
     *
     * @return list<ItemProjetoEditorMidias>
     */
    public function listarPorUuids(ProjetoEditorMidias $projeto, array $uuids): array
    {
        $validos = array_values(array_unique(array_filter($uuids, Uuid::isValid(...))));
        $itens = [];
        foreach (array_chunk($validos, self::TAMANHO_BLOCO_CONSULTA) as $bloco) {
            $consulta = $this->createQueryBuilder('i')
                ->where('i.projeto = :projeto')
                ->setParameter('projeto', $projeto->uuid(), 'uuid');
            $condicoes = $consulta->expr()->orX();
            foreach ($bloco as $indice => $uuid) {
                $condicoes->add("i.uuid = :uuid{$indice}");
                $consulta->setParameter("uuid{$indice}", Uuid::fromString($uuid), 'uuid');
            }
            /** @var list<ItemProjetoEditorMidias> $encontrados */
            $encontrados = $consulta->andWhere($condicoes)->getQuery()->getResult();
            array_push($itens, ...$encontrados);
        }

        return $itens;
    }

    /**
     * @param list<ProjetoEditorMidias> $projetos
     *
     * @return list<ItemProjetoEditorMidias>
     */
    public function listarDosProjetos(array $projetos): array
    {
        if ([] === $projetos) {
            return [];
        }

        $consulta = $this->createQueryBuilder('i');
        $condicoes = $consulta->expr()->orX();
        foreach (array_values($projetos) as $indice => $projeto) {
            $condicoes->add("i.projeto = :projeto{$indice}");
            $consulta->setParameter("projeto{$indice}", $projeto->uuid(), 'uuid');
        }

        /** @var list<ItemProjetoEditorMidias> $itens */
        $itens = $consulta->where($condicoes)->orderBy('i.ordem', 'ASC')->getQuery()->getResult();

        return $itens;
    }

    public function contarDoProjeto(ProjetoEditorMidias $projeto): int
    {
        return (int) $this->createQueryBuilder('i')
            ->select('COUNT(i.uuid)')
            ->where('i.projeto = :projeto')
            ->setParameter('projeto', $projeto->uuid(), 'uuid')
            ->getQuery()
            ->getSingleScalarResult();
    }

    public function proximaOrdem(ProjetoEditorMidias $projeto): int
    {
        $maior = $this->createQueryBuilder('i')
            ->select('MAX(i.ordem)')
            ->where('i.projeto = :projeto')
            ->setParameter('projeto', $projeto->uuid(), 'uuid')
            ->getQuery()
            ->getSingleScalarResult();

        return null === $maior ? 0 : ((int) $maior) + 1;
    }

    public function existeUuid(string $uuid): bool
    {
        if (!Uuid::isValid($uuid)) {
            return false;
        }

        return null !== $this->findOneBy(['uuid' => Uuid::fromString($uuid)]);
    }
}
