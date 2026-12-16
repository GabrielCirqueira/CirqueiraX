import { ROTA_EDITOR_IMAGEM } from '@/features/editor-imagem/utils/rotaEditor'
import { Box, Button, HStack, IconButton, Menu, Portal, Text, VStack } from '@chakra-ui/react'
import {
  ArrowLeft,
  Download,
  Eraser,
  FileVideo,
  Film,
  FolderOpen,
  ImagePlus,
  PenLine,
  Plus,
  Redo2,
  Shapes,
  Undo2,
  WandSparkles,
} from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { ResumoSincronizacao } from '../types'
import { ROTA_EDITOR_VIDEO, ROTA_PROJETOS_MIDIAS } from '../utils/rotas'
import { IndicadorSalvamento } from './IndicadorSalvamento'
import { TituloProjetoMidias } from './TituloProjetoMidias'

export interface CabecalhoMidiasProps {
  titulo: string
  resumoSincronizacao: ResumoSincronizacao
  totalFotos: number
  totalVideos: number
  totalComAjustes: number
  podeDesfazer: boolean
  podeRefazer: boolean
  exportando: boolean
  podeImagem: boolean
  podeVideo: boolean
  onRenomear: (titulo: string) => void
  onReenviar: () => void
  onDesfazer: () => void
  onRefazer: () => void
  onEscolherArquivos: () => void
  onEscolherPasta: () => void
  onLimparTudo: () => void
  onExportar: () => void
}

export const CabecalhoMidias = memo(function CabecalhoMidias({
  titulo,
  resumoSincronizacao,
  totalFotos,
  totalVideos,
  totalComAjustes,
  podeDesfazer,
  podeRefazer,
  exportando,
  podeImagem,
  podeVideo,
  onRenomear,
  onReenviar,
  onDesfazer,
  onRefazer,
  onEscolherArquivos,
  onEscolherPasta,
  onLimparTudo,
  onExportar,
}: CabecalhoMidiasProps) {
  const total = totalFotos + totalVideos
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
          aria-label="Voltar para os projetos"
          title="Voltar para os projetos"
        >
          <Link to={ROTA_PROJETOS_MIDIAS}>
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
          <WandSparkles size={16} />
        </Box>
        <VStack gap={0} alignItems="flex-start" minW={0}>
          <TituloProjetoMidias titulo={titulo} onRenomear={onRenomear} />
          <HStack gap={2} minW={0}>
            <Text fontSize="xs" color="fg.subtle" truncate>
              {total === 0
                ? 'Solte fotos e vídeos para começar.'
                : `${totalFotos} imagens · ${totalVideos} vídeos · ${totalComAjustes} com ajustes`}
            </Text>
            {total > 0 && (
              <IndicadorSalvamento resumo={resumoSincronizacao} onReenviar={onReenviar} />
            )}
          </HStack>
        </VStack>
        <HStack gap={0.5} ms={{ base: 0, md: 4 }}>
          <IconButton
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            aria-label="Desfazer"
            title="Desfazer nas imagens (Ctrl + Z)"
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
            title="Refazer nas imagens (Ctrl + Y)"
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
            aria-label="Tirar tudo"
            title="Tirar todas as mídias"
            disabled={total === 0 || exportando}
            onClick={onLimparTudo}
          >
            <Eraser size={16} />
          </IconButton>
        </HStack>
      </HStack>

      <HStack gap={2}>
        {podeImagem && (
          <Button asChild size="sm" variant="ghost" borderRadius="lg" color="fg.muted">
            <Link to={ROTA_EDITOR_IMAGEM}>
              <PenLine size={15} />
              Editor de imagem
            </Link>
          </Button>
        )}
        {podeVideo && (
          <Button asChild size="sm" variant="ghost" borderRadius="lg" color="fg.muted">
            <Link to={ROTA_EDITOR_VIDEO}>
              <Film size={15} />
              Editor de vídeo
            </Link>
          </Button>
        )}
        <Button asChild size="sm" variant="outline" borderRadius="lg">
          <Link to={ROTA_EDITOR_IMAGEM}>
            <Shapes size={15} />
            Criar imagem
          </Link>
        </Button>
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <Button size="sm" variant="ghost" borderRadius="lg" color="fg.muted">
              <Plus size={15} />
              Adicionar
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="200px">
                <Menu.Item value="arquivos" onClick={onEscolherArquivos}>
                  <FileVideo size={14} />
                  <ImagePlus size={14} />
                  Escolher fotos e vídeos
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
          disabled={total === 0}
          onClick={onExportar}
        >
          <Download size={15} />
          Exportar
        </Button>
      </HStack>
    </HStack>
  )
})
