import { Box, Button, HStack, SegmentGroup, Text, VStack } from '@chakra-ui/react'
import { ChevronsDownUp, ChevronsUpDown, SearchX } from 'lucide-react'
import { memo } from 'react'
import type { ItemAzureDevops, LinhaArvoreVisivel, ModoVisualizacao } from '../types'
import type { FormatoExportacao } from '../utils'
import { LinhaItemAzureDevops } from './LinhaItemAzureDevops'
import { MenuExportarAzureDevops } from './MenuExportarAzureDevops'

const MODOS: Array<{ value: ModoVisualizacao; label: string }> = [
  { value: 'arvore', label: 'Árvore' },
  { value: 'lista', label: 'Lista' },
]

export interface ArvoreItensAzureDevopsProps {
  modo: ModoVisualizacao
  linhas: LinhaArvoreVisivel[]
  listaFiltrada: ItemAzureDevops[]
  recolhidos: ReadonlySet<number>
  selecionadoId: number | null
  onMudarModo: (modo: ModoVisualizacao) => void
  onAlternar: (id: number) => void
  onExpandirTudo: () => void
  onRecolherTudo: () => void
  onSelecionar: (id: number) => void
  onExportar: (formato: FormatoExportacao) => void
  onCopiarLista: () => void
}

export const ArvoreItensAzureDevops = memo(function ArvoreItensAzureDevops({
  modo,
  linhas,
  listaFiltrada,
  recolhidos,
  selecionadoId,
  onMudarModo,
  onAlternar,
  onExpandirTudo,
  onRecolherTudo,
  onSelecionar,
  onExportar,
  onCopiarLista,
}: ArvoreItensAzureDevopsProps) {
  const vazio = listaFiltrada.length === 0

  return (
    <VStack
      align="stretch"
      gap={0}
      bg="bg.panel"
      borderRadius="10px"
      borderWidth="1px"
      borderColor="border.subtle"
      overflow="hidden"
    >
      <HStack
        gap={2}
        px={3}
        py={2}
        borderBottomWidth="1px"
        borderColor="border.subtle"
        flexWrap="wrap"
        justify="space-between"
      >
        <HStack gap={2}>
          <SegmentGroup.Root
            size="xs"
            value={modo}
            onValueChange={(detalhe) => onMudarModo(detalhe.value as ModoVisualizacao)}
          >
            <SegmentGroup.Indicator />
            <SegmentGroup.Items items={MODOS} />
          </SegmentGroup.Root>
          {modo === 'arvore' && (
            <>
              <Button size="xs" variant="ghost" color="fg.muted" onClick={onExpandirTudo}>
                <ChevronsUpDown size={13} />
                Expandir
              </Button>
              <Button size="xs" variant="ghost" color="fg.muted" onClick={onRecolherTudo}>
                <ChevronsDownUp size={13} />
                Recolher
              </Button>
            </>
          )}
        </HStack>
        <MenuExportarAzureDevops
          total={listaFiltrada.length}
          onExportar={onExportar}
          onCopiarLista={onCopiarLista}
        />
      </HStack>

      {vazio ? (
        <VStack py={12} gap={2} color="fg.subtle">
          <SearchX size={28} />
          <Text fontSize="sm">Nenhum item passa pelos filtros</Text>
        </VStack>
      ) : (
        <Box role="tree" p={1.5} maxH={{ base: 'none', lg: '70vh' }} overflowY="auto">
          {modo === 'arvore'
            ? linhas.map((linha) => (
                <LinhaItemAzureDevops
                  key={linha.item.id}
                  item={linha.item}
                  nivel={linha.nivel}
                  mostrarHierarquia
                  podeExpandir={linha.temFilhosVisiveis}
                  recolhido={recolhidos.has(linha.item.id)}
                  correspondeFiltro={linha.correspondeFiltro}
                  selecionado={selecionadoId === linha.item.id}
                  onAlternar={onAlternar}
                  onSelecionar={onSelecionar}
                />
              ))
            : listaFiltrada.map((item) => (
                <LinhaItemAzureDevops
                  key={item.id}
                  item={item}
                  nivel={item.nivel}
                  mostrarHierarquia={false}
                  podeExpandir={false}
                  recolhido={false}
                  correspondeFiltro
                  selecionado={selecionadoId === item.id}
                  onAlternar={onAlternar}
                  onSelecionar={onSelecionar}
                />
              ))}
        </Box>
      )}
    </VStack>
  )
})
