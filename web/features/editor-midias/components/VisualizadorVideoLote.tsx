import { CamadasEfeitoVideo } from '@/features/editor-video/components/CamadasEfeitoVideo'
import type { AjustesVideo } from '@/features/editor-video/types'
import {
  AJUSTES_PADRAO_VIDEO,
  montarCssFilterVideo,
} from '@/features/editor-video/utils/filtrosVideo'
import { formatarTempoPreciso } from '@/features/editor-video/utils/tempoVideo'
import { doInputDataHora, paraInputDataHora } from '@/features/upload-manual/utils/dataCaptura'
import {
  Box,
  Button,
  HStack,
  IconButton,
  Input,
  Menu,
  Portal,
  Slider,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ChevronLeft, ChevronRight, Copy, LayoutGrid, Scissors } from 'lucide-react'
import { memo, useRef } from 'react'
import type { VideoLote } from '../types'

const PASSO_CORTE_S = 0.1

export interface VisualizadorVideoLoteProps {
  video: VideoLote
  videos: VideoLote[]
  ajustesExibidos: AjustesVideo
  comparando: boolean
  totalSelecionados: number
  onVoltar: () => void
  onVizinho: (passo: number) => void
  onDefinirCorte: (id: string, inicio: number, fim: number) => void
  onDefinirData: (id: string, data: string) => void
  onCopiarAjustes: (destino: 'todos' | 'selecionados') => void
}

export const VisualizadorVideoLote = memo(function VisualizadorVideoLote({
  video,
  videos,
  ajustesExibidos,
  comparando,
  totalSelecionados,
  onVoltar,
  onVizinho,
  onDefinirCorte,
  onDefinirData,
  onCopiarAjustes,
}: VisualizadorVideoLoteProps) {
  const playerRef = useRef<HTMLVideoElement | null>(null)
  const indice = videos.findIndex((item) => item.id === video.id)
  const ajustes = comparando ? AJUSTES_PADRAO_VIDEO : ajustesExibidos
  const cortado = video.inicioSegundos > 0 || video.fimSegundos < video.duracaoSegundos

  function aoAtualizarTempo() {
    const player = playerRef.current
    if (!player) return
    if (
      player.currentTime >= video.fimSegundos ||
      player.currentTime < video.inicioSegundos - 0.3
    ) {
      player.currentTime = video.inicioSegundos
    }
  }

  function marcar(ponto: 'inicio' | 'fim') {
    const agora = playerRef.current?.currentTime ?? 0
    if (ponto === 'inicio') onDefinirCorte(video.id, agora, video.fimSegundos)
    else onDefinirCorte(video.id, video.inicioSegundos, agora)
  }

  function irPara(segundos: number) {
    if (playerRef.current) playerRef.current.currentTime = segundos
  }

  return (
    <VStack gap={0} alignItems="stretch" h="full" minH={0}>
      <HStack
        gap={2}
        px={3}
        py={2}
        borderBottomWidth="1px"
        borderColor="border.subtle"
        bg="bg.panel"
        flexWrap="wrap"
      >
        <Button size="sm" variant="ghost" borderRadius="lg" onClick={onVoltar}>
          <LayoutGrid size={15} />
          Todas as mídias
        </Button>
        <HStack gap={0.5}>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Vídeo anterior"
            disabled={videos.length < 2}
            onClick={() => onVizinho(-1)}
          >
            <ChevronLeft size={16} />
          </IconButton>
          <Text fontSize="xs" color="fg.muted" fontFamily="mono" minW="64px" textAlign="center">
            {indice + 1} / {videos.length}
          </Text>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Próximo vídeo"
            disabled={videos.length < 2}
            onClick={() => onVizinho(1)}
          >
            <ChevronRight size={16} />
          </IconButton>
        </HStack>
        <Text fontSize="sm" fontWeight="medium" truncate flex="1" minW="120px" title={video.nome}>
          {video.nome}
        </Text>
        <Input
          type="datetime-local"
          size="xs"
          w="190px"
          borderRadius="md"
          aria-label="Data e hora do vídeo"
          value={paraInputDataHora(video.dataCaptura)}
          onChange={(evento) => {
            const data = doInputDataHora(evento.target.value)
            if (data) onDefinirData(video.id, data)
          }}
        />
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <Button size="sm" variant="outline" borderRadius="lg" disabled={videos.length < 2}>
              <Copy size={14} />
              Copiar ajustes
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="230px">
                <Menu.Item value="todos" onClick={() => onCopiarAjustes('todos')}>
                  Para todos os vídeos ({videos.length})
                </Menu.Item>
                <Menu.Item
                  value="selecionados"
                  disabled={totalSelecionados === 0}
                  onClick={() => onCopiarAjustes('selecionados')}
                >
                  Para os selecionados ({totalSelecionados})
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>

      <Box
        flex="1"
        minH={{ base: '45vh', lg: 0 }}
        bg="bg.canvas"
        p={{ base: 2, md: 4 }}
        position="relative"
      >
        <Box
          position="absolute"
          inset={{ base: 2, md: 4 }}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Box
            position="relative"
            display="inline-flex"
            maxW="full"
            maxH="full"
            overflow="hidden"
            borderRadius="md"
            boxShadow="lg"
          >
            <video
              ref={playerRef}
              key={video.id}
              src={video.urlPreview}
              controls
              playsInline
              preload="metadata"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                filter: montarCssFilterVideo(ajustes),
              }}
              onLoadedMetadata={() => irPara(video.inicioSegundos)}
              onTimeUpdate={aoAtualizarTempo}
            >
              <track kind="captions" />
            </video>
            {!comparando && <CamadasEfeitoVideo ajustes={ajustes} />}
          </Box>
        </Box>
        {comparando && (
          <Text
            position="absolute"
            top={3}
            left="50%"
            transform="translateX(-50%)"
            fontSize="xs"
            px={2.5}
            py={1}
            borderRadius="full"
            bg="cirqueira.grey.950/70"
            color="cirqueira.grey.50"
          >
            Original
          </Text>
        )}
      </Box>

      <VStack
        gap={2}
        px={4}
        py={3}
        alignItems="stretch"
        borderTopWidth="1px"
        borderColor="border.subtle"
        bg="bg.panel"
      >
        <HStack justify="space-between" flexWrap="wrap" gap={2}>
          <HStack gap={2} color={cortado ? 'cirqueira.orange.400' : 'fg.muted'}>
            <Scissors size={15} />
            <Text fontSize="sm" fontWeight="medium">
              Corte
            </Text>
            <Text fontSize="xs" fontFamily="mono">
              {formatarTempoPreciso(video.inicioSegundos)} →{' '}
              {formatarTempoPreciso(video.fimSegundos)} ·{' '}
              {formatarTempoPreciso(video.fimSegundos - video.inicioSegundos)}
            </Text>
          </HStack>
          <HStack gap={1.5}>
            <Button size="xs" variant="outline" borderRadius="md" onClick={() => marcar('inicio')}>
              Começar aqui
            </Button>
            <Button size="xs" variant="outline" borderRadius="md" onClick={() => marcar('fim')}>
              Terminar aqui
            </Button>
            <Button
              size="xs"
              variant="ghost"
              borderRadius="md"
              disabled={!cortado}
              onClick={() => onDefinirCorte(video.id, 0, video.duracaoSegundos)}
            >
              Vídeo inteiro
            </Button>
          </HStack>
        </HStack>
        <Slider.Root
          size="sm"
          colorPalette="orange"
          min={0}
          max={video.duracaoSegundos}
          step={PASSO_CORTE_S}
          minStepsBetweenThumbs={5}
          value={[video.inicioSegundos, video.fimSegundos]}
          aria-label={['Início do corte', 'Fim do corte']}
          onValueChange={({ value }) => {
            const [inicio = 0, fim = video.duracaoSegundos] = value
            onDefinirCorte(video.id, inicio, fim)
            irPara(inicio !== video.inicioSegundos ? inicio : fim)
          }}
        >
          <Slider.Control>
            <Slider.Track>
              <Slider.Range />
            </Slider.Track>
            <Slider.Thumbs />
          </Slider.Control>
        </Slider.Root>
        <Text fontSize="11px" color="fg.subtle">
          A prévia repete só o trecho escolhido. Para vários cortes no mesmo vídeo, use o Editor de
          Vídeo.
        </Text>
      </VStack>
    </VStack>
  )
})
