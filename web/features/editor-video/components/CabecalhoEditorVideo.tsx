import {
  Badge,
  Box,
  Button,
  HStack,
  IconButton,
  Kbd,
  Menu,
  Portal,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Camera,
  CheckCircle2,
  CloudUpload,
  Download,
  Eye,
  Film,
  FolderOpen,
  Keyboard,
  Redo2,
  Save,
  Undo2,
  UploadCloud,
} from 'lucide-react'
import { memo } from 'react'
import type { OrigemVideoEditor, ProgressoUploadVideo, SessaoEditorVideoServidor } from '../types'
import { formatarTamanhoArquivo, formatarTempoCurto } from '../utils/tempoVideo'

export interface CabecalhoEditorVideoProps {
  origem: OrigemVideoEditor
  duracaoOriginal: number
  duracaoFinal: number
  dimensoes: { largura: number; altura: number } | null
  quantidadeTrechos: number
  podeDesfazer: boolean
  podeRefazer: boolean
  upload: ProgressoUploadVideo
  sessaoAtiva: SessaoEditorVideoServidor | null
  projetoAtualUuid: string | null
  salvandoProjeto: boolean
  comparandoOriginal: boolean
  onDesfazer: () => void
  onRefazer: () => void
  onIniciarPreEnvio: () => void
  onSalvarProjeto: () => void
  onCapturarFrame: () => void
  onAlternarComparacao: (ativo: boolean) => void
  onTrocarVideo: () => void
  onAbrirBiblioteca: () => void
  onAbrirExportar: () => void
}

const ATALHOS_TECLADO = [
  { tecla: 'Espaço', acao: 'Reproduzir / Pausar' },
  { tecla: 'S', acao: 'Dividir trecho no cursor' },
  { tecla: 'I / O', acao: 'Marcar início / fim' },
  { tecla: '← / →', acao: 'Voltar / avançar 5s (Shift: 1s)' },
  { tecla: ', / .', acao: 'Frame anterior / próximo' },
  { tecla: 'Del', acao: 'Remover trecho selecionado' },
  { tecla: 'Ctrl + Z / Y', acao: 'Desfazer / Refazer' },
  { tecla: 'Ctrl + S', acao: 'Exportar e salvar' },
]

export const CabecalhoEditorVideo = memo(function CabecalhoEditorVideo({
  origem,
  duracaoOriginal,
  duracaoFinal,
  dimensoes,
  quantidadeTrechos,
  podeDesfazer,
  podeRefazer,
  upload,
  sessaoAtiva,
  projetoAtualUuid,
  salvandoProjeto,
  comparandoOriginal,
  onDesfazer,
  onRefazer,
  onIniciarPreEnvio,
  onSalvarProjeto,
  onCapturarFrame,
  onAlternarComparacao,
  onTrocarVideo,
  onAbrirBiblioteca,
  onAbrirExportar,
}: CabecalhoEditorVideoProps) {
  const renderizando = sessaoAtiva?.status === 'na_fila' || sessaoAtiva?.status === 'renderizando'

  const specs = [
    dimensoes ? `${dimensoes.largura}×${dimensoes.altura}` : null,
    formatarTamanhoArquivo(origem.tamanhoBytes),
    duracaoOriginal > 0
      ? `${formatarTempoCurto(duracaoOriginal)} → ${formatarTempoCurto(duracaoFinal)}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <HStack
      px={{ base: 3, md: 4 }}
      py={2}
      minH="52px"
      bg="bg.panel"
      borderBottomWidth="1px"
      borderColor="border.subtle"
      justify="space-between"
      gap={3}
      flexWrap="wrap"
    >
      <HStack gap={3} minW={0} flex={1}>
        <Box
          p={1.5}
          borderRadius="lg"
          bg="cirqueira.orange.500/14"
          color="cirqueira.orange.400"
          display={{ base: 'none', sm: 'inline-flex' }}
          flexShrink={0}
        >
          <Film size={16} />
        </Box>

        <VStack gap={0} align="start" minW={0}>
          <HStack gap={2} minW={0}>
            <Text
              fontSize="sm"
              fontWeight="semibold"
              color="fg"
              truncate
              maxW={{ base: '180px', md: '300px' }}
            >
              {origem.nome}
            </Text>
            <Badge
              size="xs"
              variant="subtle"
              colorPalette="orange"
              borderRadius="md"
              flexShrink={0}
            >
              {quantidadeTrechos} {quantidadeTrechos === 1 ? 'trecho' : 'trechos'}
            </Badge>
          </HStack>
          <Text fontSize="11px" color="fg.subtle" truncate>
            {specs}
          </Text>
        </VStack>

        <HStack gap={0.5} ms={{ base: 0, md: 2 }}>
          <IconButton
            aria-label="Desfazer"
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Desfazer (Ctrl + Z)"
            disabled={!podeDesfazer}
            onClick={onDesfazer}
          >
            <Undo2 size={15} />
          </IconButton>
          <IconButton
            aria-label="Refazer"
            size="sm"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Refazer (Ctrl + Y)"
            disabled={!podeRefazer}
            onClick={onRefazer}
          >
            <Redo2 size={15} />
          </IconButton>
        </HStack>
      </HStack>

      <HStack gap={1.5} flexWrap="wrap">
        {origem.tipo === 'arquivo' && upload.status === 'ocioso' && !sessaoAtiva && (
          <Button
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Enviar o arquivo em segundo plano enquanto você edita"
            onClick={onIniciarPreEnvio}
          >
            <CloudUpload size={14} />
            Pré-enviar
          </Button>
        )}

        {upload.status === 'enviando' && (
          <Button
            size="xs"
            variant="subtle"
            colorPalette="blue"
            borderRadius="lg"
            onClick={onAbrirExportar}
          >
            <Spinner size="xs" />
            Subindo{' '}
            {upload.totalBytes > 0
              ? `${((upload.bytesEnviados / upload.totalBytes) * 100).toFixed(1)}%`
              : '0%'}
          </Button>
        )}

        {upload.status === 'concluido' && !renderizando && (
          <Badge size="xs" variant="subtle" colorPalette="green" borderRadius="md" px={2} py={1}>
            <CheckCircle2 size={12} />
            No servidor
          </Badge>
        )}

        {renderizando && (
          <Button
            size="xs"
            variant="subtle"
            colorPalette="brand"
            borderRadius="lg"
            onClick={onAbrirExportar}
          >
            <Spinner size="xs" />
            Renderizando {sessaoAtiva?.progresso ?? 0}%
          </Button>
        )}

        <IconButton
          aria-label="Capturar foto do frame atual"
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          title="Capturar frame atual em PNG"
          disabled={duracaoOriginal <= 0}
          onClick={onCapturarFrame}
        >
          <Camera size={16} />
        </IconButton>

        <Button
          size="xs"
          variant={comparandoOriginal ? 'solid' : 'ghost'}
          colorPalette={comparandoOriginal ? 'orange' : undefined}
          borderRadius="lg"
          title="Segure para comparar com o vídeo original sem filtros"
          onPointerDown={() => onAlternarComparacao(true)}
          onPointerUp={() => onAlternarComparacao(false)}
          onPointerLeave={() => onAlternarComparacao(false)}
        >
          <Eye size={14} />
          Original
        </Button>

        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <IconButton
              aria-label="Atalhos de teclado"
              size="sm"
              variant="ghost"
              borderRadius="lg"
              color="fg.muted"
              title="Atalhos de teclado"
            >
              <Keyboard size={16} />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="260px" p={2} borderRadius="xl" bg="bg.panel">
                <VStack gap={1.5} align="stretch" p={1}>
                  <Text fontSize="xs" fontWeight="semibold" color="fg" pb={1}>
                    Atalhos do editor
                  </Text>
                  {ATALHOS_TECLADO.map((item) => (
                    <HStack key={item.tecla} justify="space-between" fontSize="xs">
                      <Text color="fg.muted">{item.acao}</Text>
                      <Kbd size="sm">{item.tecla}</Kbd>
                    </HStack>
                  ))}
                </VStack>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>

        <IconButton
          aria-label="Abrir vídeo da biblioteca"
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          title="Abrir vídeo da biblioteca"
          onClick={onAbrirBiblioteca}
        >
          <FolderOpen size={16} />
        </IconButton>

        <IconButton
          aria-label="Trocar vídeo"
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          title="Abrir outro vídeo do dispositivo"
          onClick={onTrocarVideo}
        >
          <UploadCloud size={16} />
        </IconButton>

        <Button
          size="xs"
          variant="outline"
          borderRadius="lg"
          disabled={duracaoOriginal <= 0 || salvandoProjeto}
          loading={salvandoProjeto}
          title="Salvar projeto com as configurações atuais para reeditar depois"
          onClick={onSalvarProjeto}
        >
          <Save size={13} />
          {projetoAtualUuid ? 'Atualizar projeto' : 'Salvar projeto'}
        </Button>

        <Button
          size="sm"
          colorPalette="brand"
          borderRadius="lg"
          px={4}
          disabled={duracaoOriginal <= 0}
          onClick={onAbrirExportar}
        >
          <Download size={15} />
          Exportar / Baixar
        </Button>
      </HStack>
    </HStack>
  )
})
