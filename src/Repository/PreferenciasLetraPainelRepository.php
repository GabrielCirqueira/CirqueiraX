<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PreferenciasLetraPainel;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PreferenciasLetraPainel>
 */
final class PreferenciasLetraPainelRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PreferenciasLetraPainel::class);
    }

    public function salvar(PreferenciasLetraPainel $preferencias): void
    {
        $this->getEntityManager()->persist($preferencias);
        $this->getEntityManager()->flush();
    }

    public function buscarDoUsuario(Usuario $usuario): ?PreferenciasLetraPainel
    {
        return $this->findOneBy(['usuario' => $usuario]);
    }
}
