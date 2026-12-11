<?php

declare(strict_types=1);

namespace App\Service\GoogleFotos;

use App\DataObject\CriarNotificacaoDTO;
use App\Enum\TipoNotificacao;
use App\Exception\GoogleFotos\GoogleFotosOAuthException;
use App\Repository\ContaGoogleFotosRepository;
use App\Service\Notificacao\CriarNotificacaoService;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Throwable;

final readonly class VerificarContasGoogleFotosService
{
    private const int INTERVALO_ENTRE_AVISOS_SEGUNDOS = 172800;

    public function __construct(
        private ContaGoogleFotosRepository $contaRepository,
        private GoogleFotosOAuthService $oAuthService,
        private CriarNotificacaoService $criarNotificacaoService,
        private CacheInterface $cache,
        private LoggerInterface $logger,
    ) {}

    /**
     * Confere se cada conta ainda renova o token e avisa o dono quando o Google derrubou a conexão.
     */
    public function executar(): int
    {
        $avisados = 0;
        foreach ($this->contaRepository->findAll() as $conta) {
            try {
                $this->oAuthService->obterAccessTokenValido($conta);
                $this->cache->delete($this->chaveAviso($conta->uuid()?->toRfc4122() ?? ''));
            } catch (GoogleFotosOAuthException) {
                $avisados += $this->avisarUmaVez($conta->uuid()?->toRfc4122() ?? '', (int) $conta->usuario()->getId());
            } catch (Throwable $erro) {
                $this->logger->warning('Não foi possível conferir a conexão do Google Fotos.', ['erro' => $erro->getMessage()]);
            }
        }

        return $avisados;
    }

    private function avisarUmaVez(string $contaUuid, int $usuarioId): int
    {
        $jaAvisado = true;
        $this->cache->get($this->chaveAviso($contaUuid), function (ItemInterface $item) use (&$jaAvisado): bool {
            $jaAvisado = false;
            $item->expiresAfter(self::INTERVALO_ENTRE_AVISOS_SEGUNDOS);

            return true;
        });

        if ($jaAvisado) {
            return 0;
        }

        $this->criarNotificacaoService->executar(new CriarNotificacaoDTO(
            TipoNotificacao::Aviso,
            'Google Fotos desconectou',
            'O Google derrubou a conexão com o seu Google Fotos, e os próximos envios vão falhar. Abra a página Google Fotos e clique em Reconectar: as mídias com erro são reenviadas sozinhas depois.',
            $usuarioId,
        ));

        return 1;
    }

    private function chaveAviso(string $contaUuid): string
    {
        return 'google_fotos_aviso_desconexao_'.$contaUuid;
    }
}
