import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  IconButton,
  Switch,
  Text,
} from '@chakra-ui/react'
import {
  CornerDownLeft,
  CornerDownRight,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Scissors,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { type RefObject, memo } from 'react'
import type { AjustesVideo, VelocidadeVideo } from '../types'
import { montarCssFilterVideo, montarCssTransformVideo } from '../utils/filtrosVideo'
import { formatarTempoPreciso } from '../utils/tempoVideo'

export interface PlayerPreviewVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>
  urlPreview: string
  ajustes: AjustesVideo
  comparandoOriginal: boolean
  tempoAtual: number
  duracaoSegundos: number
  reproduzindo: boolean
  pularCortes: boolean
  onLoadedMetadata: () => void
  onTimeUpdate: () => void
  onPlayChange: (reproduzindo: boolean) => void
  onAlternarPlay: () => void
  onPularSegundos: (delta: number) => void
  onAlternarMudo: () => void
  onAlterarVelocidade: (velocidade: VelocidadeVideo) => void
  onAlterarPularCortes: (ativo: boolean) => void
  onMarcarInicio: () => void
  onDividirNoCursor: () => void
  onMarcarFim: () => void
}

const VELOCIDADES: VelocidadeVideo[] = [0.5, 0.75, 1, 1.25, 1.5, 2]

export const PlayerPreviewVideo = memo(function PlayerPreviewVideo({
  videoRef,
  urlPreview,
  ajustes,
  comparandoOriginal,
  tempoAtual,
  duracaoSegundos,
  reproduzindo,
  pularCortes,
  onLoadedMetadata,
  onTimeUpdate,
  onPlayChange,
  onAlternarPlay,
  onPularSegundos,
  onAlternarMudo,
  onAlterarVelocidade,
  onAlterarPularCortes,
  onMarcarInicio,
  onDividirNoCursor,
  onMarcarFim,
}: PlayerPreviewVideoProps) {
  const filtroAtual = comparandoOriginal ? 'none' : montarCssFilterVideo(ajustes)
  const transformAtual = comparandoOriginal ? 'none' : montarCssTransformVideo(ajustes)

  function proximaVelocidade() {
    const indiceAtual = VELOCIDADES.indexOf(ajustes.velocidade)
    const proximo = VELOCIDADES[(indiceAtual + 1) % VELOCIDADES.length] ?? 1
    onAlterarVelocidade(proximo)
  }

  return (
    <Flex direction="column" flex={1} minH={0} bg="cirqueira.grey.950" position="relative">
      <Center flex={1} minH={0} p={4} overflow="hidden" position="relative">
        {comparandoOriginal && (
          <Badge
            position="absolute"
            top={4}
            left={4}
            zIndex={3}
            size="sm"
            bg="cirqueira.orange.500"
            color="cirqueira.grey.0"
            borderRadius="md"
            px={2.5}
          >
            Visualizando original
          </Badge>
        )}

        <Box
          position="relative"
          display="flex"
          alignItems="center"
          justifyContent="center"
          maxW="full"
          maxH="full"
          w="full"
          h="full"
          cursor="pointer"
          onClick={onAlternarPlay}
        >
          <video
            ref={videoRef}
            src={urlPreview}
            playsInline
            preload="metadata"
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
            onPlay={() => onPlayChange(true)}
            onPause={() => onPlayChange(false)}
            onEnded={() => onPlayChange(false)}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              borderRadius: '10px',
              filter: filtroAtual,
              transform: transformAtual,
              transition: 'filter 0.08s ease, transform 0.18s ease',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            }}
          >
            <track kind="captions" />
          </video>
        </Box>
      </Center>

      <HStack
        px={4}
        py={2.5}
        bg="bg.panel"
        borderTopWidth="1px"
        borderColor="border.subtle"
        justify="space-between"
        gap={3}
        flexWrap="wrap"
      >
        <HStack gap={1.5}>
          <IconButton
            aria-label="Voltar 5 segundos"
            size="xs"
            variant="ghost"
            borderRadius="lg"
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
            title="Avançar 5s (Seta direita)"
            onClick={() => onPularSegundos(5)}
          >
            <RotateCw size={15} />
          </IconButton>

          <Text fontSize="xs" fontFamily="mono" color="fg" pl={2} minW="112px">
            {formatarTempoPreciso(tempoAtual)}{' '}
            <Text as="span" color="fg.subtle">
              / {formatarTempoPreciso(duracaoSegundos)}
            </Text>
          </Text>
        </HStack>

        <HStack gap={1.5} flexWrap="wrap">
          <Button
            size="xs"
            variant="outline"
            borderRadius="lg"
            title="Definir início do trecho atual aqui (Tecla I)"
            onClick={onMarcarInicio}
          >
            <CornerDownRight size={13} />
            Início
          </Button>
          <Button
            size="xs"
            variant="subtle"
            colorPalette="orange"
            borderRadius="lg"
            title="Dividir trecho no cursor (Tecla S)"
            onClick={onDividirNoCursor}
          >
            <Scissors size={13} />
            Dividir aqui
          </Button>
          <Button
            size="xs"
            variant="outline"
            borderRadius="lg"
            title="Definir fim do trecho atual aqui (Tecla O)"
            onClick={onMarcarFim}
          >
            <CornerDownLeft size={13} />
            Fim
          </Button>
        </HStack>

        <HStack gap={2.5}>
          <Switch.Root
            size="sm"
            checked={pularCortes}
            colorPalette="brand"
            onCheckedChange={(detalhe) => onAlterarPularCortes(detalhe.checked)}
          >
            <Switch.HiddenInput />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label fontSize="xs" color="fg.muted">
              Pular cortes
            </Switch.Label>
          </Switch.Root>

          <Button
            size="xs"
            variant="ghost"
            borderRadius="lg"
            fontFamily="mono"
            minW="44px"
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
            onClick={onAlternarMudo}
          >
            {ajustes.mudo || ajustes.volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </IconButton>
        </HStack>
      </HStack>
    </Flex>
  )
})
