import { formatarTempoCurto } from '@/features/editor-video/utils/tempoVideo'
import { formatarDataExibicao } from '@/features/upload-manual/utils/dataCaptura'
import { Badge, Box, Checkbox, HStack, Image, Spinner, Text, VStack } from '@chakra-ui/react'
import { CalendarClock, Film, Scissors, SlidersHorizontal, VideoOff } from 'lucide-react'
import { type MouseEvent, memo } from 'react'
import type { VideoLote } from '../types'
import { contarAjustesComunsAtivos } from '../utils/ajustesComuns'

export interface CartaoVideoLoteProps {
  video: VideoLote
  selecionado: boolean
  onAbrir: (id: string) => void
  onAlternarSelecao: (id: string, intervalo: boolean) => void
}

export const CartaoVideoLote = memo(function CartaoVideoLote({
  video,
  selecionado,
  onAbrir,
  onAlternarSelecao,
}: CartaoVideoLoteProps) {
  const totalAjustes = contarAjustesComunsAtivos(video.ajustes)
  const cortado =
    video.situacao === 'pronto' &&
    (video.inicioSegundos > 0 || video.fimSegundos < video.duracaoSegundos)

  function clicar(evento: MouseEvent) {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
      onAlternarSelecao(video.id, evento.shiftKey)
      return
    }
    if (video.situacao === 'pronto') onAbrir(video.id)
  }

  return (
    <VStack
      gap={0}
      alignItems="stretch"
      borderRadius="xl"
      overflow="hidden"
      borderWidth="2px"
      borderColor={selecionado ? 'cirqueira.brand.500' : 'transparent'}
      bg="bg.panel"
      boxShadow="sm"
    >
      <Box
        position="relative"
        aspectRatio="4 / 3"
        bg="bg.muted"
        cursor={video.situacao === 'pronto' ? 'zoom-in' : 'default'}
        onClick={clicar}
        title={
          video.situacao === 'pronto' ? 'Abrir para ajustar e cortar só este vídeo' : undefined
        }
      >
        {video.miniaturaUrl && (
          <Image
            src={video.miniaturaUrl}
            alt={video.nome}
            position="absolute"
            inset={0}
            w="full"
            h="full"
            objectFit="contain"
            loading="lazy"
            draggable={false}
          />
        )}
        {video.situacao === 'carregando' && (
          <VStack position="absolute" inset={0} justify="center" color="fg.subtle">
            <Spinner size="sm" />
          </VStack>
        )}
        {video.situacao === 'erro' && (
          <VStack position="absolute" inset={0} justify="center" gap={1.5} px={3} color="fg.error">
            <VideoOff size={20} />
            <Text fontSize="10px" textAlign="center" lineHeight="1.3">
              {video.erro}
            </Text>
          </VStack>
        )}
        <Box
          position="absolute"
          top={1.5}
          left={1.5}
          p={1}
          borderRadius="md"
          bg="cirqueira.grey.950/55"
          onClick={(evento) => evento.stopPropagation()}
        >
          <Checkbox.Root
            size="sm"
            colorPalette="brand"
            checked={selecionado}
            aria-label={`Selecionar ${video.nome}`}
            onClick={(evento) => {
              evento.preventDefault()
              onAlternarSelecao(video.id, evento.shiftKey)
            }}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control borderColor="cirqueira.grey.50" />
          </Checkbox.Root>
        </Box>
        <HStack position="absolute" top={1.5} right={1.5} gap={1}>
          {cortado && (
            <Badge
              size="xs"
              variant="solid"
              colorPalette="orange"
              borderRadius="md"
              title="Com corte"
            >
              <Scissors size={10} />
            </Badge>
          )}
          {totalAjustes > 0 && (
            <Badge
              size="xs"
              variant="solid"
              colorPalette="brand"
              borderRadius="md"
              title={`${totalAjustes} ajustes neste vídeo`}
            >
              <SlidersHorizontal size={10} />
              {totalAjustes}
            </Badge>
          )}
        </HStack>
        <HStack
          position="absolute"
          bottom={1.5}
          left={1.5}
          gap={1}
          px={1.5}
          py={0.5}
          borderRadius="md"
          bg="cirqueira.grey.950/70"
          color="cirqueira.grey.50"
          fontSize="10px"
        >
          <Film size={10} />
          <Text>
            {video.situacao === 'pronto'
              ? formatarTempoCurto(video.fimSegundos - video.inicioSegundos)
              : 'Vídeo'}
          </Text>
        </HStack>
      </Box>
      <VStack gap={0.5} alignItems="stretch" px={2} py={1.5}>
        <Text fontSize="xs" fontWeight="medium" truncate title={video.nome}>
          {video.nome}
        </Text>
        <HStack gap={1} fontSize="10px" color="fg.subtle">
          <CalendarClock size={11} />
          <Text>{formatarDataExibicao(video.dataCaptura)}</Text>
        </HStack>
      </VStack>
    </VStack>
  )
})
