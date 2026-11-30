import type { MediaItem } from '@/features/downloads-video/types'
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  IconButton,
  Image,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  CalendarClock,
  Crop,
  Download,
  Film,
  FolderOpen,
  History,
  Pencil,
  Scissors,
  SlidersHorizontal,
  Trash2,
  Type,
  UploadCloud,
} from 'lucide-react'
import { type DragEvent, memo, useState } from 'react'
import {
  montarUrlDownloadSaidaProjeto,
  montarUrlMiniaturaProjetoVideo,
  montarUrlThumbnailVideo,
} from '../api'
import {
  useExcluirProjetoEditorVideo,
  useProjetosEditorVideo,
  useVideosBibliotecaEditor,
} from '../hooks/useBibliotecaVideosEditor'
import type { ProjetoEditorVideoResumo } from '../types'
import { formatarTamanhoArquivo, formatarTempoCurto } from '../utils/tempoVideo'

export interface ZonaAbrirVideoProps {
  carregandoMidia: boolean
  onEscolherArquivo: () => void
  onSoltarArquivo: (arquivo: File) => void
  onAbrirBiblioteca: () => void
  onSelecionarMidiaRecente: (midia: MediaItem) => void
  onSelecionarProjeto: (projeto: ProjetoEditorVideoResumo) => void
}

type AbaGaleriaInicial = 'editados' | 'downloads'

const FUNDO_GRADE_ESTUDIO =
  'radial-gradient(circle, color-mix(in srgb, var(--chakra-colors-fg) 10%, transparent) 1px, transparent 1px) 0 0 / 22px 22px'

const CAPACIDADES_CHIPS = [
  { rotulo: 'Cortar, picotar e reordenar', icone: Scissors, cor: 'cirqueira.orange.400' },
  { rotulo: '12 presets, cor e desfoque', icone: SlidersHorizontal, cor: 'cirqueira.purple.400' },
  { rotulo: 'Recorte, giro e zoom', icone: Crop, cor: 'cirqueira.cyan.400' },
  { rotulo: 'Texto e legenda no vídeo', icone: Type, cor: 'cirqueira.green.400' },
  { rotulo: 'Baixar direto ou Google Fotos', icone: CalendarClock, cor: 'cirqueira.blue.400' },
]

export const ZonaAbrirVideo = memo(function ZonaAbrirVideo({
  carregandoMidia,
  onEscolherArquivo,
  onSoltarArquivo,
  onAbrirBiblioteca,
  onSelecionarMidiaRecente,
  onSelecionarProjeto,
}: ZonaAbrirVideoProps) {
  const [arrastando, setArrastando] = useState(false)
  const [abaGaleria, setAbaGaleria] = useState<AbaGaleriaInicial>('editados')
  const { data: projetosEditados = [], isLoading: carregandoProjetos } = useProjetosEditorVideo(
    '',
    true
  )
  const { data: videosDownloads = [] } = useVideosBibliotecaEditor('', true)
  const excluirProjeto = useExcluirProjetoEditorVideo()

  const downloadsExibidos = videosDownloads.slice(0, 6)
  const editadosExibidos = projetosEditados.slice(0, 8)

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
      <VStack w="full" maxW="5xl" gap={7} align="stretch" my="auto" py={2}>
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
                Preparando vídeo e restaurando configurações...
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
                  Envie um vídeo de até 10 GB ou abra um projeto salvo. Você pode editar e baixar
                  direto em MP4 sem precisar escolher categoria — tudo fica salvo para reeditar
                  depois.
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
                  Editados e Downloads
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

        {!carregandoMidia && (
          <VStack gap={4} align="stretch">
            <HStack justify="space-between" align="center" flexWrap="wrap" gap={2}>
              <HStack
                p={1}
                borderRadius="xl"
                bg="bg.panel"
                borderWidth="1px"
                borderColor="border.subtle"
                gap={1}
              >
                <Button
                  size="xs"
                  borderRadius="lg"
                  variant={abaGaleria === 'editados' ? 'solid' : 'ghost'}
                  colorPalette={abaGaleria === 'editados' ? 'brand' : undefined}
                  onClick={() => setAbaGaleria('editados')}
                >
                  <History size={13} />
                  Meus vídeos editados ({projetosEditados.length})
                </Button>
                <Button
                  size="xs"
                  borderRadius="lg"
                  variant={abaGaleria === 'downloads' ? 'solid' : 'ghost'}
                  colorPalette={abaGaleria === 'downloads' ? 'brand' : undefined}
                  onClick={() => setAbaGaleria('downloads')}
                >
                  <FolderOpen size={13} />
                  Downloads da biblioteca ({videosDownloads.length})
                </Button>
              </HStack>

              <Button size="xs" variant="ghost" borderRadius="lg" onClick={onAbrirBiblioteca}>
                Ver todos
              </Button>
            </HStack>

            {abaGaleria === 'editados' ? (
              carregandoProjetos ? (
                <Center py={8}>
                  <Spinner size="sm" color="cirqueira.brand.400" />
                </Center>
              ) : editadosExibidos.length === 0 ? (
                <Box
                  p={6}
                  borderRadius="xl"
                  borderWidth="1px"
                  borderColor="border.subtle"
                  bg="bg.panel"
                  textAlign="center"
                >
                  <Text fontSize="sm" color="fg.muted">
                    Nenhum vídeo editado ainda. Assim que você salvar um projeto ou exportar um
                    vídeo, ele aparecerá aqui separado dos seus downloads com todas as configurações
                    salvas.
                  </Text>
                </Box>
              ) : (
                <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap={3}>
                  {editadosExibidos.map((projeto) => {
                    const primeiraSaida = projeto.arquivosSaida[0]
                    return (
                      <Box
                        key={projeto.uuid}
                        borderRadius="xl"
                        overflow="hidden"
                        borderWidth="1px"
                        borderColor="border.subtle"
                        bg="bg.panel"
                        transition="all 0.16s ease"
                        _hover={{
                          borderColor: 'cirqueira.brand.400',
                          shadow: 'md',
                        }}
                      >
                        <Box
                          as="button"
                          w="full"
                          display="block"
                          position="relative"
                          aspectRatio="16 / 10"
                          bg="cirqueira.grey.950"
                          cursor="pointer"
                          onClick={() => onSelecionarProjeto(projeto)}
                        >
                          {projeto.temMiniatura ? (
                            <Image
                              src={montarUrlMiniaturaProjetoVideo(projeto.uuid)}
                              alt={projeto.titulo}
                              w="full"
                              h="full"
                              objectFit="cover"
                            />
                          ) : (
                            <Center w="full" h="full" color="cirqueira.grey.500">
                              <Film size={24} />
                            </Center>
                          )}
                          <Badge
                            position="absolute"
                            top={2}
                            left={2}
                            size="xs"
                            colorPalette={primeiraSaida ? 'green' : 'orange'}
                            borderRadius="md"
                          >
                            {primeiraSaida ? 'Editado' : 'Rascunho'}
                          </Badge>
                          <Badge
                            position="absolute"
                            bottom={1.5}
                            right={1.5}
                            size="xs"
                            bg="cirqueira.grey.950/85"
                            color="cirqueira.grey.50"
                            borderRadius="md"
                          >
                            {formatarTempoCurto(projeto.duracaoFinalSegundos)}
                          </Badge>
                        </Box>

                        <VStack gap={2} align="stretch" p={3}>
                          <VStack gap={0.5} align="start" minW={0}>
                            <Text fontSize="xs" fontWeight="semibold" color="fg" lineClamp={1}>
                              {projeto.titulo}
                            </Text>
                            <Text fontSize="11px" color="fg.subtle">
                              {projeto.totalTrechos}{' '}
                              {projeto.totalTrechos === 1 ? 'trecho' : 'trechos'}
                              {primeiraSaida && primeiraSaida.tamanhoBytes > 0
                                ? ` · ${formatarTamanhoArquivo(primeiraSaida.tamanhoBytes)}`
                                : ''}
                            </Text>
                          </VStack>

                          <HStack gap={1.5}>
                            <Button
                              flex={1}
                              size="xs"
                              colorPalette="brand"
                              variant="subtle"
                              borderRadius="lg"
                              onClick={() => onSelecionarProjeto(projeto)}
                            >
                              <Pencil size={12} />
                              Reeditar
                            </Button>
                            {primeiraSaida && (
                              <Button
                                asChild
                                size="xs"
                                variant="outline"
                                borderRadius="lg"
                                title="Baixar MP4 editado"
                              >
                                <a
                                  href={montarUrlDownloadSaidaProjeto(
                                    projeto.uuid,
                                    primeiraSaida.indice
                                  )}
                                  download={primeiraSaida.nomeArquivo}
                                >
                                  <Download size={12} />
                                </a>
                              </Button>
                            )}
                            <IconButton
                              aria-label="Excluir projeto"
                              size="xs"
                              variant="ghost"
                              colorPalette="red"
                              borderRadius="lg"
                              disabled={excluirProjeto.isPending}
                              onClick={() => excluirProjeto.mutate(projeto.uuid)}
                            >
                              <Trash2 size={12} />
                            </IconButton>
                          </HStack>
                        </VStack>
                      </Box>
                    )
                  })}
                </SimpleGrid>
              )
            ) : downloadsExibidos.length === 0 ? (
              <Box
                p={6}
                borderRadius="xl"
                borderWidth="1px"
                borderColor="border.subtle"
                bg="bg.panel"
                textAlign="center"
              >
                <Text fontSize="sm" color="fg.muted">
                  Nenhum vídeo baixado encontrado na sua biblioteca.
                </Text>
              </Box>
            ) : (
              <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={3}>
                {downloadsExibidos.map((item) => {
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
            )}
          </VStack>
        )}
      </VStack>
    </Flex>
  )
})
