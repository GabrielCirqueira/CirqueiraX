<?php

declare(strict_types=1);

namespace App\Repository;

use App\DataObject\EditorImagem\FiltroProjetosImagemDTO;
use App\DataObject\EditorImagem\PaginaProjetosImagemDTO;
use App\Entity\ProjetoEditorImagem;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\QueryBuilder;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<ProjetoEditorImagem>
 */
class ProjetoEditorImagemRepository extends ServiceEntityRepository
{
    private const string CARACTERES_CURINGA_LIKE = '%';

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ProjetoEditorImagem::class);
    }

    public function salvar(ProjetoEditorImagem $projeto, bool $flush = true): void
    {
        $this->getEntityManager()->persist($projeto);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remover(ProjetoEditorImagem $projeto, bool $flush = true): void
    {
        $this->getEntityManager()->remove($projeto);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function buscarDoUsuario(string $uuid, Usuario $usuario): ?ProjetoEditorImagem
    {
        if (!Uuid::isValid($uuid)) {
            return null;
        }

        return $this->findOneBy(['uuid' => Uuid::fromString($uuid), 'usuario' => $usuario]);
    }

    public function paginarDoUsuario(Usuario $usuario, FiltroProjetosImagemDTO $filtro): PaginaProjetosImagemDTO
    {
        $consulta = $this->montarConsultaFiltrada($usuario, $filtro);

        $total = (int) (clone $consulta)
            ->select('COUNT(p.uuid)')
            ->getQuery()
            ->getSingleScalarResult();

        /** @var list<ProjetoEditorImagem> $projetos */
        $projetos = $consulta
            ->orderBy('p.atualizadoEm', 'DESC')
            ->setFirstResult(($filtro->pagina() - 1) * $filtro->limite())
            ->setMaxResults($filtro->limite())
            ->getQuery()
            ->getResult();

        return new PaginaProjetosImagemDTO($projetos, $total);
    }

    private function montarConsultaFiltrada(Usuario $usuario, FiltroProjetosImagemDTO $filtro): QueryBuilder
    {
        $consulta = $this->createQueryBuilder('p')
            ->andWhere('p.usuario = :usuario')
            ->setParameter('usuario', $usuario);

        $busca = $filtro->busca();
        if (null !== $busca) {
            $consulta
                ->andWhere('LOWER(p.titulo) LIKE :busca')
                ->setParameter('busca', $this->montarTermoLike($busca));
        }

        return $consulta;
    }

    private function montarTermoLike(string $busca): string
    {
        $termoEscapado = addcslashes(mb_strtolower($busca), '%_\\');

        return self::CARACTERES_CURINGA_LIKE . $termoEscapado . self::CARACTERES_CURINGA_LIKE;
    }
}
