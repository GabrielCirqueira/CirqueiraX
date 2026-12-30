import type { CategoriaOpcao } from '@/features/downloads-video/types'
import { OpcaoCategoria } from '@/features/editor-imagem/components/OpcaoCategoria'
import type { ProgressoExportacaoLote } from '@/features/editor-imagem/types'
import { ordenarCategoriasParaEdicao } from '@/features/editor-imagem/utils/categoriasEdicao'
import {
  usuarioPodeCategorizar,
  usuarioPossuiPermissao,
} from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import {
  Box,
  Button,
  Dialog,
  HStack,
  Portal,
  Progress,
  SegmentGroup,
  Text,
  VStack,
} from '@chakra-ui/react'
import { CircleAlert, CircleCheck, FileArchive, FolderUp } from 'lucide-react'
import { type ReactNode, memo, useState } from 'react'
import type { ProgressoExportacaoVideos } from '../types'

type Destino = ProgressoExportacaoLote['destino']
export type AbrangenciaExportacao = 'todas' | 'selecionadas' | 'foco'
type Abrangencia = AbrangenciaExportacao

const VALOR_SEM_CATEGORIA = ''
const ROTULO_ETAPA: Record<string, string> = {
  enviando: 'Enviando',
  na_fila: 'Na fila do servidor',
  renderizando: 'Renderizando',
  reconectando: 'Sem conexão, tentando de novo...',
  concluido: 'Pronto',
  erro: 'Erro',
}

export interface ModalExportarMidiasProps {
  aberto: boolean
  totalFotos: number
  totalVideos: number
  selecionadasFotos: number
  selecionadosVideos: number
  midiaEmFoco: { tipo: 'imagem' | 'video'; nome: string } | null
  categorias: CategoriaOpcao[]
  progressoFotos: ProgressoExportacaoLote | null
  progressoVideos: ProgressoExportacaoVideos | null
  onFechar: () => void
  onExportar: (destino: Destino, abrangencia: Abrangencia, categoriaId: string | null) => void
  onCancelar: () => void
}

export const ModalExportarMidias = memo(function ModalExportarMidias(
  props: ModalExportarMidiasProps
) {
  const { aberto, progressoFotos, progressoVideos, onFechar } = props
  const temProgresso = progressoFotos !== null || progressoVideos !== null
  const emAndamento =
    (progressoFotos !== null && !progressoFotos.finalizada) ||
    (progressoVideos !== null && !progressoVideos.finalizada)
  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(evento) => !evento.open && !emAndamento && onFechar()}
      placement="center"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="xl"
            p={5}
            maxW="md"
          >
            {temProgresso ? (
              <PainelProgresso {...props} emAndamento={emAndamento} />
            ) : (
              <Formulario {...props} />
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

function Formulario({
  totalFotos,
  totalVideos,
  selecionadasFotos,
  selecionadosVideos,
  midiaEmFoco,
  categorias,
  onFechar,
  onExportar,
}: ModalExportarMidiasProps) {
  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')
  const podeCategorizar = usuarioPodeCategorizar(usuario)
  const totalSelecionadas = selecionadasFotos + selecionadosVideos
  const [destino, setDestino] = useState<Destino>(podeCategorizar ? 'categoria' : 'zip')
  const [abrangencia, setAbrangencia] = useState<Abrangencia>(
    midiaEmFoco ? 'foco' : totalSelecionadas > 0 ? 'selecionadas' : 'todas'
  )
  const [categoriaId, setCategoriaId] = useState(VALOR_SEM_CATEGORIA)
  const emFoco = abrangencia === 'foco'
  const fotos = emFoco
    ? midiaEmFoco?.tipo === 'imagem'
      ? 1
      : 0
    : abrangencia === 'selecionadas'
      ? selecionadasFotos
      : totalFotos
  const videos = emFoco
    ? midiaEmFoco?.tipo === 'video'
      ? 1
      : 0
    : abrangencia === 'selecionadas'
      ? selecionadosVideos
      : totalVideos
  const enviados = fotos + videos
  const opcoesAbrangencia = [
    ...(midiaEmFoco ? [{ value: 'foco', label: 'Só esta mídia' }] : []),
    ...(totalSelecionadas > 0
      ? [{ value: 'selecionadas', label: `Selecionadas (${totalSelecionadas})` }]
      : []),
    { value: 'todas', label: `Tudo (${totalFotos + totalVideos})` },
  ]
  const categoria = categorias.find((item) => item.uuid === categoriaId)
  const vaiParaGoogleFotos = podeGoogleFotos && Boolean(categoria?.googlePhotosAlbumId)

  return (
    <VStack gap={4} alignItems="stretch">
      <VStack gap={0.5} alignItems="start">
        <Dialog.Title fontSize="md">Exportar mídias</Dialog.Title>
        <Text fontSize="xs" color="fg.subtle">
          Cada item sai com os ajustes e a data que aparecem no cartão. Vídeos passam pela fila do
          servidor, um de cada vez.
        </Text>
      </VStack>

      {opcoesAbrangencia.length > 1 && (
        <SegmentGroup.Root
          size="sm"
          value={abrangencia}
          onValueChange={({ value }) => setAbrangencia(value as Abrangencia)}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items items={opcoesAbrangencia} />
        </SegmentGroup.Root>
      )}
      {emFoco && midiaEmFoco && (
        <Text fontSize="xs" color="fg.muted" truncate title={midiaEmFoco.nome}>
          {midiaEmFoco.nome}
        </Text>
      )}

      <Text fontSize="xs" color="fg.muted">
        {fotos} imagem(ns) e {videos} vídeo(s) nesta exportação.
      </Text>

      <VStack gap={2} alignItems="stretch">
        <OpcaoDestino
          ativo={destino === 'categoria'}
          icone={<FolderUp size={18} />}
          titulo={
            podeGoogleFotos
              ? 'Enviar para uma categoria (Google Fotos)'
              : 'Enviar para uma categoria'
          }
          descricao="Imagens e vídeos vão para a Central de Mídias. Categorias com álbum sobem para o Google Fotos com a data de cada item."
          desabilitado={!podeCategorizar}
          onClick={() => setDestino('categoria')}
        />
        <OpcaoDestino
          ativo={destino === 'zip'}
          icone={<FileArchive size={18} />}
          titulo="Baixar no computador"
          descricao="Imagens num arquivo ZIP. Cada vídeo é renderizado pelo servidor, um de cada vez, e baixado como arquivo separado."
          onClick={() => setDestino('zip')}
        />
      </VStack>

      {destino === 'categoria' && (
        <VStack
          gap={0.5}
          alignItems="stretch"
          maxH="220px"
          overflowY="auto"
          borderWidth="1px"
          borderColor="border.subtle"
          borderRadius="lg"
          p={1}
        >
          <OpcaoCategoria
            nome="Sem categoria"
            descricao="Só salva. Você categoriza depois."
            selecionada={categoriaId === VALOR_SEM_CATEGORIA}
            onSelecionar={() => setCategoriaId(VALOR_SEM_CATEGORIA)}
          />
          {ordenarCategoriasParaEdicao(categorias).map((item) => (
            <OpcaoCategoria
              key={item.uuid}
              nome={item.nome}
              temAlbumGoogleFotos={podeGoogleFotos && Boolean(item.googlePhotosAlbumId)}
              selecionada={categoriaId === item.uuid}
              onSelecionar={() => setCategoriaId(item.uuid)}
            />
          ))}
        </VStack>
      )}

      <HStack justify="flex-end" gap={2} pt={3} borderTopWidth="1px" borderColor="border.subtle">
        <Button size="sm" variant="ghost" borderRadius="lg" onClick={onFechar}>
          Cancelar
        </Button>
        <Button
          size="sm"
          colorPalette="brand"
          borderRadius="lg"
          disabled={enviados === 0}
          onClick={() =>
            onExportar(destino, abrangencia, destino === 'categoria' ? categoriaId || null : null)
          }
        >
          {destino === 'zip' && `Baixar ${enviados}`}
          {destino === 'categoria' &&
            (vaiParaGoogleFotos ? `Enviar ${enviados} ao Google Fotos` : `Enviar ${enviados}`)}
        </Button>
      </HStack>
    </VStack>
  )
}

interface OpcaoDestinoProps {
  ativo: boolean
  icone: ReactNode
  titulo: string
  descricao: string
  desabilitado?: boolean
  onClick: () => void
}

function OpcaoDestino({
  ativo,
  icone,
  titulo,
  descricao,
  desabilitado,
  onClick,
}: OpcaoDestinoProps) {
  return (
    <HStack
      as="button"
      gap={3}
      p={3}
      borderRadius="lg"
      borderWidth="1.5px"
      borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
      bg={ativo ? 'cirqueira.brand.500/8' : 'transparent'}
      textAlign="left"
      cursor={desabilitado ? 'not-allowed' : 'pointer'}
      opacity={desabilitado ? 0.5 : 1}
      onClick={() => !desabilitado && onClick()}
    >
      <Box color={ativo ? 'cirqueira.brand.400' : 'fg.muted'}>{icone}</Box>
      <VStack gap={0} alignItems="start">
        <Text fontSize="sm" fontWeight="medium">
          {titulo}
        </Text>
        <Text fontSize="xs" color="fg.subtle">
          {descricao}
        </Text>
      </VStack>
    </HStack>
  )
}

function BarraProgresso({ percentual }: { percentual: number }) {
  return (
    <Progress.Root value={percentual} size="sm" colorPalette="brand" borderRadius="full">
      <Progress.Track borderRadius="full">
        <Progress.Range />
      </Progress.Track>
    </Progress.Root>
  )
}

function PainelProgresso({
  progressoFotos,
  progressoVideos,
  emAndamento,
  onFechar,
  onCancelar,
}: ModalExportarMidiasProps & { emAndamento: boolean }) {
  const fotosProcessadas = progressoFotos
    ? progressoFotos.concluidas + progressoFotos.falhas.length
    : 0
  const percentualFotos =
    progressoFotos && progressoFotos.total > 0
      ? Math.round((fotosProcessadas / progressoFotos.total) * 100)
      : 0
  const falhasVideos = progressoVideos?.itens.filter((item) => item.etapa === 'erro') ?? []
  const videosProntos = progressoVideos?.itens.filter((item) => item.etapa === 'concluido') ?? []

  return (
    <VStack gap={4} alignItems="stretch">
      <Dialog.Title fontSize="md">
        {emAndamento ? 'Exportando' : 'Exportação terminada'}
      </Dialog.Title>

      {progressoFotos && (
        <VStack gap={1.5} alignItems="stretch">
          <HStack justify="space-between" fontSize="xs" color="fg.muted">
            <Text truncate>
              {progressoFotos.atualNome ? `Imagem: ${progressoFotos.atualNome}` : 'Imagens'}
            </Text>
            <Text fontFamily="mono" flexShrink={0}>
              {fotosProcessadas} / {progressoFotos.total}
            </Text>
          </HStack>
          <BarraProgresso percentual={percentualFotos} />
          {progressoFotos.falhas.slice(0, 4).map((falha) => (
            <Text
              key={falha.id}
              fontSize="11px"
              color="cirqueira.red.400"
              truncate
              title={falha.erro}
            >
              {falha.nome}: {falha.erro}
            </Text>
          ))}
        </VStack>
      )}

      {progressoVideos?.itens.map((item) => (
        <VStack key={item.id} gap={1.5} alignItems="stretch">
          <HStack justify="space-between" fontSize="xs" color="fg.muted">
            <Text truncate title={item.nome}>
              {item.nome}
            </Text>
            <Text flexShrink={0}>{ROTULO_ETAPA[item.etapa]}</Text>
          </HStack>
          <BarraProgresso percentual={item.percentual} />
          {item.erro && (
            <Text fontSize="11px" color="cirqueira.red.400">
              {item.erro}
            </Text>
          )}
        </VStack>
      ))}

      {!emAndamento && (
        <HStack gap={2} color="cirqueira.green.400" fontSize="sm">
          <CircleCheck size={16} />
          <Text>
            Terminou
            {videosProntos.length > 0 &&
              `: ${videosProntos.length} vídeo(s) pronto(s). Eles aparecem na Central de Mídias em instantes.`}
          </Text>
        </HStack>
      )}
      {!emAndamento && falhasVideos.length > 0 && (
        <HStack gap={2} color="cirqueira.red.400" fontSize="xs">
          <CircleAlert size={14} />
          <Text>{falhasVideos.length} vídeo(s) com erro. Selecione só eles e exporte de novo.</Text>
        </HStack>
      )}

      <HStack justify="flex-end" gap={2} pt={3} borderTopWidth="1px" borderColor="border.subtle">
        {emAndamento ? (
          <Button size="sm" variant="ghost" borderRadius="lg" onClick={onCancelar}>
            Cancelar
          </Button>
        ) : (
          <Button size="sm" colorPalette="brand" borderRadius="lg" onClick={onFechar}>
            Fechar
          </Button>
        )}
      </HStack>
    </VStack>
  )
}
