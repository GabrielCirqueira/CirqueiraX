import type { CategoriaOpcao } from '@/features/downloads-video/types'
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
import type { ProgressoExportacaoLote } from '../../types'
import { ordenarCategoriasParaEdicao } from '../../utils/categoriasEdicao'
import { OpcaoCategoria } from '../OpcaoCategoria'

type Destino = ProgressoExportacaoLote['destino']
type Abrangencia = 'todas' | 'selecionadas'

const VALOR_SEM_CATEGORIA = ''
const FALHAS_VISIVEIS = 6

export interface ModalExportarLoteProps {
  aberto: boolean
  totalFotos: number
  totalSelecionadas: number
  categorias: CategoriaOpcao[]
  progresso: ProgressoExportacaoLote | null
  onFechar: () => void
  onExportar: (destino: Destino, abrangencia: Abrangencia, categoriaId: string | null) => void
  onTentarFalhas: () => void
  onCancelar: () => void
}

export const ModalExportarLote = memo(function ModalExportarLote({
  aberto,
  totalFotos,
  totalSelecionadas,
  categorias,
  progresso,
  onFechar,
  onExportar,
  onTentarFalhas,
  onCancelar,
}: ModalExportarLoteProps) {
  const emAndamento = progresso !== null && !progresso.finalizada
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
            {progresso ? (
              <PainelProgresso
                progresso={progresso}
                onFechar={onFechar}
                onTentarFalhas={onTentarFalhas}
                onCancelar={onCancelar}
              />
            ) : (
              <FormularioExportacao
                totalFotos={totalFotos}
                totalSelecionadas={totalSelecionadas}
                categorias={categorias}
                onFechar={onFechar}
                onExportar={onExportar}
              />
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

function FormularioExportacao({
  totalFotos,
  totalSelecionadas,
  categorias,
  onFechar,
  onExportar,
}: Pick<
  ModalExportarLoteProps,
  'totalFotos' | 'totalSelecionadas' | 'categorias' | 'onFechar' | 'onExportar'
>) {
  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')
  const podeCategorizar = usuarioPodeCategorizar(usuario)
  const [destino, setDestino] = useState<Destino>('zip')
  const [abrangencia, setAbrangencia] = useState<Abrangencia>(
    totalSelecionadas > 0 ? 'selecionadas' : 'todas'
  )
  const [categoriaId, setCategoriaId] = useState(VALOR_SEM_CATEGORIA)
  const total = abrangencia === 'selecionadas' ? totalSelecionadas : totalFotos
  const categoria = categorias.find((item) => item.uuid === categoriaId)
  const vaiParaGoogleFotos = podeGoogleFotos && Boolean(categoria?.googlePhotosAlbumId)

  return (
    <VStack gap={4} alignItems="stretch">
      <VStack gap={0.5} alignItems="start">
        <Dialog.Title fontSize="md">Exportar fotos</Dialog.Title>
        <Text fontSize="xs" color="fg.subtle">
          Cada foto sai em tamanho real, com os ajustes dela e a data e hora que aparecem no cartão.
        </Text>
      </VStack>

      {totalSelecionadas > 0 && (
        <SegmentGroup.Root
          size="sm"
          value={abrangencia}
          onValueChange={({ value }) => setAbrangencia(value as Abrangencia)}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items
            items={[
              { value: 'selecionadas', label: `Selecionadas (${totalSelecionadas})` },
              { value: 'todas', label: `Todas (${totalFotos})` },
            ]}
          />
        </SegmentGroup.Root>
      )}

      <VStack gap={2} alignItems="stretch">
        <OpcaoDestino
          ativo={destino === 'zip'}
          icone={<FileArchive size={18} />}
          titulo="Baixar em ZIP"
          descricao="Um arquivo .zip com todas as fotos. A data fica gravada em cada foto (EXIF)."
          onClick={() => setDestino('zip')}
        />
        <OpcaoDestino
          ativo={destino === 'categoria'}
          icone={<FolderUp size={18} />}
          titulo={
            podeGoogleFotos
              ? 'Enviar para uma categoria (Google Fotos)'
              : 'Enviar para uma categoria'
          }
          descricao={
            podeGoogleFotos
              ? 'Vai para a Central de Mídias. Categorias com álbum sobem para o Google Fotos com a data de cada foto.'
              : 'Vai para a Central de Mídias, na pasta da categoria, com a data de cada foto.'
          }
          desabilitado={!podeCategorizar}
          onClick={() => setDestino('categoria')}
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
          disabled={total === 0}
          onClick={() =>
            onExportar(destino, abrangencia, destino === 'categoria' ? categoriaId || null : null)
          }
        >
          {destino === 'zip' && `Baixar ${total} em ZIP`}
          {destino === 'categoria' &&
            (vaiParaGoogleFotos ? `Enviar ${total} ao Google Fotos` : `Enviar ${total} fotos`)}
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

function PainelProgresso({
  progresso,
  onFechar,
  onTentarFalhas,
  onCancelar,
}: {
  progresso: ProgressoExportacaoLote
  onFechar: () => void
  onTentarFalhas: () => void
  onCancelar: () => void
}) {
  const processadas = progresso.concluidas + progresso.falhas.length
  const percentual = progresso.total > 0 ? Math.round((processadas / progresso.total) * 100) : 0
  const titulo = progresso.destino === 'zip' ? 'Gerando o ZIP' : 'Enviando as fotos'

  return (
    <VStack gap={4} alignItems="stretch">
      <Dialog.Title fontSize="md">
        {progresso.finalizada ? 'Exportação terminada' : titulo}
      </Dialog.Title>

      <VStack gap={1.5} alignItems="stretch">
        <Progress.Root value={percentual} size="sm" colorPalette="brand" borderRadius="full">
          <Progress.Track borderRadius="full">
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
        <HStack justify="space-between" fontSize="xs" color="fg.muted">
          <Text truncate>
            {progresso.atualNome ? `Processando ${progresso.atualNome}` : `${percentual}%`}
          </Text>
          <Text fontFamily="mono" flexShrink={0}>
            {processadas} / {progresso.total}
          </Text>
        </HStack>
      </VStack>

      {progresso.finalizada && !progresso.cancelada && (
        <HStack gap={2} color="cirqueira.green.400" fontSize="sm">
          <CircleCheck size={16} />
          <Text>
            {progresso.concluidas} {progresso.concluidas === 1 ? 'foto pronta' : 'fotos prontas'}
            {progresso.destino === 'categoria' &&
              '. Elas aparecem na Central de Mídias em instantes.'}
          </Text>
        </HStack>
      )}
      {progresso.cancelada && (
        <Text fontSize="sm" color="fg.muted">
          Exportação cancelada. {progresso.concluidas} foto(s) já tinham sido processadas.
        </Text>
      )}

      {progresso.falhas.length > 0 && (
        <VStack
          gap={1}
          alignItems="stretch"
          p={2.5}
          borderRadius="lg"
          bg="cirqueira.red.500/8"
          borderWidth="1px"
          borderColor="cirqueira.red.500/25"
        >
          <HStack gap={2} color="cirqueira.red.400" fontSize="xs" fontWeight="medium">
            <CircleAlert size={14} />
            <Text>{progresso.falhas.length} com erro</Text>
          </HStack>
          {progresso.falhas.slice(0, FALHAS_VISIVEIS).map((falha) => (
            <Text key={falha.id} fontSize="11px" color="fg.muted" truncate title={falha.erro}>
              {falha.nome}: {falha.erro}
            </Text>
          ))}
        </VStack>
      )}

      <HStack justify="flex-end" gap={2} pt={3} borderTopWidth="1px" borderColor="border.subtle">
        {!progresso.finalizada && (
          <Button size="sm" variant="ghost" borderRadius="lg" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
        {progresso.finalizada && progresso.falhas.length > 0 && (
          <Button size="sm" variant="outline" borderRadius="lg" onClick={onTentarFalhas}>
            Tentar as com erro de novo
          </Button>
        )}
        {progresso.finalizada && (
          <Button size="sm" colorPalette="brand" borderRadius="lg" onClick={onFechar}>
            Fechar
          </Button>
        )}
      </HStack>
    </VStack>
  )
}
