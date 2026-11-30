import type { MediaItem } from '@/features/downloads-video/types'
import { useDebounce } from '@/shared/hooks'
import {
  Badge,
  Box,
  Button,
  Center,
  Dialog,
  HStack,
  IconButton,
  Image,
  Input,
  Portal,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Download, Film, FolderOpen, History, Pencil, Search, Trash2 } from 'lucide-react'
import { memo, useState } from 'react'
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

export interface ModalEscolherMidiaVideoProps {
  aberto: boolean
  onFechar: () => void
  onSelecionar: (midia: MediaItem) => void
  onSelecionarProjeto: (projeto: ProjetoEditorVideoResumo) => void
}

type AbaModalBiblioteca = 'editados' | 'downloads'

export const ModalEscolherMidiaVideo = memo(function ModalEscolherMidiaVideo({
  aberto,
  onFechar,
  onSelecionar,
  onSelecionarProjeto,
}: ModalEscolherMidiaVideoProps) {
  const [aba, setAba] = useState<AbaModalBiblioteca>('editados')
  const [busca, setBusca] = useState('')
  const buscaDebounced = useDebounce(busca, 300)
  const { data: projetos = [], isLoading: carregandoProjetos } = useProjetosEditorVideo(
    buscaDebounced,
    aberto && aba === 'editados'
  )
  const { data: videos = [], isLoading: carregandoDownloads } = useVideosBibliotecaEditor(
    buscaDebounced,
    aberto && aba === 'downloads'
  )
  const excluirProjeto = useExcluirProjetoEditorVideo()

  function extrairTitulo(item: MediaItem): string {
    const metadata = item.metadata as Record<string, unknown> | undefined
    if (typeof metadata?.titulo === 'string' && metadata.titulo.trim()) return metadata.titulo
    if (typeof metadata?.nome_original === 'string' && metadata.nome_original.trim()) {
      return metadata.nome_original
    }
    return item.caminhoLocal?.split('/').pop() ?? item.uuid.slice(0, 8)
  }

  function extrairDuracao(item: MediaItem): number | null {
    const metadata = item.metadata as Record<string, unknown> | undefined
    const duracao = metadata?.duracao
    return typeof duracao === 'number' && Number.isFinite(duracao) ? duracao : null
  }

  function extrairTamanho(item: MediaItem): number | null {
    const metadata = item.metadata as Record<string, unknown> | undefined
    const tamanho = metadata?.tamanho_bytes
    return typeof tamanho === 'number' && Number.isFinite(tamanho) ? tamanho : null
  }

  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(evento) => !evento.open && onFechar()}
      placement="center"
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="xl"
            p={5}
            maxW="3xl"
          >
            <Dialog.Header p={0} mb={4}>
              <Dialog.Title fontSize="md" fontWeight="semibold">
                Meus vídeos editados e downloads
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body p={0}>
              <VStack gap={4} align="stretch">
                <HStack gap={2} flexWrap="wrap" justify="space-between">
                  <HStack
                    p={1}
                    borderRadius="xl"
                    bg="bg.canvas"
                    borderWidth="1px"
                    borderColor="border.subtle"
                    gap={1}
                  >
                    <Button
                      size="xs"
                      borderRadius="lg"
                      variant={aba === 'editados' ? 'solid' : 'ghost'}
                      colorPalette={aba === 'editados' ? 'brand' : undefined}
                      onClick={() => setAba('editados')}
                    >
                      <History size={13} />
                      Meus vídeos editados
                    </Button>
                    <Button
                      size="xs"
                      borderRadius="lg"
                      variant={aba === 'downloads' ? 'solid' : 'ghost'}
                      colorPalette={aba === 'downloads' ? 'brand' : undefined}
                      onClick={() => setAba('downloads')}
                    >
                      <FolderOpen size={13} />
                      Downloads da biblioteca
                    </Button>
                  </HStack>

                  <HStack
                    flex={1}
                    minW="200px"
                    px={3}
                    borderWidth="1px"
                    borderColor="border.subtle"
                    borderRadius="lg"
                    bg="bg.canvas"
                  >
                    <Search size={15} />
                    <Input
                      size="sm"
                      variant="flushed"
                      borderBottom="none"
                      placeholder={
                        aba === 'editados' ? 'Buscar vídeo editado...' : 'Buscar vídeo baixado...'
                      }
                      value={busca}
                      onChange={(evento) => setBusca(evento.target.value)}
                    />
                  </HStack>
                </HStack>

                {aba === 'editados' ? (
                  carregandoProjetos ? (
                    <Center py={12}>
                      <Spinner color="cirqueira.brand.400" />
                    </Center>
                  ) : projetos.length === 0 ? (
                    <Center py={12}>
                      <VStack gap={2} textAlign="center" maxW="md">
                        <History size={28} />
                        <Text fontSize="sm" color="fg.muted">
                          Nenhum vídeo editado encontrado. Projetos salvos e vídeos exportados
                          aparecem aqui separados dos downloads.
                        </Text>
                      </VStack>
                    </Center>
                  ) : (
                    <SimpleGrid
                      columns={{ base: 1, sm: 2, md: 3 }}
                      gap={3}
                      maxH="420px"
                      overflowY="auto"
                      pr={1}
                    >
                      {projetos.map((projeto) => {
                        const primeiraSaida = projeto.arquivosSaida[0]
                        return (
                          <Box
                            key={projeto.uuid}
                            borderRadius="xl"
                            overflow="hidden"
                            borderWidth="1px"
                            borderColor="border.subtle"
                            bg="bg.canvas"
                            transition="all 0.15s ease"
                            _hover={{ borderColor: 'cirqueira.brand.400' }}
                          >
                            <Box
                              as="button"
                              w="full"
                              display="block"
                              position="relative"
                              aspectRatio="16 / 9"
                              bg="cirqueira.grey.950"
                              cursor="pointer"
                              onClick={() => {
                                onSelecionarProjeto(projeto)
                                onFechar()
                              }}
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
                                bottom={2}
                                right={2}
                                size="xs"
                                bg="cirqueira.grey.950/85"
                                color="cirqueira.grey.50"
                                borderRadius="md"
                              >
                                {formatarTempoCurto(projeto.duracaoFinalSegundos)}
                              </Badge>
                            </Box>
                            <VStack gap={2} align="stretch" p={2.5}>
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
                                  onClick={() => {
                                    onSelecionarProjeto(projeto)
                                    onFechar()
                                  }}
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
                ) : carregandoDownloads ? (
                  <Center py={12}>
                    <Spinner color="cirqueira.brand.400" />
                  </Center>
                ) : videos.length === 0 ? (
                  <Center py={12}>
                    <VStack gap={2}>
                      <Film size={28} />
                      <Text fontSize="sm" color="fg.muted">
                        Nenhum vídeo baixado encontrado na sua biblioteca.
                      </Text>
                    </VStack>
                  </Center>
                ) : (
                  <SimpleGrid
                    columns={{ base: 1, sm: 2, md: 3 }}
                    gap={3}
                    maxH="420px"
                    overflowY="auto"
                    pr={1}
                  >
                    {videos.map((item) => {
                      const duracao = extrairDuracao(item)
                      const tamanho = extrairTamanho(item)
                      return (
                        <Box
                          key={item.uuid}
                          as="button"
                          textAlign="left"
                          borderRadius="xl"
                          overflow="hidden"
                          borderWidth="1px"
                          borderColor="border.subtle"
                          bg="bg.canvas"
                          cursor="pointer"
                          transition="all 0.15s ease"
                          _hover={{
                            borderColor: 'cirqueira.brand.400',
                            transform: 'translateY(-1px)',
                          }}
                          onClick={() => {
                            onSelecionar(item)
                            onFechar()
                          }}
                        >
                          <Box position="relative" aspectRatio="16 / 9" bg="cirqueira.grey.950">
                            <Image
                              src={montarUrlThumbnailVideo(item.uuid)}
                              alt={extrairTitulo(item)}
                              w="full"
                              h="full"
                              objectFit="cover"
                            />
                            {duracao !== null && (
                              <Badge
                                position="absolute"
                                bottom={2}
                                right={2}
                                size="xs"
                                bg="cirqueira.grey.950/85"
                                color="cirqueira.grey.50"
                                borderRadius="md"
                              >
                                {formatarTempoCurto(duracao)}
                              </Badge>
                            )}
                          </Box>
                          <VStack gap={1} align="start" p={2.5}>
                            <Text fontSize="xs" fontWeight="semibold" color="fg" lineClamp={1}>
                              {extrairTitulo(item)}
                            </Text>
                            <HStack gap={2} fontSize="11px" color="fg.subtle">
                              {tamanho !== null && <Text>{formatarTamanhoArquivo(tamanho)}</Text>}
                              <Text>{item.origem}</Text>
                            </HStack>
                          </VStack>
                        </Box>
                      )
                    })}
                  </SimpleGrid>
                )}

                <HStack justify="flex-end" pt={2} borderTopWidth="1px" borderColor="border.subtle">
                  <Button size="sm" variant="ghost" borderRadius="lg" onClick={onFechar}>
                    Fechar
                  </Button>
                </HStack>
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
