import {
  Box,
  Button,
  Checkbox,
  HStack,
  IconButton,
  SegmentGroup,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ChevronsDownUp, ChevronsUpDown, SearchX, X } from 'lucide-react'
import { memo } from 'react'
import type { ItemAzureDevops, LinhaArvoreVisivel, ModoVisualizacao } from '../types'
import type { FormatoCopia, FormatoExportacao } from '../utils'
import { LinhaItemAzureDevops } from './LinhaItemAzureDevops'
import { MenuCopiarAzureDevops } from './MenuCopiarAzureDevops'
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
  marcados: ReadonlySet<number>
  totalMarcados: number
  filtrado: boolean
  onMarcar: (id: number, comShift: boolean) => void
  onMarcarTodos: () => void
  onLimparMarcados: () => void
  onMudarModo: (modo: ModoVisualizacao) => void
  onAlternar: (id: number) => void
  onExpandirTudo: () => void
  onRecolherTudo: () => void
  onSelecionar: (id: number) => void
  onExportar: (formato: FormatoExportacao) => void
  onCopiarTudo: (formato: FormatoCopia) => void
  onCopiarItem: (id: number, formato: FormatoCopia) => void
}

function quantidadeItens(total: number): string {
  return total === 1 ? '1 item' : `${total} itens`
}

function estadoMarcarTodos(marcados: number, total: number): boolean | 'indeterminate' {
  if (marcados === 0) return false
  if (marcados === total) return true
  return 'indeterminate'
}

export const ArvoreItensAzureDevops = memo(function ArvoreItensAzureDevops({
  modo,
  linhas,
  listaFiltrada,
  recolhidos,
  selecionadoId,
  marcados,
  totalMarcados,
  filtrado,
  onMarcar,
  onMarcarTodos,
  onLimparMarcados,
  onMudarModo,
  onAlternar,
  onExpandirTudo,
  onRecolherTudo,
  onSelecionar,
  onExportar,
  onCopiarTudo,
  onCopiarItem,
}: ArvoreItensAzureDevopsProps) {
  const vazio = listaFiltrada.length === 0
  const marcadosVisiveis = listaFiltrada.filter((item) => marcados.has(item.id)).length
  const comMarcados = totalMarcados > 0
  const alvo = comMarcados ? totalMarcados : listaFiltrada.length
  const rotuloAlvo = comMarcados
    ? `${quantidadeItens(totalMarcados)} ${totalMarcados === 1 ? 'marcado' : 'marcados'}`
    : `${quantidadeItens(listaFiltrada.length)} (respeita os filtros)`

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
        <HStack gap={2} flexWrap="wrap">
          <Checkbox.Root
            size="sm"
            colorPalette="blue"
            ps={1.5}
            disabled={vazio}
            checked={estadoMarcarTodos(marcadosVisiveis, listaFiltrada.length)}
            onCheckedChange={() =>
              marcadosVisiveis === listaFiltrada.length ? onLimparMarcados() : onMarcarTodos()
            }
            title="Marcar todos os itens filtrados"
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control cursor="pointer" />
            <Checkbox.Label fontSize="xs" color="fg.muted" fontWeight="normal" cursor="pointer">
              Todos
            </Checkbox.Label>
          </Checkbox.Root>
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
        <HStack gap={2} flexWrap="wrap">
          {comMarcados && (
            <HStack
              gap={1}
              ps={2.5}
              pe={0.5}
              borderRadius="full"
              bg="cirqueira.blue.500/12"
              color={{ base: 'cirqueira.blue.700', _dark: 'cirqueira.blue.300' }}
            >
              <Text fontSize="xs" fontWeight="medium" whiteSpace="nowrap">
                {totalMarcados} {totalMarcados === 1 ? 'marcado' : 'marcados'}
              </Text>
              <IconButton
                aria-label="Desmarcar todos"
                title="Desmarcar todos"
                size="2xs"
                variant="ghost"
                borderRadius="full"
                color="inherit"
                onClick={onLimparMarcados}
              >
                <X size={12} />
              </IconButton>
            </HStack>
          )}
          <MenuCopiarAzureDevops
            variante="botao"
            rotulo={comMarcados ? 'Copiar marcados' : 'Copiar tudo'}
            descricao={rotuloAlvo}
            desabilitado={alvo === 0}
            onCopiar={onCopiarTudo}
          />
          <MenuExportarAzureDevops total={alvo} descricao={rotuloAlvo} onExportar={onExportar} />
        </HStack>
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
                  marcado={marcados.has(linha.item.id)}
                  filtrado={filtrado}
                  onMarcar={onMarcar}
                  onAlternar={onAlternar}
                  onSelecionar={onSelecionar}
                  onCopiar={onCopiarItem}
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
                  marcado={marcados.has(item.id)}
                  filtrado={filtrado}
                  onMarcar={onMarcar}
                  onAlternar={onAlternar}
                  onSelecionar={onSelecionar}
                  onCopiar={onCopiarItem}
                />
              ))}
        </Box>
      )}
    </VStack>
  )
})
