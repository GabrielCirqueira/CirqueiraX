<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\ContaAzureDevops;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<ContaAzureDevops>
 */
final class ContaAzureDevopsRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ContaAzureDevops::class);
    }

    public function salvar(ContaAzureDevops $conta, bool $flush = true): void
    {
        $this->getEntityManager()->persist($conta);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remover(ContaAzureDevops $conta, bool $flush = true): void
    {
        $this->getEntityManager()->remove($conta);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function buscarDoUsuario(Usuario $usuario): ?ContaAzureDevops
    {
        /** @var ContaAzureDevops|null $resultado */
        $resultado = $this->createQueryBuilder('c')
            ->andWhere('c.usuario = :usuario')
            ->setParameter('usuario', $usuario)
            ->getQuery()
            ->getOneOrNullResult();

        return $resultado;
    }
}
