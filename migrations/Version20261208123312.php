<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261208123312 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE preferencias_letra_painel (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, config JSON NOT NULL, atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', UNIQUE INDEX UNIQ_PREFERENCIAS_LETRA_PAINEL_USUARIO (usuario_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE token_letra_painel (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, nome_aparelho VARCHAR(60) NOT NULL, token_hash VARCHAR(64) NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', ultimo_uso_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', revogado_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_TOKEN_LETRA_PAINEL_USUARIO (usuario_id), UNIQUE INDEX UNIQ_TOKEN_LETRA_PAINEL_HASH (token_hash), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE preferencias_letra_painel ADD CONSTRAINT FK_BC5AC780DB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE token_letra_painel ADD CONSTRAINT FK_784ADE50DB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE preferencias_letra_painel DROP FOREIGN KEY FK_BC5AC780DB38439E');
        $this->addSql('ALTER TABLE token_letra_painel DROP FOREIGN KEY FK_784ADE50DB38439E');
        $this->addSql('DROP TABLE preferencias_letra_painel');
        $this->addSql('DROP TABLE token_letra_painel');
    }
}
