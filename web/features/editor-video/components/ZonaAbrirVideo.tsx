import {
  Badge,
  Box,
  Button,
  Center,
  HStack,
  Heading,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  CalendarClock,
  Film,
  FolderOpen,
  Scissors,
  SlidersHorizontal,
  UploadCloud,
} from 'lucide-react'
import { type DragEvent, memo, useState } from 'react'

export interface ZonaAbrirVideoProps {
  carregandoMidia: boolean
  onEscolherArquivo: () => void
  onSoltarArquivo: (arquivo: File) => void
  onAbrirBiblioteca: () => void
}

const RECURSOS_DESTAQUE = [
  {
    titulo: 'Cortar e picotar',
    descricao: 'Remova partes do meio em 1 vídeo só ou exporte vários clipes separados.',
    icone: Scissors,
    cor: 'cirqueira.orange.400',
    fundo: 'cirqueira.orange.500/12',
  },
  {
    titulo: 'Cor e ajustes ao vivo',
    descricao: 'Brilho, contraste, saturação, exposição, presets, giro e volume na prévia.',
    icone: SlidersHorizontal,
    cor: 'cirqueira.purple.400',
    fundo: 'cirqueira.purple.500/12',
  },
  {
    titulo: 'Horário e Google Fotos',
    descricao: 'Defina data e hora exatas e envie direto para o álbum e pasta certa.',
    icone: CalendarClock,
    cor: 'cirqueira.blue.400',
    fundo: 'cirqueira.blue.500/12',
  },
]

export const ZonaAbrirVideo = memo(function ZonaAbrirVideo({
  carregandoMidia,
  onEscolherArquivo,
  onSoltarArquivo,
  onAbrirBiblioteca,
}: ZonaAbrirVideoProps) {
  const [arrastando, setArrastando] = useState(false)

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

  return (
    <Center flex={1} p={{ base: 4, md: 8 }} overflowY="auto">
      <VStack w="full" maxW="4xl" gap={6} align="stretch">
        <VStack gap={2} textAlign="center">
          <Badge size="sm" variant="subtle" colorPalette="orange" px={3} py={1}>
            <Film size={13} />
            Estúdio de Vídeo
          </Badge>
          <Heading
            as="h1"
            size={{ base: '2xl', md: '3xl' }}
            fontWeight="bold"
            letterSpacing="tight"
          >
            Edite, corte e publique vídeos grandes
          </Heading>
          <Text fontSize="sm" color="fg.muted" maxW="xl">
            Envie vídeos de até 10 GB ou abra um vídeo já salvo no CirqueiraX. A prévia abre na hora
            no navegador e a renderização roda em segundo plano no servidor.
          </Text>
        </VStack>

        <Box
          position="relative"
          borderRadius="xl"
          borderWidth="2px"
          borderStyle="dashed"
          borderColor={arrastando ? 'cirqueira.brand.400' : 'border.subtle'}
          bg={arrastando ? 'cirqueira.brand.500/8' : 'bg.panel'}
          p={{ base: 8, md: 12 }}
          transition="all 0.2s ease"
          onDragOver={aoArrastarSobre}
          onDragLeave={aoSairArraste}
          onDrop={aoSoltar}
        >
          {carregandoMidia ? (
            <VStack gap={3} py={8}>
              <Spinner size="lg" color="cirqueira.brand.400" />
              <Text fontSize="sm" color="fg.muted">
                Carregando vídeo da biblioteca...
              </Text>
            </VStack>
          ) : (
            <VStack gap={5} textAlign="center">
              <Center
                boxSize={16}
                borderRadius="xl"
                bg={arrastando ? 'cirqueira.brand.500/20' : 'cirqueira.orange.500/15'}
                color={arrastando ? 'cirqueira.brand.400' : 'cirqueira.orange.400'}
                transition="transform 0.2s ease"
                transform={arrastando ? 'scale(1.06)' : 'scale(1)'}
              >
                <UploadCloud size={32} strokeWidth={1.8} />
              </Center>

              <VStack gap={1.5}>
                <Text fontSize="lg" fontWeight="semibold" color="fg">
                  {arrastando
                    ? 'Solte o vídeo para abrir no editor'
                    : 'Arraste um vídeo para começar'}
                </Text>
                <Text fontSize="xs" color="fg.subtle">
                  Suporta MP4, MOV, WebM, MKV, AVI e 3GP até 10 GB · Saída em MP4 (H.264 + AAC)
                </Text>
              </VStack>

              <HStack gap={3} flexWrap="wrap" justify="center" pt={1}>
                <Button
                  size="md"
                  colorPalette="brand"
                  borderRadius="lg"
                  px={6}
                  onClick={onEscolherArquivo}
                >
                  <UploadCloud size={17} />
                  Escolher vídeo do dispositivo
                </Button>
                <Button
                  size="md"
                  variant="outline"
                  borderRadius="lg"
                  px={5}
                  onClick={onAbrirBiblioteca}
                >
                  <FolderOpen size={17} />
                  Abrir vídeo da biblioteca
                </Button>
              </HStack>
            </VStack>
          )}
        </Box>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
          {RECURSOS_DESTAQUE.map((item) => {
            const Icone = item.icone
            return (
              <Box
                key={item.titulo}
                p={4}
                borderRadius="xl"
                bg="bg.panel"
                borderWidth="1px"
                borderColor="border.subtle"
              >
                <HStack gap={3} align="start">
                  <Center
                    boxSize={9}
                    borderRadius="lg"
                    bg={item.fundo}
                    color={item.cor}
                    flexShrink={0}
                  >
                    <Icone size={18} />
                  </Center>
                  <VStack gap={0.5} align="start">
                    <Text fontSize="sm" fontWeight="semibold" color="fg">
                      {item.titulo}
                    </Text>
                    <Text fontSize="xs" color="fg.muted" lineHeight="1.5">
                      {item.descricao}
                    </Text>
                  </VStack>
                </HStack>
              </Box>
            )
          })}
        </SimpleGrid>
      </VStack>
    </Center>
  )
})
