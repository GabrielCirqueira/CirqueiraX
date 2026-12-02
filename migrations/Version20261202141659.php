<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261202141659 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE conta_azure_devops (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, organizacao VARCHAR(100) NOT NULL, token_criptografado LONGTEXT NOT NULL, nome_usuario VARCHAR(255) DEFAULT NULL, conectado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', ultima_busca_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', total_buscas INT NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', UNIQUE INDEX UNIQ_CONTA_AZURE_DEVOPS_USUARIO (usuario_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE conta_azure_devops ADD CONSTRAINT FK_7078D11EDB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE conta_azure_devops DROP FOREIGN KEY FK_7078D11EDB38439E');
        $this->addSql('DROP TABLE conta_azure_devops');
    }
}
