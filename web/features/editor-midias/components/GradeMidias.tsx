import { CartaoFotoLote } from '@/features/editor-imagem/components/lote/CartaoFotoLote'
import { MenuAplicarAjustesLote } from '@/features/editor-imagem/components/lote/MenuAplicarAjustesLote'
import type { AjustesImagem, FotoLote } from '@/features/editor-imagem/types'
import {
  Button,
  HStack,
  IconButton,
  Menu,
  Portal,
  SegmentGroup,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { CalendarClock, CheckSquare, ChevronDown, Square, Trash2 } from 'lucide-react'
import { memo } from 'react'
import type { FiltroTipoMidia, VideoLote } from '../types'
import { CartaoVideoLote } from './CartaoVideoLote'

export interface GradeMidiasProps {
  fotos: FotoLote[]
  videos: VideoLote[]
  selecionadasFotos: Set<string>
  selecionadosVideos: Set<string>
  filtro: FiltroTipoMidia
  rotuloAlvo: string
  comparando: boolean
  onFiltrar: (filtro: FiltroTipoMidia) => void
  onAbrirFoto: (id: string) => void
  onAbrirVideo: (id: string) => void
  onAlternarFoto: (id: string, intervalo: boolean) => void
  onAlternarVideo: (id: string, intervalo: boolean) => void
  onSelecionarImagens: () => void
  onSelecionarVideos: () => void
  onSelecionarTudo: () => void
  onLimparSelecao: () => void
  onAplicarAjustes: (parcial: Partial<AjustesImagem>) => void
  onEditarDatas: () => void
  onRemoverSelecionadas: () => void
}

export const GradeMidias = memo(function GradeMidias({
  fotos,
  videos,
  selecionadasFotos,
  selecionadosVideos,
  filtro,
  rotuloAlvo,
  comparando,
  onFiltrar,
  onAbrirFoto,
  onAbrirVideo,
  onAlternarFoto,
  onAlternarVideo,
  onSelecionarImagens,
  onSelecionarVideos,
  onSelecionarTudo,
  onLimparSelecao,
  onAplicarAjustes,
  onEditarDatas,
  onRemoverSelecionadas,
}: GradeMidiasProps) {
  const total = fotos.length + videos.length
  const totalSelecionadas = selecionadasFotos.size + selecionadosVideos.size
  const tudoSelecionado = total > 0 && totalSelecionadas === total
  const mostrarFotos = filtro !== 'videos'
  const mostrarVideos = filtro !== 'imagens'
  const carregando =
    fotos.filter((foto) => foto.situacao === 'carregando').length +
    videos.filter((video) => video.situacao === 'carregando').length

  return (
    <VStack gap={0} alignItems="stretch" h="full" minH={0}>
      <HStack
        gap={2}
        px={3}
        py={2}
        borderBottomWidth="1px"
        borderColor="border.subtle"
        bg="bg.panel"
        flexWrap="wrap"
      >
        <SegmentGroup.Root
          size="sm"
          value={filtro}
          onValueChange={({ value }) => onFiltrar(value as FiltroTipoMidia)}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items
            items={[
              { value: 'todas', label: `Tudo (${total})` },
              {
                value: 'imagens',
                label: `Imagens (${fotos.length})`,
                disabled: fotos.length === 0,
              },
              {
                value: 'videos',
                label: `Vídeos (${videos.length})`,
                disabled: videos.length === 0,
              },
            ]}
          />
        </SegmentGroup.Root>
        <Menu.Root positioning={{ placement: 'bottom-start' }}>
          <Menu.Trigger asChild>
            <Button size="sm" variant="ghost" borderRadius="lg">
              {tudoSelecionado ? <CheckSquare size={15} /> : <Square size={15} />}
              Selecionar
              <ChevronDown size={13} />
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="220px">
                <Menu.Item value="tudo" onClick={onSelecionarTudo}>
                  Tudo ({total})
                </Menu.Item>
                <Menu.Item
                  value="imagens"
                  disabled={fotos.length === 0}
                  onClick={onSelecionarImagens}
                >
                  Todas as imagens ({fotos.length})
                </Menu.Item>
                <Menu.Item
                  value="videos"
                  disabled={videos.length === 0}
                  onClick={onSelecionarVideos}
                >
                  Todos os vídeos ({videos.length})
                </Menu.Item>
                <Menu.Item
                  value="limpar"
                  disabled={totalSelecionadas === 0}
                  onClick={onLimparSelecao}
                >
                  Limpar seleção
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
        <Text fontSize="xs" color="fg.muted" flex="1" minW="140px">
          {totalSelecionadas > 0
            ? `${totalSelecionadas} de ${total} selecionadas`
            : 'Ctrl ou Shift + clique seleciona'}
          {carregando > 0 && ` · abrindo ${carregando}…`}
        </Text>
        <MenuAplicarAjustesLote
          rotuloAlvo={rotuloAlvo}
          desabilitado={total === 0}
          onAplicar={onAplicarAjustes}
        />
        <Button size="sm" variant="outline" borderRadius="lg" onClick={onEditarDatas}>
          <CalendarClock size={15} />
          Data e horário
        </Button>
        <IconButton
          size="sm"
          variant="ghost"
          borderRadius="lg"
          color="fg.muted"
          _hover={{ color: 'cirqueira.red.500' }}
          aria-label="Tirar as selecionadas"
          title="Tirar as selecionadas"
          disabled={totalSelecionadas === 0}
          onClick={onRemoverSelecionadas}
        >
          <Trash2 size={16} />
        </IconButton>
      </HStack>

      <SimpleGrid
        flex="1"
        minH={0}
        overflowY="auto"
        p={{ base: 2, md: 4 }}
        gap={{ base: 2, md: 3 }}
        templateColumns={{
          base: 'repeat(auto-fill, minmax(140px, 1fr))',
          md: 'repeat(auto-fill, minmax(220px, 1fr))',
        }}
        alignContent="start"
      >
        {mostrarVideos &&
          videos.map((video) => (
            <CartaoVideoLote
              key={video.id}
              video={video}
              selecionado={selecionadosVideos.has(video.id)}
              onAbrir={onAbrirVideo}
              onAlternarSelecao={onAlternarVideo}
            />
          ))}
        {mostrarFotos &&
          fotos.map((foto) => (
            <CartaoFotoLote
              key={foto.id}
              foto={foto}
              selecionada={selecionadasFotos.has(foto.id)}
              comparando={comparando}
              onAbrir={onAbrirFoto}
              onAlternarSelecao={onAlternarFoto}
            />
          ))}
      </SimpleGrid>
    </VStack>
  )
})
