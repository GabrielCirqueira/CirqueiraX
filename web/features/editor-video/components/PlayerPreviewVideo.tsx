import { useMountEffect } from '@/shared/hooks'
import { Badge, Box, Button, Center, Flex, HStack, IconButton, Text } from '@chakra-ui/react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { type RefObject, memo, useRef } from 'react'
import type { AjustesVideo, RelogioVideoControlador, VelocidadeVideo } from '../types'
import {
  VELOCIDADES_VIDEO,
  formatarCarimboData,
  montarCssFilterVideo,
  montarCssTransformVideo,
  obterAspectoCssProporcao,
  posicaoObjetoCorte,
} from '../utils/filtrosVideo'
import { formatarTempoPreciso } from '../utils/tempoVideo'
import { CamadasEfeitoVideo } from './CamadasEfeitoVideo'

export interface PlayerPreviewVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>
  relogio: RelogioVideoControlador
  urlPreview: string
  ajustes: AjustesVideo
  comparandoOriginal: boolean
  duracaoSegundos: number
  reproduzindo: boolean
  onLoadedMetadata: () => void
  onLoadedData?: () => void
  onPlayChange: (reproduzindo: boolean) => void
  onAlternarPlay: () => void
  onPularSegundos: (delta: number) => void
  onAvancarFrame: (direcao: -1 | 1) => void
  onAlternarMudo: () => void
  onAlterarVelocidade: (velocidade: VelocidadeVideo) => void
  onCapturarFrame: () => void
  dataCarimboIso: string
}

const LARGURA_FUNDO_PX = 64
const ALTURA_FUNDO_PX = 36
const INTERVALO_FUNDO_MS = 500

const POSICOES_CARIMBO: Record<
  string,
  { top?: string; bottom?: string; left?: string; right?: string }
> = {
  sup_esq: { top: '4%', left: '4%' },
  sup_dir: { top: '4%', right: '4%' },
  inf_esq: { bottom: '4%', left: '4%' },
  inf_dir: { bottom: '4%', right: '4%' },
}

function desenharFundo(video: HTMLVideoElement | null, canvas: HTMLCanvasElement | null) {
  if (!video || !canvas || video.readyState < 2) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  try {
    ctx.drawImage(video, 0, 0, LARGURA_FUNDO_PX, ALTURA_FUNDO_PX)
  } catch {
    return
  }
}

const JUSTIFICACAO_TEXTO: Record<AjustesVideo['alinhamentoTexto'], string> = {
  esquerda: 'flex-start',
  centro: 'center',
  direita: 'flex-end',
}
const MARGEM_LATERAL_TEXTO = '5%'
const DIVISOR_MOLDURA_CQW = 2

const FUNDO_PALCO =
  'radial-gradient(circle, rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 20px 20px'

export const PlayerPreviewVideo = memo(function PlayerPreviewVideo({
  videoRef,
  relogio,
  urlPreview,
  ajustes,
  comparandoOriginal,
  duracaoSegundos,
  reproduzindo,
  onLoadedMetadata,
  onLoadedData,
  onPlayChange,
  onAlternarPlay,
  onPularSegundos,
  onAvancarFrame,
  onAlternarMudo,
  onAlterarVelocidade,
  onCapturarFrame,
  dataCarimboIso,
}: PlayerPreviewVideoProps) {
  const palcoRef = useRef<HTMLDivElement | null>(null)
  const tempoDisplayRef = useRef<HTMLParagraphElement | null>(null)
  const fundoRef = useRef<HTMLCanvasElement | null>(null)
  const ultimoFundoRef = useRef(0)

  useMountEffect(() => {
    const atualizarTexto = (tempo: number) => {
      if (tempoDisplayRef.current) {
        tempoDisplayRef.current.textContent = formatarTempoPreciso(tempo)
      }
      const agora = performance.now()
      if (fundoRef.current && agora - ultimoFundoRef.current > INTERVALO_FUNDO_MS) {
        ultimoFundoRef.current = agora
        desenharFundo(videoRef.current, fundoRef.current)
      }
    }
    atualizarTexto(relogio.obterTempo())
    return relogio.assinar(atualizarTexto)
  })

  const filtroAtual = comparandoOriginal ? 'none' : montarCssFilterVideo(ajustes)
  const transformAtual = comparandoOriginal ? 'none' : montarCssTransformVideo(ajustes)
  const aspectoProporcao = comparandoOriginal ? null : obterAspectoCssProporcao(ajustes.proporcao)
  const opacidadeVinheta = comparandoOriginal ? 0 : (ajustes.vinheta / 100) * 0.78
  const encaixar = aspectoProporcao !== null && ajustes.enquadramento !== 'preencher'
  const fundoDesfocado = encaixar && ajustes.enquadramento === 'desfocado'
  const textoCarimbo = comparandoOriginal
    ? ''
    : formatarCarimboData(dataCarimboIso, ajustes.carimboData)

  function proximaVelocidade() {
    const indiceAtual = VELOCIDADES_VIDEO.indexOf(ajustes.velocidade)
    const proximo = VELOCIDADES_VIDEO[(indiceAtual + 1) % VELOCIDADES_VIDEO.length] ?? 1
    onAlterarVelocidade(proximo)
  }

  function alternarTelaCheia() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined)
      return
    }
    palcoRef.current?.requestFullscreen().catch(() => undefined)
  }

  return (
    <Flex
      ref={palcoRef}
      direction="column"
      flex={1}
      minH={0}
      bg="cirqueira.grey.950"
      position="relative"
    >
      <Center
        flex={1}
        minH={0}
        p={{ base: 3, md: 5 }}
        overflow="hidden"
        position="relative"
        style={{ background: FUNDO_PALCO }}
      >
        <HStack position="absolute" top={3} left={3} zIndex={4} gap={1.5}>
          {comparandoOriginal && (
            <Badge
              size="sm"
              bg="cirqueira.orange.500"
              color="cirqueira.grey.0"
              borderRadius="md"
              px={2.5}
            >
              Original sem filtros
            </Badge>
          )}
          {!comparandoOriginal && ajustes.proporcao !== 'original' && (
            <Badge
              size="xs"
              bg="cirqueira.grey.900/85"
              color="cirqueira.grey.100"
              borderRadius="md"
            >
              Recorte {ajustes.proporcao}
            </Badge>
          )}
          {!comparandoOriginal && ajustes.rotacao !== 0 && (
            <Badge
              size="xs"
              bg="cirqueira.grey.900/85"
              color="cirqueira.grey.100"
              borderRadius="md"
            >
              {ajustes.rotacao}°
            </Badge>
          )}
        </HStack>

        <Box
          position="relative"
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          borderRadius="xl"
          cursor="pointer"
          shadow="2xl"
          borderWidth="1px"
          borderColor="cirqueira.grey.800"
          bg={encaixar ? 'black' : 'cirqueira.grey.950'}
          maxW="full"
          maxH="full"
          style={{
            aspectRatio: aspectoProporcao ?? undefined,
            height: aspectoProporcao ? '100%' : 'auto',
            width: aspectoProporcao ? 'auto' : 'auto',
          }}
          onClick={onAlternarPlay}
        >
          {fundoDesfocado && (
            <canvas
              ref={(elemento) => {
                fundoRef.current = elemento
                desenharFundo(videoRef.current, elemento)
              }}
              width={LARGURA_FUNDO_PX}
              height={ALTURA_FUNDO_PX}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: `blur(14px) ${filtroAtual === 'none' ? '' : filtroAtual}`,
                transform: 'scale(1.15)',
              }}
            />
          )}
          <video
            ref={videoRef}
            src={urlPreview}
            playsInline
            preload="metadata"
            onLoadedMetadata={onLoadedMetadata}
            onPlay={() => onPlayChange(true)}
            onPause={() => {
              onPlayChange(false)
              desenharFundo(videoRef.current, fundoRef.current)
            }}
            onSeeked={() => desenharFundo(videoRef.current, fundoRef.current)}
            onLoadedData={() => {
              desenharFundo(videoRef.current, fundoRef.current)
              onLoadedData?.()
            }}
            onEnded={() => onPlayChange(false)}
            style={{
              display: 'block',
              width: aspectoProporcao ? '100%' : 'auto',
              height: aspectoProporcao ? '100%' : 'auto',
              maxWidth: '100%',
              maxHeight: aspectoProporcao ? '100%' : 'calc(100dvh - 340px)',
              objectFit: aspectoProporcao && !encaixar ? 'cover' : 'contain',
              objectPosition:
                aspectoProporcao && !encaixar && !comparandoOriginal
                  ? posicaoObjetoCorte(ajustes)
                  : undefined,
              position: 'relative',
              filter: filtroAtual,
              transform: transformAtual,
              willChange: 'filter, transform',
            }}
          >
            <track kind="captions" />
          </video>

          {!comparandoOriginal && <CamadasEfeitoVideo ajustes={ajustes} />}

          {opacidadeVinheta > 0 && (
            <Box
              position="absolute"
              inset={0}
              pointerEvents="none"
              style={{
                background: `radial-gradient(circle, rgba(0,0,0,0) 44%, rgba(0,0,0,${opacidadeVinheta.toFixed(2)}) 100%)`,
              }}
            />
          )}

          {!comparandoOriginal && ajustes.molduraEspessura > 0 && (
            <Box
              position="absolute"
              inset={0}
              pointerEvents="none"
              style={{ containerType: 'inline-size' }}
            >
              <Box
                position="absolute"
                inset={0}
                style={{
                  border: `${(ajustes.molduraEspessura / DIVISOR_MOLDURA_CQW).toFixed(2)}cqw solid ${ajustes.molduraCor}`,
                }}
              />
            </Box>
          )}

          {!comparandoOriginal && ajustes.textoSobreposicao.trim().length > 0 && (
            <Flex
              position="absolute"
              inset={0}
              py={5}
              pointerEvents="none"
              justify={JUSTIFICACAO_TEXTO[ajustes.alinhamentoTexto]}
              style={{ paddingLeft: MARGEM_LATERAL_TEXTO, paddingRight: MARGEM_LATERAL_TEXTO }}
              align={
                ajustes.posicaoTexto === 'topo'
                  ? 'flex-start'
                  : ajustes.posicaoTexto === 'centro'
                    ? 'center'
                    : 'flex-end'
              }
            >
              <Text
                px={ajustes.fundoTexto ? 3.5 : 1}
                py={ajustes.fundoTexto ? 1.5 : 0.5}
                borderRadius="md"
                fontWeight="bold"
                textAlign="center"
                maxW="90%"
                wordBreak="break-word"
                style={{
                  opacity: ajustes.opacidadeTexto / 100,
                  fontSize: `${Math.max(12, Math.round(ajustes.tamanhoTexto * 0.52))}px`,
                  color: ajustes.corTexto,
                  backgroundColor: ajustes.fundoTexto ? 'rgba(0, 0, 0, 0.58)' : 'transparent',
                  textShadow: '0 2px 6px rgba(0, 0, 0, 0.75)',
                  WebkitTextStroke: ajustes.contornoTexto ? '1.5px rgba(0, 0, 0, 0.85)' : undefined,
                  paintOrder: 'stroke fill',
                }}
              >
                {ajustes.textoSobreposicao}
              </Text>
            </Flex>
          )}

          {textoCarimbo !== '' && (
            <Text
              position="absolute"
              pointerEvents="none"
              fontFamily="mono"
              fontWeight="bold"
              letterSpacing="wider"
              fontSize={{ base: '11px', md: '15px' }}
              style={{
                ...POSICOES_CARIMBO[ajustes.posicaoCarimbo],
                color: '#FFB547',
                textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8), 0 0 6px rgba(255, 140, 0, 0.45)',
              }}
            >
              {textoCarimbo}
            </Text>
          )}
        </Box>
      </Center>

      <HStack
        px={4}
        py={2}
        bg="bg.panel"
        borderTopWidth="1px"
        borderColor="border.subtle"
        justify="space-between"
        gap={3}
        flexWrap="wrap"
      >
        <HStack gap={1.5} minW="140px">
          <Text
            ref={tempoDisplayRef}
            as="span"
            fontSize="sm"
            fontWeight="semibold"
            fontFamily="mono"
            color="fg"
          >
            00:00.0
          </Text>
          <Text as="span" fontSize="xs" fontFamily="mono" color="fg.subtle">
            / {formatarTempoPreciso(duracaoSegundos)}
          </Text>
        </HStack>

        <HStack gap={1}>
          <IconButton
            aria-label="Frame anterior"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Frame anterior ( , )"
            onClick={() => onAvancarFrame(-1)}
          >
            <ChevronLeft size={16} />
          </IconButton>

          <IconButton
            aria-label="Voltar 5 segundos"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Voltar 5s (Seta esquerda)"
            onClick={() => onPularSegundos(-5)}
          >
            <RotateCcw size={15} />
          </IconButton>

          <IconButton
            aria-label={reproduzindo ? 'Pausar' : 'Reproduzir'}
            size="sm"
            colorPalette="brand"
            borderRadius="full"
            mx={1}
            title="Reproduzir / Pausar (Espaço)"
            onClick={onAlternarPlay}
          >
            {reproduzindo ? <Pause size={16} /> : <Play size={16} />}
          </IconButton>

          <IconButton
            aria-label="Avançar 5 segundos"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Avançar 5s (Seta direita)"
            onClick={() => onPularSegundos(5)}
          >
            <RotateCw size={15} />
          </IconButton>

          <IconButton
            aria-label="Próximo frame"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Próximo frame ( . )"
            onClick={() => onAvancarFrame(1)}
          >
            <ChevronRight size={16} />
          </IconButton>
        </HStack>

        <HStack gap={1} minW="140px" justify="flex-end">
          <Button
            size="xs"
            variant="ghost"
            borderRadius="lg"
            fontFamily="mono"
            minW="42px"
            title="Alterar velocidade de reprodução"
            onClick={proximaVelocidade}
          >
            {ajustes.velocidade}×
          </Button>

          <IconButton
            aria-label={ajustes.mudo ? 'Ativar som' : 'Silenciar'}
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title={ajustes.mudo ? 'Ativar áudio' : 'Silenciar áudio'}
            onClick={onAlternarMudo}
          >
            {ajustes.mudo || ajustes.volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </IconButton>

          <IconButton
            aria-label="Capturar frame"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Baixar frame atual em PNG"
            onClick={onCapturarFrame}
          >
            <Camera size={15} />
          </IconButton>

          <IconButton
            aria-label="Tela cheia"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Alternar tela cheia"
            onClick={alternarTelaCheia}
          >
            <Maximize2 size={15} />
          </IconButton>
        </HStack>
      </HStack>
    </Flex>
  )
})
