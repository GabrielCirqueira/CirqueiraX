<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\ProjetoEditorVideo;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<ProjetoEditorVideo>
 */
class ProjetoEditorVideoRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ProjetoEditorVideo::class);
    }

    /**
     * @return list<ProjetoEditorVideo>
     */
    public function listarDoUsuario(Usuario $usuario, ?string $busca = null, int $limite = 40): array
    {
        $qb = $this->createQueryBuilder('p')
            ->andWhere('p.usuario = :usuario')
            ->setParameter('usuario', $usuario)
            ->orderBy('p.atualizadoEm', 'DESC')
            ->setMaxResults(max(1, min(100, $limite)));

        $termo = null !== $busca ? trim($busca) : '';
        if ('' !== $termo) {
            $qb->andWhere('LOWER(p.titulo) LIKE :busca')
                ->setParameter('busca', '%'.mb_strtolower($termo).'%');
        }

        /** @var list<ProjetoEditorVideo> $resultado */
        $resultado = $qb->getQuery()->getResult();

        return $resultado;
    }

    public function buscarDoUsuario(string $uuid, Usuario $usuario): ?ProjetoEditorVideo
    {
        if (!Uuid::isValid($uuid)) {
            return null;
        }

        $projeto = $this->findOneBy([
            'uuid' => Uuid::fromString($uuid),
            'usuario' => $usuario,
        ]);

        return $projeto instanceof ProjetoEditorVideo ? $projeto : null;
    }

    public function salvar(ProjetoEditorVideo $projeto): void
    {
        $em = $this->getEntityManager();
        $em->persist($projeto);
        $em->flush();
    }

    public function remover(ProjetoEditorVideo $projeto): void
    {
        $em = $this->getEntityManager();
        $em->remove($projeto);
        $em->flush();
    }
}
