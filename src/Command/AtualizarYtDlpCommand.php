<?php

declare(strict_types=1);

namespace App\Command;

use App\Service\Video\AtualizarYtDlpService;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(name: 'app:yt-dlp:atualizar', description: 'Atualiza o yt-dlp para a versão mais nova (também roda sozinho uma vez por dia).')]
final class AtualizarYtDlpCommand extends Command
{
    public function __construct(
        private readonly AtualizarYtDlpService $atualizarYtDlp,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $resultado = $this->atualizarYtDlp->executar();

        $io->success(sprintf(
            'yt-dlp %s → %s%s',
            $resultado['antes'] ?? '?',
            $resultado['depois'] ?? '?',
            $resultado['atualizado'] ? '' : ' (sem mudança)',
        ));

        return Command::SUCCESS;
    }
}
