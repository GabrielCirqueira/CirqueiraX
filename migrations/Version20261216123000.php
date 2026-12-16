<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216123000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Projetos do editor de mídias salvos no servidor (projeto e itens).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE projeto_editor_midias (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, titulo VARCHAR(255) NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_PROJETO_EDITOR_MIDIAS_USUARIO_ATUALIZADO (usuario_id, atualizado_em), INDEX IDX_68CC3F5EDB38439E (usuario_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE item_projeto_editor_midias (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', projeto_uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', tipo VARCHAR(10) NOT NULL, nome VARCHAR(255) NOT NULL, tipo_mime VARCHAR(100) NOT NULL, tamanho_bytes BIGINT NOT NULL, ordem INT NOT NULL, situacao VARCHAR(12) NOT NULL, estado JSON NOT NULL, possui_editado TINYINT(1) NOT NULL, possui_miniatura TINYINT(1) NOT NULL, duracao_segundos DOUBLE PRECISION DEFAULT NULL, modificado_em_ms BIGINT DEFAULT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_ITEM_PROJETO_EDITOR_MIDIAS_PROJETO_ORDEM (projeto_uuid, ordem), INDEX IDX_C40533562386C8A6 (projeto_uuid), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE projeto_editor_midias ADD CONSTRAINT FK_68CC3F5EDB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE item_projeto_editor_midias ADD CONSTRAINT FK_C40533562386C8A6 FOREIGN KEY (projeto_uuid) REFERENCES projeto_editor_midias (uuid) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE item_projeto_editor_midias DROP FOREIGN KEY FK_C40533562386C8A6');
        $this->addSql('ALTER TABLE projeto_editor_midias DROP FOREIGN KEY FK_68CC3F5EDB38439E');
        $this->addSql('DROP TABLE item_projeto_editor_midias');
        $this->addSql('DROP TABLE projeto_editor_midias');
    }
}
