<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\ProjetoEditorMidias;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<ProjetoEditorMidias>
 */
class ProjetoEditorMidiasRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ProjetoEditorMidias::class);
    }

    public function salvar(ProjetoEditorMidias $projeto, bool $flush = true): void
    {
        $this->getEntityManager()->persist($projeto);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remover(ProjetoEditorMidias $projeto): void
    {
        $this->getEntityManager()->remove($projeto);
        $this->getEntityManager()->flush();
    }

    public function buscarDoUsuario(string $uuid, Usuario $usuario): ?ProjetoEditorMidias
    {
        if (!Uuid::isValid($uuid)) {
            return null;
        }

        return $this->findOneBy(['uuid' => Uuid::fromString($uuid), 'usuario' => $usuario]);
    }

    /**
     * @return list<ProjetoEditorMidias>
     */
    public function listarDoUsuario(Usuario $usuario, int $pagina, int $limite): array
    {
        /** @var list<ProjetoEditorMidias> $projetos */
        $projetos = $this->createQueryBuilder('p')
            ->where('p.usuario = :usuario')
            ->setParameter('usuario', $usuario)
            ->orderBy('p.atualizadoEm', 'DESC')
            ->setFirstResult(($pagina - 1) * $limite)
            ->setMaxResults($limite)
            ->getQuery()
            ->getResult();

        return $projetos;
    }

    public function contarDoUsuario(Usuario $usuario): int
    {
        return (int) $this->createQueryBuilder('p')
            ->select('COUNT(p.uuid)')
            ->where('p.usuario = :usuario')
            ->setParameter('usuario', $usuario)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
