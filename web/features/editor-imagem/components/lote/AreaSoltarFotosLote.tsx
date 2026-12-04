import { Box, Button, HStack, Text, VStack } from '@chakra-ui/react'
import { FolderOpen, ImagePlus, Images } from 'lucide-react'
import { memo } from 'react'
import { LIMITE_FOTOS_LOTE } from '../../utils/loteImagens'

export interface AreaSoltarFotosLoteProps {
  arrastando: boolean
  onEscolherArquivos: () => void
  onEscolherPasta: () => void
}

export const AreaSoltarFotosLote = memo(function AreaSoltarFotosLote({
  arrastando,
  onEscolherArquivos,
  onEscolherPasta,
}: AreaSoltarFotosLoteProps) {
  return (
    <VStack h="full" justify="center" p={{ base: 4, md: 8 }}>
      <VStack
        gap={5}
        w="full"
        maxW="560px"
        py={{ base: 10, md: 14 }}
        px={6}
        borderRadius="2xl"
        borderWidth="2px"
        borderStyle="dashed"
        borderColor={arrastando ? 'cirqueira.brand.500' : 'border'}
        bg={arrastando ? 'cirqueira.brand.500/8' : 'bg.panel'}
        transition="all 0.15s ease"
        textAlign="center"
      >
        <Box p={4} borderRadius="2xl" bg="cirqueira.rose.400/12" color="cirqueira.rose.400">
          <Images size={34} />
        </Box>
        <VStack gap={1.5}>
          <Text fontSize="lg" fontWeight="semibold">
            Solte as fotos aqui
          </Text>
          <Text fontSize="sm" color="fg.muted" maxW="420px">
            Arraste fotos ou pastas inteiras, ou cole com Ctrl+V. Vídeos e outros arquivos ficam de
            fora sozinhos. Até {LIMITE_FOTOS_LOTE.toLocaleString('pt-BR')} fotos por vez.
          </Text>
        </VStack>
        <HStack gap={2} flexWrap="wrap" justify="center">
          <Button colorPalette="brand" borderRadius="lg" onClick={onEscolherArquivos}>
            <ImagePlus size={16} />
            Escolher fotos
          </Button>
          <Button variant="outline" borderRadius="lg" onClick={onEscolherPasta}>
            <FolderOpen size={16} />
            Escolher pasta
          </Button>
        </HStack>
        <Text fontSize="xs" color="fg.subtle" maxW="420px">
          Cada foto mantém a data de origem (da câmera, do nome do arquivo ou da modificação). Dá
          para mudar depois, uma por uma ou todas de uma vez.
        </Text>
      </VStack>
    </VStack>
  )
})
