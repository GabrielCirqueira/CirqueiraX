<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PresetAjusteImagem;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<PresetAjusteImagem>
 */
class PresetAjusteImagemRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PresetAjusteImagem::class);
    }

    public function salvar(PresetAjusteImagem $preset): void
    {
        $this->getEntityManager()->persist($preset);
        $this->getEntityManager()->flush();
    }

    public function remover(PresetAjusteImagem $preset): void
    {
        $this->getEntityManager()->remove($preset);
        $this->getEntityManager()->flush();
    }

    public function buscarDoUsuario(string $uuid, Usuario $usuario): ?PresetAjusteImagem
    {
        if (!Uuid::isValid($uuid)) {
            return null;
        }

        return $this->findOneBy(['uuid' => Uuid::fromString($uuid), 'usuario' => $usuario]);
    }

    /**
     * @return list<PresetAjusteImagem>
     */
    public function listarDoUsuario(Usuario $usuario): array
    {
        /** @var list<PresetAjusteImagem> $presets */
        $presets = $this->createQueryBuilder('p')
            ->where('p.usuario = :usuario')
            ->setParameter('usuario', $usuario)
            ->orderBy('p.nome', 'ASC')
            ->getQuery()
            ->getResult();

        return $presets;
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
