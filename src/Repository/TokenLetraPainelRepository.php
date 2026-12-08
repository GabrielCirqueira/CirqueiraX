<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\TokenLetraPainel;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<TokenLetraPainel>
 */
final class TokenLetraPainelRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, TokenLetraPainel::class);
    }

    public function salvar(TokenLetraPainel $token, bool $flush = true): void
    {
        $this->getEntityManager()->persist($token);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function buscarAtivoPorHash(string $hash): ?TokenLetraPainel
    {
        /** @var TokenLetraPainel|null $token */
        $token = $this->createQueryBuilder('t')
            ->andWhere('t.tokenHash = :hash')
            ->andWhere('t.revogadoEm IS NULL')
            ->setParameter('hash', $hash)
            ->getQuery()
            ->getOneOrNullResult();

        return $token;
    }

    public function buscarAtivoDoUsuario(Usuario $usuario, Uuid $uuid): ?TokenLetraPainel
    {
        /** @var TokenLetraPainel|null $token */
        $token = $this->createQueryBuilder('t')
            ->andWhere('t.usuario = :usuario')
            ->andWhere('t.uuid = :uuid')
            ->andWhere('t.revogadoEm IS NULL')
            ->setParameter('usuario', $usuario)
            ->setParameter('uuid', $uuid, UuidType::NAME)
            ->getQuery()
            ->getOneOrNullResult();

        return $token;
    }

    /**
     * @return list<TokenLetraPainel>
     */
    public function listarAtivosDoUsuario(Usuario $usuario): array
    {
        /** @var list<TokenLetraPainel> $tokens */
        $tokens = $this->createQueryBuilder('t')
            ->andWhere('t.usuario = :usuario')
            ->andWhere('t.revogadoEm IS NULL')
            ->setParameter('usuario', $usuario)
            ->orderBy('t.criadoEm', 'DESC')
            ->getQuery()
            ->getResult();

        return $tokens;
    }

    public function contarAtivosDoUsuario(Usuario $usuario): int
    {
        return (int) $this->createQueryBuilder('t')
            ->select('COUNT(t.uuid)')
            ->andWhere('t.usuario = :usuario')
            ->andWhere('t.revogadoEm IS NULL')
            ->setParameter('usuario', $usuario)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
