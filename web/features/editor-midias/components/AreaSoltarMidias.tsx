import { LIMITE_FOTOS_LOTE } from '@/features/editor-imagem/utils/loteImagens'
import { ROTA_EDITOR_IMAGEM } from '@/features/editor-imagem/utils/rotaEditor'
import { Box, Button, HStack, Text, VStack } from '@chakra-ui/react'
import { FolderOpen, Layers, Shapes, Upload } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { LIMITE_VIDEOS_LOTE } from '../hooks/useLoteVideos'

export interface AreaSoltarMidiasProps {
  arrastando: boolean
  onEscolherArquivos: () => void
  onEscolherPasta: () => void
}

export const AreaSoltarMidias = memo(function AreaSoltarMidias({
  arrastando,
  onEscolherArquivos,
  onEscolherPasta,
}: AreaSoltarMidiasProps) {
  return (
    <VStack h="full" justify="center" p={{ base: 4, md: 8 }}>
      <VStack
        gap={5}
        w="full"
        maxW="580px"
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
          <Layers size={34} />
        </Box>
        <VStack gap={1.5}>
          <Text fontSize="lg" fontWeight="semibold">
            Solte fotos e vídeos aqui
          </Text>
          <Text fontSize="sm" color="fg.muted" maxW="440px">
            Arraste arquivos ou pastas, ou cole com Ctrl+V. Até{' '}
            {LIMITE_FOTOS_LOTE.toLocaleString('pt-BR')} fotos e {LIMITE_VIDEOS_LOTE} vídeos por vez.
            Aplique o mesmo filtro em tudo, ajuste cada um, corte os vídeos e envie para o Google
            Fotos.
          </Text>
        </VStack>
        <HStack gap={2} flexWrap="wrap" justify="center">
          <Button colorPalette="brand" borderRadius="lg" onClick={onEscolherArquivos}>
            <Upload size={16} />
            Escolher fotos e vídeos
          </Button>
          <Button variant="outline" borderRadius="lg" onClick={onEscolherPasta}>
            <FolderOpen size={16} />
            Escolher pasta
          </Button>
          <Button asChild variant="outline" borderRadius="lg">
            <Link to={ROTA_EDITOR_IMAGEM}>
              <Shapes size={16} />
              Criar imagem
            </Link>
          </Button>
        </HStack>
        <Text fontSize="xs" color="fg.subtle" maxW="440px">
          Vídeos são enviados ao servidor só na exportação. Antes disso, tudo fica no seu navegador.
        </Text>
      </VStack>
    </VStack>
  )
})
