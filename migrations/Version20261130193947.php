<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261130193947 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE projeto_editor_video (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', usuario_id INT NOT NULL, titulo VARCHAR(255) NOT NULL, modo VARCHAR(30) NOT NULL, destino VARCHAR(30) NOT NULL, media_item_origem_uuid VARCHAR(36) DEFAULT NULL, arquivo_origem VARCHAR(255) DEFAULT NULL, arquivo_miniatura VARCHAR(255) DEFAULT NULL, arquivos_saida JSON NOT NULL, configuracao JSON NOT NULL, duracao_original_segundos DOUBLE PRECISION NOT NULL, duracao_final_segundos DOUBLE PRECISION NOT NULL, largura INT NOT NULL, altura INT NOT NULL, tem_audio TINYINT(1) NOT NULL, tamanho_origem_bytes BIGINT NOT NULL, total_trechos INT NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_PROJETO_EDITOR_VIDEO_USUARIO_ATUALIZADO (usuario_id, atualizado_em), INDEX IDX_42DB121FDB38439E (usuario_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE projeto_editor_video ADD CONSTRAINT FK_42DB121FDB38439E FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE projeto_editor_video DROP FOREIGN KEY FK_42DB121FDB38439E');
        $this->addSql('DROP TABLE projeto_editor_video');
    }
}
