<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Letra: duração da música original e tipo da versão alterada (slowed, sped up).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE letra_musica_pronuncia ADD duracao_original_ms INT DEFAULT NULL, ADD versao_alterada VARCHAR(12) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE letra_musica_pronuncia DROP duracao_original_ms, DROP versao_alterada');
    }
}
