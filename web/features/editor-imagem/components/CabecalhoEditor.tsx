import {
  Badge,
  Box,
  Button,
  HStack,
  IconButton,
  Menu,
  Portal,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Copy,
  Download,
  Eraser,
  FilePlus2,
  FolderOpen,
  ImagePlus,
  Images,
  PenLine,
  Redo2,
  Save,
  Undo2,
} from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { FormatoExportacao } from '../utils/exportacaoImagem'
import { ROTA_EDITOR_LOTE } from '../utils/rotaEditor'

export interface CabecalhoEditorProps {
  descricaoImagem: string | null
  tituloProjetoAtual: string | null
  totalProjetosSalvos: number
  salvandoProjeto: boolean
  temImagem: boolean
  copiando: boolean
  podeDesfazer: boolean
  podeRefazer: boolean
  temAnotacoes: boolean
  onDesfazer: () => void
  onRefazer: () => void
  onLimpar: () => void
  onAbrirArquivo: () => void
  onNovaTela: () => void
  onAbrirHistorico: () => void
  onBaixar: (formato: FormatoExportacao) => void
  onSalvar: () => void
  onSalvarRapido?: () => void
  onCopiar: () => void
}

export const CabecalhoEditor = memo(function CabecalhoEditor({
  descricaoImagem,
  tituloProjetoAtual,
  totalProjetosSalvos,
  salvandoProjeto,
  temImagem,
  copiando,
  podeDesfazer,
  podeRefazer,
  temAnotacoes,
  onDesfazer,
  onRefazer,
  onLimpar,
  onAbrirArquivo,
  onNovaTela,
  onAbrirHistorico,
  onBaixar,
  onSalvar,
  onSalvarRapido,
  onCopiar,
}: CabecalhoEditorProps) {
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
        <Box
          p={1.5}
          borderRadius="lg"
          bg="cirqueira.rose.400/12"
          color="cirqueira.rose.400"
          display={{ base: 'none', sm: 'inline-flex' }}
        >
          <PenLine size={16} />
        </Box>
        <VStack gap={0} alignItems="flex-start" minW={0}>
          <HStack gap={2}>
            <Text as="h1" fontSize="sm" fontWeight="semibold" color="fg" lineHeight="1.3">
              Editor de imagem
            </Text>
            {tituloProjetoAtual && (
              <Badge
                size="xs"
                variant="subtle"
                colorPalette="brand"
                borderRadius="md"
                maxW="180px"
                truncate
              >
                {tituloProjetoAtual}
              </Badge>
            )}
          </HStack>
          <Text fontSize="xs" color="fg.subtle" truncate maxW={{ base: '55vw', md: 'md' }}>
            {descricaoImagem ?? 'Cole um print ou crie do zero com formas e texto.'}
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
            aria-label="Limpar edições"
            title="Apagar todos os itens (dá para desfazer)"
            disabled={!temAnotacoes}
            onClick={onLimpar}
          >
            <Eraser size={16} />
          </IconButton>
        </HStack>
      </HStack>

      <HStack gap={2} flexWrap="wrap">
        <Button
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          onClick={onAbrirHistorico}
          title="Abrir histórico de projetos salvos para reeditar"
        >
          <FolderOpen size={15} />
          Projetos
          {totalProjetosSalvos > 0 && (
            <Badge size="xs" variant="subtle" borderRadius="md">
              {totalProjetosSalvos}
            </Badge>
          )}
        </Button>
        <Button
          asChild
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          title="Editar várias fotos de uma vez e exportar em ZIP ou para uma categoria"
        >
          <Link to={ROTA_EDITOR_LOTE}>
            <Images size={15} />
            Várias fotos
          </Link>
        </Button>
        <IconButton
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          aria-label="Abrir ou adicionar imagem"
          title="Abrir ou adicionar imagem"
          onClick={onAbrirArquivo}
        >
          <ImagePlus size={16} />
        </IconButton>
        <IconButton
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          aria-label="Nova tela em branco"
          title="Nova tela em branco"
          onClick={onNovaTela}
        >
          <FilePlus2 size={16} />
        </IconButton>
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <IconButton
              size="sm"
              variant="ghost"
              borderRadius="lg"
              color="fg.muted"
              aria-label="Baixar imagem"
              title="Baixar imagem"
              disabled={!temImagem}
            >
              <Download size={16} />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="200px">
                <Menu.Item value="png" onClick={() => onBaixar('png')}>
                  Baixar PNG
                  <Menu.ItemCommand>transparência</Menu.ItemCommand>
                </Menu.Item>
                <Menu.Item value="jpg" onClick={() => onBaixar('jpg')}>
                  Baixar JPG
                  <Menu.ItemCommand>menor</Menu.ItemCommand>
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
        {tituloProjetoAtual && onSalvarRapido && (
          <Button
            size="sm"
            variant="subtle"
            colorPalette="brand"
            borderRadius="lg"
            disabled={!temImagem || salvandoProjeto}
            onClick={onSalvarRapido}
            title="Atualizar o projeto atual no histórico"
          >
            {salvandoProjeto ? <Spinner size="xs" /> : <Save size={15} />}
            Atualizar
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          borderRadius="lg"
          disabled={!temImagem}
          onClick={onSalvar}
          title="Salvar no histórico ou exportar para o CirqueiraX (Ctrl + S)"
        >
          <Save size={15} />
          Salvar
        </Button>
        <Button
          size="sm"
          colorPalette="brand"
          borderRadius="lg"
          disabled={!temImagem || copiando}
          onClick={onCopiar}
          title="Copiar a imagem final (Ctrl + Shift + C)"
        >
          <Copy size={15} />
          {copiando ? 'Copiando...' : 'Copiar imagem'}
        </Button>
      </HStack>
    </HStack>
  )
})
