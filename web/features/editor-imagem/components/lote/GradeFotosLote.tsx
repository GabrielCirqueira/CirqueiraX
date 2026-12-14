import { Button, HStack, IconButton, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { CalendarClock, CheckSquare, Square, Trash2 } from 'lucide-react'
import { memo } from 'react'
import type { AjustesImagem, FotoLote } from '../../types'
import { CartaoFotoLote } from './CartaoFotoLote'
import { MenuAplicarAjustesLote } from './MenuAplicarAjustesLote'

export interface GradeFotosLoteProps {
  fotos: FotoLote[]
  selecionadas: Set<string>
  rotuloAlvo: string
  comparando: boolean
  onAbrir: (id: string) => void
  onAlternarSelecao: (id: string, intervalo: boolean) => void
  onSelecionarTodas: () => void
  onLimparSelecao: () => void
  onAplicarAjustes: (parcial: Partial<AjustesImagem>) => void
  onEditarDatas: () => void
  onRemoverSelecionadas: () => void
}

export const GradeFotosLote = memo(function GradeFotosLote({
  fotos,
  selecionadas,
  rotuloAlvo,
  comparando,
  onAbrir,
  onAlternarSelecao,
  onSelecionarTodas,
  onLimparSelecao,
  onAplicarAjustes,
  onEditarDatas,
  onRemoverSelecionadas,
}: GradeFotosLoteProps) {
  const todasSelecionadas = fotos.length > 0 && selecionadas.size === fotos.length
  const carregando = fotos.filter((foto) => foto.situacao === 'carregando').length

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
        <Button
          size="sm"
          variant="ghost"
          borderRadius="lg"
          onClick={todasSelecionadas ? onLimparSelecao : onSelecionarTodas}
        >
          {todasSelecionadas ? <CheckSquare size={15} /> : <Square size={15} />}
          {todasSelecionadas ? 'Limpar seleção' : 'Selecionar todas'}
        </Button>
        <Text fontSize="xs" color="fg.muted" flex="1" minW="140px">
          {selecionadas.size > 0
            ? `${selecionadas.size} de ${fotos.length} selecionadas`
            : `${fotos.length} fotos · Ctrl ou Shift + clique seleciona`}
          {carregando > 0 && ` · abrindo ${carregando}…`}
        </Text>
        <MenuAplicarAjustesLote
          rotuloAlvo={rotuloAlvo}
          desabilitado={fotos.length === 0}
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
          aria-label="Tirar as selecionadas do lote"
          title="Tirar as selecionadas do lote"
          disabled={selecionadas.size === 0}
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
        {fotos.map((foto) => (
          <CartaoFotoLote
            key={foto.id}
            foto={foto}
            selecionada={selecionadas.has(foto.id)}
            comparando={comparando}
            onAbrir={onAbrir}
            onAlternarSelecao={onAlternarSelecao}
          />
        ))}
      </SimpleGrid>
    </VStack>
  )
})
