<?php

declare(strict_types=1);

namespace App\Command;

use App\Repository\LetraMusicaPronunciaRepository;
use App\Service\Pronuncia\ProcurarVersaoComTempoService;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(
    name: 'app:letras:melhorar-sem-tempo',
    description: 'Procura no LRCLIB uma versão com tempo para as letras salvas só com texto',
)]
final class MelhorarLetrasSemTempoCommand extends Command
{
    private const int PAUSA_ENTRE_BUSCAS_MICROSSEGUNDOS = 500_000;

    public function __construct(
        private readonly LetraMusicaPronunciaRepository $letraRepository,
        private readonly ProcurarVersaoComTempoService $procurarVersaoComTempo,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $letras = $this->letraRepository->listarSemTempo();
        $melhoradas = 0;

        foreach ($letras as $letra) {
            $trocou = $this->procurarVersaoComTempo->executar($letra);
            $melhoradas += (int) $trocou;
            $output->writeln(sprintf('%s %s — %s', $trocou ? '[com tempo]' : '[sem mudança]', $letra->titulo(), $letra->artista()));
            usleep(self::PAUSA_ENTRE_BUSCAS_MICROSSEGUNDOS);
        }

        $output->writeln(sprintf('%d de %d letras ganharam versão com tempo.', $melhoradas, count($letras)));

        return Command::SUCCESS;
    }
}
