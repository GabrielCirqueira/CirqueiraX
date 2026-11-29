import type { MediaItem } from '@/features/downloads-video/types'
import { useDebounce } from '@/shared/hooks'
import {
  Badge,
  Box,
  Button,
  Center,
  Dialog,
  HStack,
  Image,
  Input,
  Portal,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Film, Search } from 'lucide-react'
import { memo, useState } from 'react'
import { montarUrlThumbnailVideo } from '../api'
import { useVideosBibliotecaEditor } from '../hooks/useBibliotecaVideosEditor'
import { formatarTamanhoArquivo, formatarTempoCurto } from '../utils/tempoVideo'

export interface ModalEscolherMidiaVideoProps {
  aberto: boolean
  onFechar: () => void
  onSelecionar: (midia: MediaItem) => void
}

export const ModalEscolherMidiaVideo = memo(function ModalEscolherMidiaVideo({
  aberto,
  onFechar,
  onSelecionar,
}: ModalEscolherMidiaVideoProps) {
  const [busca, setBusca] = useState('')
  const buscaDebounced = useDebounce(busca, 300)
  const { data: videos = [], isLoading } = useVideosBibliotecaEditor(buscaDebounced, aberto)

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
                Abrir vídeo da biblioteca
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body p={0}>
              <VStack gap={4} align="stretch">
                <HStack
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
                    placeholder="Buscar por nome do arquivo ou título..."
                    value={busca}
                    onChange={(evento) => setBusca(evento.target.value)}
                  />
                </HStack>

                {isLoading ? (
                  <Center py={12}>
                    <Spinner color="cirqueira.brand.400" />
                  </Center>
                ) : videos.length === 0 ? (
                  <Center py={12}>
                    <VStack gap={2}>
                      <Film size={28} />
                      <Text fontSize="sm" color="fg.muted">
                        Nenhum vídeo encontrado na sua biblioteca.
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
