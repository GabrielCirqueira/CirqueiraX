import { Badge, Box, Button, Card, HStack, NativeSelect, Text, VStack } from '@chakra-ui/react'
import {
  FileImage,
  FileVideo,
  FolderOpen,
  FolderPlus,
  ImagePlus,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { type ChangeEvent, type DragEvent, memo, useRef, useState } from 'react'
import { lerArquivosDoDrop } from '../utils/arquivosUpload'

export interface DropzoneUploadProps {
  categorias: Array<{ uuid: string; nome: string }>
  categoriaPadraoId: string | null
  temItensNaFila: boolean
  podeCategorizar?: boolean
  onSetCategoriaPadraoId: (id: string | null) => void
  onAplicarCategoriaParaSemCategoria: (categoriaId: string) => void
  onAdicionarArquivos: (files: FileList | File[]) => void
}

const FORMATOS_IMAGEM = ['PNG', 'JPG', 'WEBP', 'GIF', 'HEIC']
const FORMATOS_VIDEO = ['MP4', 'MOV', 'MKV', 'WEBM', 'AVI']

export const DropzoneUpload = memo(function DropzoneUpload({
  categorias,
  categoriaPadraoId,
  temItensNaFila,
  podeCategorizar = true,
  onSetCategoriaPadraoId,
  onAplicarCategoriaParaSemCategoria,
  onAdicionarArquivos,
}: DropzoneUploadProps) {
  const [arrastando, setArrastando] = useState(false)
  const [lendoPasta, setLendoPasta] = useState(false)
  const inputArquivosRef = useRef<HTMLInputElement>(null)
  const inputPastaRef = useRef<HTMLInputElement>(null)

  const aoArrastar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!arrastando) setArrastando(true)
  }

  const aoSair = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setArrastando(false)
  }

  const aoSoltar = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setArrastando(false)
    setLendoPasta(true)
    try {
      const arquivos = await lerArquivosDoDrop(e.dataTransfer)
      if (arquivos.length > 0) onAdicionarArquivos(arquivos)
    } finally {
      setLendoPasta(false)
    }
  }

  const aoEscolher = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAdicionarArquivos(Array.from(e.target.files))
    }
    e.target.value = ''
  }

  return (
    <Card.Root
      onDragOver={aoArrastar}
      onDragLeave={aoSair}
      onDrop={aoSoltar}
      w="full"
      borderRadius="8px"
      borderWidth="2px"
      borderStyle="dashed"
      p={{ base: 5, sm: 7, md: 8 }}
      textAlign="center"
      transition="all 0.2s"
      shadow="none"
      borderColor={arrastando ? 'cirqueira.brand.500' : 'border.subtle'}
      bg={arrastando ? 'cirqueira.brand.500/10' : 'bg.panel'}
    >
      <Card.Body display="flex" flexDirection="column" alignItems="center" gap={4} p={0}>
        <input
          ref={inputArquivosRef}
          type="file"
          multiple
          accept="image/*,video/*,.heic,.heif,.mkv"
          onChange={aoEscolher}
          hidden
        />
        <input
          ref={(elemento) => {
            inputPastaRef.current = elemento
            elemento?.setAttribute('webkitdirectory', '')
          }}
          type="file"
          multiple
          onChange={aoEscolher}
          hidden
        />

        <Box p={3.5} borderRadius="8px" bg="cirqueira.brand.500/15" color="cirqueira.brand.400">
          <UploadCloud size={40} strokeWidth={2.2} />
        </Box>

        <VStack gap={1} maxW="lg">
          <Text as="h3" fontSize={{ base: 'md', md: 'xl' }} fontWeight="black" color="fg">
            {lendoPasta
              ? 'Lendo os arquivos da pasta...'
              : arrastando
                ? 'Solte para colocar na fila'
                : 'Arraste fotos, vídeos ou pastas inteiras'}
          </Text>
          <Text fontSize={{ base: 'xs', sm: 'sm' }} color="fg.subtle">
            Vídeos de até 10 GB. O envio vai em pedaços e continua sozinho se a internet oscilar.
            Também dá para colar com Ctrl+V.
          </Text>
        </VStack>

        <HStack gap={2} flexWrap="wrap" justify="center">
          <Button
            size="sm"
            colorPalette="brand"
            borderRadius="full"
            onClick={() => inputArquivosRef.current?.click()}
          >
            <ImagePlus size={15} />
            Escolher arquivos
          </Button>
          <Button
            size="sm"
            variant="outline"
            borderRadius="full"
            onClick={() => inputPastaRef.current?.click()}
          >
            <FolderOpen size={15} />
            Escolher pasta
          </Button>
        </HStack>

        <HStack gap={2} flexWrap="wrap" justify="center">
          <HStack
            gap={1}
            px={2}
            py={0.5}
            borderRadius="8px"
            bg="bg.muted"
            borderWidth="1px"
            borderColor="border.subtle"
          >
            <FileImage size={12} />
            <Text as="span" fontSize="11px" color="fg.subtle">
              {FORMATOS_IMAGEM.join(', ')}
            </Text>
          </HStack>
          <HStack
            gap={1}
            px={2}
            py={0.5}
            borderRadius="8px"
            bg="bg.muted"
            borderWidth="1px"
            borderColor="border.subtle"
          >
            <FileVideo size={12} />
            <Text as="span" fontSize="11px" color="fg.subtle">
              {FORMATOS_VIDEO.join(', ')}
            </Text>
          </HStack>
          <Badge variant="subtle" colorPalette="brand" size="xs">
            <Sparkles size={11} />
            Ctrl + V
          </Badge>
        </HStack>

        {podeCategorizar && (
          <HStack
            gap={2.5}
            flexWrap="wrap"
            justify="center"
            p={2.5}
            px={4}
            borderRadius="8px"
            bg="bg.muted"
            borderWidth="1px"
            borderColor="border.subtle"
          >
            <Box color="cirqueira.brand.400" display="inline-flex">
              <FolderPlus size={16} />
            </Box>
            <Text as="span" fontSize="xs" fontWeight="semibold" color="fg.subtle">
              Categoria dos novos arquivos:
            </Text>
            <NativeSelect.Root size="sm" w={{ base: '190px', sm: '230px' }}>
              <NativeSelect.Field
                value={categoriaPadraoId ?? ''}
                onChange={(e) => {
                  const novoId = e.target.value || null
                  onSetCategoriaPadraoId(novoId)
                  if (novoId && temItensNaFila) onAplicarCategoriaParaSemCategoria(novoId)
                }}
                bg="bg.panel"
                borderColor="border.subtle"
                borderRadius="8px"
                fontSize="xs"
                h={7}
              >
                <option value="">Nenhuma (decidir depois)</option>
                {categorias.map((cat) => (
                  <option key={cat.uuid} value={cat.uuid}>
                    {cat.nome}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </HStack>
        )}
      </Card.Body>
    </Card.Root>
  )
})
