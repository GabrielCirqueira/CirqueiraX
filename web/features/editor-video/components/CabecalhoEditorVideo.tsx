import { Badge, Box, Button, HStack, IconButton, Spinner, Text } from '@chakra-ui/react'
import { CheckCircle2, Eye, Film, FolderOpen, RefreshCw, Save, UploadCloud } from 'lucide-react'
import { memo } from 'react'
import type { OrigemVideoEditor, ProgressoUploadVideo, SessaoEditorVideoServidor } from '../types'
import { formatarTamanhoArquivo, formatarTempoCurto } from '../utils/tempoVideo'

export interface CabecalhoEditorVideoProps {
  origem: OrigemVideoEditor
  duracaoOriginal: number
  duracaoFinal: number
  dimensoes: { largura: number; altura: number } | null
  quantidadeTrechos: number
  upload: ProgressoUploadVideo
  sessaoAtiva: SessaoEditorVideoServidor | null
  comparandoOriginal: boolean
  onAlternarComparacao: (ativo: boolean) => void
  onTrocarVideo: () => void
  onAbrirBiblioteca: () => void
  onRetentarUpload: () => void
  onAbrirExportar: () => void
}

export const CabecalhoEditorVideo = memo(function CabecalhoEditorVideo({
  origem,
  duracaoOriginal,
  duracaoFinal,
  dimensoes,
  quantidadeTrechos,
  upload,
  sessaoAtiva,
  comparandoOriginal,
  onAlternarComparacao,
  onTrocarVideo,
  onAbrirBiblioteca,
  onRetentarUpload,
  onAbrirExportar,
}: CabecalhoEditorVideoProps) {
  const porcentagemUpload =
    upload.totalBytes > 0 ? Math.round((upload.bytesEnviados / upload.totalBytes) * 100) : 0
  const renderizando = sessaoAtiva?.status === 'na_fila' || sessaoAtiva?.status === 'renderizando'

  return (
    <HStack
      px={4}
      py={2.5}
      bg="bg.panel"
      borderBottomWidth="1px"
      borderColor="border.subtle"
      justify="space-between"
      gap={3}
      flexWrap="wrap"
    >
      <HStack gap={3} minW={0} flex={1}>
        <Box
          p={2}
          borderRadius="lg"
          bg="cirqueira.orange.500/15"
          color="cirqueira.orange.400"
          flexShrink={0}
        >
          <Film size={18} />
        </Box>
        <Box minW={0}>
          <Text
            fontSize="sm"
            fontWeight="semibold"
            color="fg"
            truncate
            maxW={{ base: '200px', md: '340px' }}
          >
            {origem.nome}
          </Text>
          <HStack gap={2} fontSize="11px" color="fg.subtle" flexWrap="wrap">
            {dimensoes && (
              <Text>
                {dimensoes.largura}×{dimensoes.altura}
              </Text>
            )}
            <Text>{formatarTamanhoArquivo(origem.tamanhoBytes)}</Text>
            {duracaoOriginal > 0 && (
              <Text>
                {formatarTempoCurto(duracaoOriginal)} → {formatarTempoCurto(duracaoFinal)}
              </Text>
            )}
            <Badge size="xs" variant="subtle" colorPalette="orange" borderRadius="md">
              {quantidadeTrechos} {quantidadeTrechos === 1 ? 'trecho' : 'trechos'}
            </Badge>
          </HStack>
        </Box>
      </HStack>

      <HStack gap={2} flexWrap="wrap">
        {upload.status === 'enviando' && (
          <Badge size="sm" variant="subtle" colorPalette="blue" borderRadius="md" px={2.5} py={1}>
            <Spinner size="xs" />
            Subindo {porcentagemUpload}%
          </Badge>
        )}

        {upload.status === 'concluido' && !renderizando && (
          <Badge size="sm" variant="subtle" colorPalette="green" borderRadius="md" px={2.5} py={1}>
            <CheckCircle2 size={13} />
            Pronto no servidor
          </Badge>
        )}

        {upload.status === 'erro' && (
          <Button
            size="xs"
            variant="subtle"
            colorPalette="red"
            borderRadius="lg"
            onClick={onRetentarUpload}
          >
            <RefreshCw size={13} />
            Reenviar vídeo
          </Button>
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

        <Button
          size="xs"
          variant={comparandoOriginal ? 'solid' : 'outline'}
          colorPalette={comparandoOriginal ? 'orange' : undefined}
          borderRadius="lg"
          onPointerDown={() => onAlternarComparacao(true)}
          onPointerUp={() => onAlternarComparacao(false)}
          onPointerLeave={() => onAlternarComparacao(false)}
        >
          <Eye size={14} />
          Original
        </Button>

        <IconButton
          aria-label="Abrir da biblioteca"
          size="xs"
          variant="ghost"
          borderRadius="lg"
          title="Abrir vídeo da biblioteca"
          onClick={onAbrirBiblioteca}
        >
          <FolderOpen size={16} />
        </IconButton>

        <Button size="xs" variant="outline" borderRadius="lg" onClick={onTrocarVideo}>
          <UploadCloud size={14} />
          Trocar
        </Button>

        <Button
          size="sm"
          colorPalette="brand"
          borderRadius="lg"
          px={4}
          disabled={duracaoOriginal <= 0}
          onClick={onAbrirExportar}
        >
          <Save size={15} />
          Exportar e salvar
        </Button>
      </HStack>
    </HStack>
  )
})
