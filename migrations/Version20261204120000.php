<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261204120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajustes salvos do editor de imagem (preset_ajuste_imagem)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE preset_ajuste_imagem (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, nome VARCHAR(80) NOT NULL, ajustes JSON NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_PRESET_AJUSTE_IMAGEM_USUARIO_NOME (usuario_id, nome), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE preset_ajuste_imagem ADD CONSTRAINT FK_8ED50B6DDB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE preset_ajuste_imagem DROP FOREIGN KEY FK_8ED50B6DDB38439E');
        $this->addSql('DROP TABLE preset_ajuste_imagem');
    }
}
