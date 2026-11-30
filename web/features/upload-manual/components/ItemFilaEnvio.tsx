import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Input,
  NativeSelect,
  Progress,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  CircleSlash,
  FileVideo,
  Loader2,
  RotateCcw,
  Square,
  X,
  XCircle,
} from 'lucide-react'
import { memo, useState } from 'react'
import { podeEnviar } from '../hooks/useUploadManual'
import type { ArquivoFilaUpload } from '../types'
import { formatarTamanhoBytes } from '../utils/arquivosUpload'
import { doInputDataHora, formatarDataExibicao, paraInputDataHora } from '../utils/dataCaptura'
import type { ItemDuplicadoConfirmacao } from './ModalConfirmarSincronizacaoDuplicado'

const ORIGEM_LEGIVEL: Record<string, string> = {
  download: 'Downloads',
  bot_telegram: 'Telegram',
  print_pessoal: 'Prints',
  print_empresa: 'Prints',
  manual: 'Upload Manual',
}

interface ItemFilaEnvioProps {
  item: ArquivoFilaUpload
  selecionado: boolean
  categorias: Array<{ uuid: string; nome: string }>
  podeCategorizar?: boolean
  onAlternarSelecao: (id: string, comShift?: boolean) => void
  onMudarCategoria: (id: string, categoriaId: string | null) => void
  onMudarData: (id: string, data: string) => void
  onReenviar: (id: string) => void
  onCancelar: (id: string) => void
  onRemover: (id: string) => void
  onAbrirConfirmacaoDuplicado?: (confirmacao: ItemDuplicadoConfirmacao) => void
}

function Miniatura({ item }: { item: ArquivoFilaUpload }) {
  if (!item.previewUrl) {
    return <FileVideo size={18} />
  }
  if (item.tipo === 'video') {
    return (
      <video
        src={`${item.previewUrl}#t=0.5`}
        muted
        preload="metadata"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    )
  }
  return (
    <img
      src={item.previewUrl}
      alt={item.nome}
      loading="lazy"
      decoding="async"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}

const DESCRICAO_FONTE: Record<ArquivoFilaUpload['fonteData'], string> = {
  nome: 'Data tirada do nome do arquivo. Fotos com EXIF e vídeos com data gravada usam a data da câmera.',
  arquivo:
    'Data de modificação do arquivo no seu computador. Fotos com EXIF e vídeos com data gravada usam a data da câmera.',
  manual: 'Data escolhida por você; vale mais que qualquer data do arquivo.',
}

function CampoDataItem({
  item,
  onMudarData,
}: {
  item: ArquivoFilaUpload
  onMudarData: (id: string, data: string) => void
}) {
  const [editando, setEditando] = useState(false)

  if (editando && podeEnviar(item)) {
    return (
      <Input
        type="datetime-local"
        size="2xs"
        h="20px"
        w="auto"
        fontSize="11px"
        autoFocus
        defaultValue={paraInputDataHora(item.dataCaptura)}
        onBlur={(e) => {
          const nova = doInputDataHora(e.target.value)
          if (nova) onMudarData(item.id, nova)
          setEditando(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') setEditando(false)
        }}
      />
    )
  }

  return (
    <Text
      as="button"
      display="inline-flex"
      alignItems="center"
      gap={1}
      color={item.fonteData === 'manual' ? 'cirqueira.brand.400' : 'fg.subtle'}
      title={`${DESCRICAO_FONTE[item.fonteData]}${podeEnviar(item) ? ' Clique para mudar.' : ''}`}
      onClick={() => podeEnviar(item) && setEditando(true)}
      cursor={podeEnviar(item) ? 'pointer' : 'default'}
      _hover={podeEnviar(item) ? { color: 'fg' } : undefined}
    >
      <CalendarClock size={11} />
      {formatarDataExibicao(item.dataCaptura)}
    </Text>
  )
}

function SeloStatus({ item }: { item: ArquivoFilaUpload }) {
  if (item.status === 'enviando') {
    return (
      <Badge variant="subtle" colorPalette="brand" size="xs">
        <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
        {item.progresso}%
      </Badge>
    )
  }
  if (item.status === 'processando') {
    return (
      <Badge
        variant="subtle"
        colorPalette="blue"
        size="xs"
        title="Arquivo recebido; o servidor está conferindo duplicados e guardando na pasta."
      >
        <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
        Processando
      </Badge>
    )
  }
  if (item.status === 'sucesso') {
    return (
      <Badge variant="subtle" colorPalette="green" size="xs">
        <CheckCircle2 size={11} />
        Enviado
      </Badge>
    )
  }
  if (item.status === 'duplicado') {
    const origem = item.mediaItem
      ? (ORIGEM_LEGIVEL[item.mediaItem.origem] ?? item.mediaItem.origem)
      : null
    return (
      <Badge
        variant="subtle"
        colorPalette="amber"
        size="xs"
        title="Este arquivo já existia no sistema. Nenhuma cópia nova foi criada; a categoria escolhida foi aplicada ao item que já existia."
      >
        <AlertTriangle size={11} />
        {origem ? `Já existia (${origem})` : 'Já existia'}
      </Badge>
    )
  }
  if (item.status === 'erro') {
    return (
      <Badge variant="subtle" colorPalette="red" size="xs">
        <XCircle size={11} />
        Erro
      </Badge>
    )
  }
  if (item.status === 'cancelado') {
    return (
      <Badge variant="subtle" colorPalette="gray" size="xs">
        <CircleSlash size={11} />
        Cancelado
      </Badge>
    )
  }
  return (
    <Badge variant="subtle" colorPalette="gray" size="xs">
      Na fila
    </Badge>
  )
}

export const ItemFilaEnvio = memo(function ItemFilaEnvio({
  item,
  selecionado,
  categorias,
  podeCategorizar = true,
  onAlternarSelecao,
  onMudarCategoria,
  onMudarData,
  onReenviar,
  onCancelar,
  onRemover,
  onAbrirConfirmacaoDuplicado,
}: ItemFilaEnvioProps) {
  const emAndamento = item.status === 'enviando' || item.status === 'processando'

  return (
    <Box
      p={2.5}
      px={3}
      borderRadius="8px"
      borderWidth="1px"
      borderColor={selecionado ? 'cirqueira.brand.500' : 'border.subtle'}
      bg="bg.panel"
    >
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        align={{ base: 'stretch', sm: 'center' }}
        gap={2.5}
      >
        <HStack gap={2.5} flex={1} minW={0}>
          <IconButton
            size="xs"
            variant="ghost"
            onClick={(e) => onAlternarSelecao(item.id, e.shiftKey)}
            aria-label={selecionado ? 'Desmarcar' : 'Selecionar'}
            color={selecionado ? 'cirqueira.brand.400' : 'fg.subtle'}
            minW="auto"
          >
            {selecionado ? <CheckSquare size={16} /> : <Square size={16} />}
          </IconButton>

          <Box
            w={12}
            h={12}
            borderRadius="8px"
            bg="bg.muted"
            overflow="hidden"
            flexShrink={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
            position="relative"
            color="fg.subtle"
          >
            <Miniatura item={item} />
            {item.tipo === 'video' && (
              <Box
                position="absolute"
                bottom={0.5}
                right={0.5}
                bg="blackAlpha.700"
                color="white"
                borderRadius="4px"
                px={1}
                display="inline-flex"
              >
                <FileVideo size={10} />
              </Box>
            )}
          </Box>

          <VStack align="stretch" gap={0.5} flex={1} minW={0}>
            <Text fontWeight="semibold" fontSize="xs" color="fg" truncate title={item.nome}>
              {item.nome}
            </Text>
            <HStack gap={1.5} fontSize="11px" color="fg.subtle" flexWrap="wrap">
              <Text as="span">{item.tipo === 'video' ? 'Vídeo' : 'Foto'}</Text>
              <Text as="span">•</Text>
              <Text as="span">
                {item.status === 'enviando'
                  ? `${formatarTamanhoBytes(item.bytesEnviados)} de ${formatarTamanhoBytes(item.tamanhoBytes)}`
                  : formatarTamanhoBytes(item.tamanhoBytes)}
              </Text>
              <Text as="span">•</Text>
              <CampoDataItem item={item} onMudarData={onMudarData} />
            </HStack>
            {emAndamento && (
              <Progress.Root
                value={item.status === 'processando' ? null : item.progresso}
                size="xs"
                colorPalette="brand"
              >
                <Progress.Track bg="bg.muted" borderRadius="full">
                  <Progress.Range borderRadius="full" />
                </Progress.Track>
              </Progress.Root>
            )}
            {item.mensagemErro && (
              <Text fontSize="11px" fontWeight="medium" color="cirqueira.red.500">
                {item.mensagemErro}
              </Text>
            )}
          </VStack>
        </HStack>

        <HStack gap={2} flexShrink={0} justify="flex-end" flexWrap="wrap">
          {podeCategorizar && (
            <NativeSelect.Root size="xs" w="36" disabled={!podeEnviar(item)}>
              <NativeSelect.Field
                value={item.categoriaId ?? ''}
                onChange={(e) => onMudarCategoria(item.id, e.target.value || null)}
                bg="bg.muted"
                borderColor="border.subtle"
                borderRadius="8px"
                fontSize="11px"
                h="28px"
              >
                <option value="">Sem categoria</option>
                {categorias.map((cat) => (
                  <option key={cat.uuid} value={cat.uuid}>
                    {cat.nome}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          )}

          <SeloStatus item={item} />

          {item.status === 'duplicado' && onAbrirConfirmacaoDuplicado && item.mediaItem && (
            <Button
              size="xs"
              variant="subtle"
              colorPalette="amber"
              h={6}
              fontSize="10px"
              onClick={() => {
                const midia = item.mediaItem
                if (midia) {
                  onAbrirConfirmacaoDuplicado({
                    nome: item.nome,
                    tamanhoBytes: item.tamanhoBytes,
                    previewUrl: item.tipo === 'foto' ? item.previewUrl : null,
                    mediaItem: midia,
                  })
                }
              }}
            >
              Forçar Fotos
            </Button>
          )}

          {(item.status === 'erro' || item.status === 'cancelado') && (
            <Button size="xs" variant="ghost" h={6} onClick={() => onReenviar(item.id)}>
              <RotateCcw size={12} />
              Tentar de novo
            </Button>
          )}

          {item.status === 'enviando' && (
            <Button
              size="xs"
              variant="ghost"
              colorPalette="red"
              h={6}
              onClick={() => onCancelar(item.id)}
            >
              Cancelar
            </Button>
          )}

          {!emAndamento && (
            <IconButton
              size="xs"
              variant="ghost"
              onClick={() => onRemover(item.id)}
              aria-label="Tirar da fila"
              color="fg.subtle"
              _hover={{ color: 'cirqueira.red.500' }}
              h={6}
              w={6}
            >
              <X size={13} />
            </IconButton>
          )}
        </HStack>
      </Flex>
    </Box>
  )
})
