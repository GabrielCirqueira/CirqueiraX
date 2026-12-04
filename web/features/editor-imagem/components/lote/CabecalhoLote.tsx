import { Box, Button, HStack, IconButton, Menu, Portal, Text, VStack } from '@chakra-ui/react'
import {
  ArrowLeft,
  Download,
  Eraser,
  FolderOpen,
  ImagePlus,
  Images,
  Plus,
  Redo2,
  Undo2,
} from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ROTA_EDITOR_IMAGEM } from '../../utils/rotaEditor'

export interface CabecalhoLoteProps {
  totalFotos: number
  totalComAjustes: number
  podeDesfazer: boolean
  podeRefazer: boolean
  exportando: boolean
  onDesfazer: () => void
  onRefazer: () => void
  onEscolherArquivos: () => void
  onEscolherPasta: () => void
  onLimparTudo: () => void
  onExportar: () => void
}

export const CabecalhoLote = memo(function CabecalhoLote({
  totalFotos,
  totalComAjustes,
  podeDesfazer,
  podeRefazer,
  exportando,
  onDesfazer,
  onRefazer,
  onEscolherArquivos,
  onEscolherPasta,
  onLimparTudo,
  onExportar,
}: CabecalhoLoteProps) {
  return (
    <HStack
      justify="space-between"
      gap={3}
      px={{ base: 3, md: 4 }}
      py={2}
      minH="52px"
      bg="bg.panel"
      borderBottomWidth="1px"
      borderColor="border.subtle"
      flexWrap="wrap"
    >
      <HStack gap={3} minW={0} flex="1">
        <IconButton
          asChild
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          aria-label="Voltar ao editor de uma imagem"
          title="Voltar ao editor de uma imagem"
        >
          <Link to={ROTA_EDITOR_IMAGEM}>
            <ArrowLeft size={16} />
          </Link>
        </IconButton>
        <Box
          p={1.5}
          borderRadius="lg"
          bg="cirqueira.rose.400/12"
          color="cirqueira.rose.400"
          display={{ base: 'none', sm: 'inline-flex' }}
        >
          <Images size={16} />
        </Box>
        <VStack gap={0} alignItems="flex-start" minW={0}>
          <Text as="h1" fontSize="sm" fontWeight="semibold" lineHeight="1.3">
            Várias fotos
          </Text>
          <Text fontSize="xs" color="fg.subtle" truncate>
            {totalFotos === 0
              ? 'Ajuste um lote de fotos de uma vez e exporte tudo junto.'
              : `${totalFotos} fotos · ${totalComAjustes} com ajustes`}
          </Text>
        </VStack>
        <HStack gap={0.5} ms={{ base: 0, md: 4 }}>
          <IconButton
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            aria-label="Desfazer"
            title="Desfazer (Ctrl + Z)"
            disabled={!podeDesfazer}
            onClick={onDesfazer}
          >
            <Undo2 size={16} />
          </IconButton>
          <IconButton
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            aria-label="Refazer"
            title="Refazer (Ctrl + Y)"
            disabled={!podeRefazer}
            onClick={onRefazer}
          >
            <Redo2 size={16} />
          </IconButton>
          <IconButton
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            _hover={{ color: 'cirqueira.red.500' }}
            aria-label="Tirar todas as fotos"
            title="Tirar todas as fotos do lote"
            disabled={totalFotos === 0 || exportando}
            onClick={onLimparTudo}
          >
            <Eraser size={16} />
          </IconButton>
        </HStack>
      </HStack>

      <HStack gap={2}>
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <Button size="sm" variant="ghost" borderRadius="lg" color="fg.muted">
              <Plus size={15} />
              Adicionar
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="190px">
                <Menu.Item value="arquivos" onClick={onEscolherArquivos}>
                  <ImagePlus size={14} />
                  Escolher fotos
                </Menu.Item>
                <Menu.Item value="pasta" onClick={onEscolherPasta}>
                  <FolderOpen size={14} />
                  Escolher pasta
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
        <Button
          size="sm"
          colorPalette="brand"
          borderRadius="lg"
          disabled={totalFotos === 0}
          onClick={onExportar}
        >
          <Download size={15} />
          Exportar
        </Button>
      </HStack>
    </HStack>
  )
})
