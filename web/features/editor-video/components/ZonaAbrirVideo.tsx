import type { MediaItem } from '@/features/downloads-video/types'
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Image,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  CalendarClock,
  Crop,
  Film,
  FolderOpen,
  Scissors,
  SlidersHorizontal,
  UploadCloud,
} from 'lucide-react'
import { type DragEvent, memo, useState } from 'react'
import { montarUrlThumbnailVideo } from '../api'
import { useVideosBibliotecaEditor } from '../hooks/useBibliotecaVideosEditor'
import { formatarTempoCurto } from '../utils/tempoVideo'

export interface ZonaAbrirVideoProps {
  carregandoMidia: boolean
  onEscolherArquivo: () => void
  onSoltarArquivo: (arquivo: File) => void
  onAbrirBiblioteca: () => void
  onSelecionarMidiaRecente: (midia: MediaItem) => void
}

const FUNDO_GRADE_ESTUDIO =
  'radial-gradient(circle, color-mix(in srgb, var(--chakra-colors-fg) 10%, transparent) 1px, transparent 1px) 0 0 / 22px 22px'

const CAPACIDADES_CHIPS = [
  { rotulo: 'Cortar e picotar', icone: Scissors, cor: 'cirqueira.orange.400' },
  { rotulo: 'Cor, filtros e vinheta', icone: SlidersHorizontal, cor: 'cirqueira.purple.400' },
  { rotulo: 'Recorte 9:16 / 16:9 / 1:1', icone: Crop, cor: 'cirqueira.cyan.400' },
  { rotulo: 'Horário e Google Fotos', icone: CalendarClock, cor: 'cirqueira.blue.400' },
]

export const ZonaAbrirVideo = memo(function ZonaAbrirVideo({
  carregandoMidia,
  onEscolherArquivo,
  onSoltarArquivo,
  onAbrirBiblioteca,
  onSelecionarMidiaRecente,
}: ZonaAbrirVideoProps) {
  const [arrastando, setArrastando] = useState(false)
  const { data: videosRecentes = [] } = useVideosBibliotecaEditor('', true)
  const recentesExibidos = videosRecentes.slice(0, 6)

  function aoArrastarSobre(evento: DragEvent) {
    evento.preventDefault()
    if (!arrastando) setArrastando(true)
  }

  function aoSairArraste(evento: DragEvent) {
    evento.preventDefault()
    if (evento.currentTarget.contains(evento.relatedTarget as Node | null)) return
    setArrastando(false)
  }

  function aoSoltar(evento: DragEvent) {
    evento.preventDefault()
    setArrastando(false)
    const arquivo = evento.dataTransfer.files?.[0]
    if (arquivo) onSoltarArquivo(arquivo)
  }

  function tituloDoItem(item: MediaItem): string {
    const meta = item.metadata as Record<string, unknown> | undefined
    if (typeof meta?.titulo === 'string' && meta.titulo.trim()) return meta.titulo
    if (typeof meta?.nome_original === 'string' && meta.nome_original.trim()) {
      return meta.nome_original
    }
    return item.caminhoLocal?.split('/').pop() ?? item.uuid.slice(0, 8)
  }

  function duracaoDoItem(item: MediaItem): number | null {
    const meta = item.metadata as Record<string, unknown> | undefined
    return typeof meta?.duracao === 'number' && Number.isFinite(meta.duracao) ? meta.duracao : null
  }

  return (
    <Flex
      flex={1}
      overflowY="auto"
      justify="center"
      align="flex-start"
      p={{ base: 4, md: 8 }}
      bg="bg.subtle"
      style={{ background: FUNDO_GRADE_ESTUDIO }}
    >
      <VStack w="full" maxW="4xl" gap={7} align="stretch" my="auto" py={2}>
        <Box
          position="relative"
          borderRadius="xl"
          borderWidth="1.5px"
          borderStyle={arrastando ? 'dashed' : 'solid'}
          borderColor={arrastando ? 'cirqueira.brand.400' : 'border.subtle'}
          bg="bg.panel"
          shadow="sm"
          p={{ base: 7, md: 10 }}
          transition="all 0.2s ease"
          onDragOver={aoArrastarSobre}
          onDragLeave={aoSairArraste}
          onDrop={aoSoltar}
        >
          {carregandoMidia ? (
            <VStack gap={3} py={10}>
              <Spinner size="lg" color="cirqueira.brand.400" />
              <Text fontSize="sm" color="fg.muted">
                Preparando vídeo para edição...
              </Text>
            </VStack>
          ) : (
            <VStack gap={6} textAlign="center">
              <Center
                boxSize={14}
                borderRadius="xl"
                bg={arrastando ? 'cirqueira.brand.500/20' : 'cirqueira.orange.500/14'}
                color={arrastando ? 'cirqueira.brand.400' : 'cirqueira.orange.400'}
                borderWidth="1px"
                borderColor={arrastando ? 'cirqueira.brand.500/40' : 'cirqueira.orange.500/25'}
                transition="transform 0.2s ease"
                transform={arrastando ? 'scale(1.06)' : 'scale(1)'}
              >
                <Film size={28} strokeWidth={1.8} />
              </Center>

              <VStack gap={1.5}>
                <Heading
                  as="h1"
                  size={{ base: 'xl', md: '2xl' }}
                  fontWeight="bold"
                  letterSpacing="tight"
                >
                  {arrastando ? 'Solte o vídeo para abrir no estúdio' : 'Editor de Vídeo'}
                </Heading>
                <Text fontSize="sm" color="fg.muted" maxW="lg">
                  Arraste um vídeo de até 10 GB para cá. A prévia abre instantaneamente sem pesar no
                  navegador — o envio ao servidor só acontece quando você exportar.
                </Text>
              </VStack>

              <HStack gap={3} flexWrap="wrap" justify="center">
                <Button
                  size="md"
                  colorPalette="brand"
                  borderRadius="lg"
                  px={6}
                  onClick={onEscolherArquivo}
                >
                  <UploadCloud size={17} />
                  Abrir vídeo do dispositivo
                </Button>
                <Button
                  size="md"
                  variant="outline"
                  borderRadius="lg"
                  px={5}
                  onClick={onAbrirBiblioteca}
                >
                  <FolderOpen size={17} />
                  Escolher da biblioteca
                </Button>
              </HStack>

              <HStack
                gap={2}
                flexWrap="wrap"
                justify="center"
                pt={2}
                borderTopWidth="1px"
                borderColor="border.subtle"
                w="full"
              >
                {CAPACIDADES_CHIPS.map((item) => {
                  const Icone = item.icone
                  return (
                    <HStack
                      key={item.rotulo}
                      gap={1.5}
                      px={3}
                      py={1.5}
                      borderRadius="full"
                      bg="bg.muted"
                      fontSize="xs"
                      color="fg.muted"
                    >
                      <Box color={item.cor} display="inline-flex">
                        <Icone size={13} />
                      </Box>
                      <Text as="span">{item.rotulo}</Text>
                    </HStack>
                  )
                })}
              </HStack>
            </VStack>
          )}
        </Box>

        {recentesExibidos.length > 0 && !carregandoMidia && (
          <VStack gap={3} align="stretch">
            <HStack justify="space-between" align="center">
              <Text
                fontSize="xs"
                fontWeight="semibold"
                textTransform="uppercase"
                letterSpacing="wider"
                color="fg.subtle"
              >
                Abrir rapidamente da sua biblioteca
              </Text>
              <Button size="xs" variant="ghost" borderRadius="lg" onClick={onAbrirBiblioteca}>
                Ver todos
              </Button>
            </HStack>

            <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={3}>
              {recentesExibidos.map((item) => {
                const duracao = duracaoDoItem(item)
                return (
                  <Box
                    key={item.uuid}
                    as="button"
                    textAlign="left"
                    borderRadius="xl"
                    overflow="hidden"
                    borderWidth="1px"
                    borderColor="border.subtle"
                    bg="bg.panel"
                    cursor="pointer"
                    transition="all 0.16s ease"
                    _hover={{
                      borderColor: 'cirqueira.brand.400',
                      transform: 'translateY(-2px)',
                      shadow: 'md',
                    }}
                    onClick={() => onSelecionarMidiaRecente(item)}
                  >
                    <Box position="relative" aspectRatio="16 / 10" bg="cirqueira.grey.950">
                      <Image
                        src={montarUrlThumbnailVideo(item.uuid)}
                        alt={tituloDoItem(item)}
                        w="full"
                        h="full"
                        objectFit="cover"
                      />
                      {duracao !== null && (
                        <Badge
                          position="absolute"
                          bottom={1.5}
                          right={1.5}
                          size="xs"
                          bg="cirqueira.grey.950/85"
                          color="cirqueira.grey.50"
                          borderRadius="md"
                        >
                          {formatarTempoCurto(duracao)}
                        </Badge>
                      )}
                    </Box>
                    <Box px={2.5} py={2}>
                      <Text fontSize="11px" fontWeight="medium" color="fg" lineClamp={1}>
                        {tituloDoItem(item)}
                      </Text>
                    </Box>
                  </Box>
                )
              })}
            </SimpleGrid>
          </VStack>
        )}
      </VStack>
    </Flex>
  )
})
