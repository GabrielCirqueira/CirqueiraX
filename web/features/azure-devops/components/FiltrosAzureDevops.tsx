import {
  Box,
  Button,
  Grid,
  HStack,
  Input,
  NativeSelect,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import { FilterX, Search } from 'lucide-react'
import { memo } from 'react'
import type { FiltrosAzureDevops as Filtros, OpcaoFiltro, OpcoesFiltroAzureDevops } from '../types'
import {
  ESCALA_CATEGORIA,
  categoriaDoEstado,
  contarFiltrosAtivos,
  rotuloResponsavel,
  rotuloSprint,
} from '../utils'

export interface FiltrosAzureDevopsProps {
  filtros: Filtros
  opcoes: OpcoesFiltroAzureDevops
  onMudar: (parcial: Partial<Filtros>) => void
  onLimpar: () => void
}

function SeletorFiltro({
  rotulo,
  valor,
  opcoes,
  textoTodos,
  formatar = (texto) => texto,
  onMudar,
}: {
  rotulo: string
  valor: string
  opcoes: OpcaoFiltro[]
  textoTodos: string
  formatar?: (texto: string) => string
  onMudar: (valor: string) => void
}) {
  return (
    <VStack align="stretch" gap={1}>
      <Text fontSize="2xs" fontWeight="semibold" color="fg.subtle" textTransform="uppercase">
        {rotulo}
      </Text>
      <NativeSelect.Root size="sm">
        <NativeSelect.Field
          value={valor}
          onChange={(evento) => onMudar(evento.target.value)}
          bg="bg.muted"
          borderColor={valor === '' ? 'border.subtle' : 'cirqueira.blue.500'}
          borderRadius="8px"
          fontSize="xs"
        >
          <option value="">{textoTodos}</option>
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {formatar(opcao.valor)} ({opcao.total})
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
    </VStack>
  )
}

export const FiltrosAzureDevops = memo(function FiltrosAzureDevops({
  filtros,
  opcoes,
  onMudar,
  onLimpar,
}: FiltrosAzureDevopsProps) {
  const ativos = contarFiltrosAtivos(filtros)

  function alternarEstado(estado: string) {
    onMudar({
      estados: filtros.estados.includes(estado)
        ? filtros.estados.filter((valor) => valor !== estado)
        : [...filtros.estados, estado],
    })
  }

  return (
    <VStack
      align="stretch"
      gap={3}
      p={3}
      bg="bg.panel"
      borderRadius="10px"
      borderWidth="1px"
      borderColor="border.subtle"
    >
      <HStack gap={2} flexWrap="wrap">
        <HStack
          flex={1}
          minW="220px"
          gap={2}
          px={3}
          bg="bg.muted"
          borderRadius="8px"
          borderWidth="1px"
          borderColor={filtros.texto === '' ? 'border.subtle' : 'cirqueira.blue.500'}
          color="fg.subtle"
        >
          <Search size={14} />
          <Input
            size="sm"
            border="none"
            px={0}
            placeholder="Buscar por número, título ou descrição"
            value={filtros.texto}
            onChange={(evento) => onMudar({ texto: evento.target.value })}
            aria-label="Buscar nos itens"
          />
        </HStack>
        <Switch.Root
          size="sm"
          colorPalette="blue"
          checked={filtros.somenteAbertos}
          onCheckedChange={(detalhe) => onMudar({ somenteAbertos: detalhe.checked })}
        >
          <Switch.HiddenInput />
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Label fontSize="xs" color="fg.muted">
            Esconder concluídos
          </Switch.Label>
        </Switch.Root>
        {ativos > 0 && (
          <Button size="xs" variant="ghost" color="fg.muted" onClick={onLimpar}>
            <FilterX size={13} />
            Limpar {ativos === 1 ? '1 filtro' : `${ativos} filtros`}
          </Button>
        )}
      </HStack>

      <Grid templateColumns={{ base: '1fr', sm: 'repeat(3, 1fr)' }} gap={3}>
        <SeletorFiltro
          rotulo="Responsável"
          valor={filtros.responsavel}
          opcoes={opcoes.responsaveis}
          textoTodos="Todas as pessoas"
          formatar={rotuloResponsavel}
          onMudar={(responsavel) => onMudar({ responsavel })}
        />
        <SeletorFiltro
          rotulo="Sprint"
          valor={filtros.sprint}
          opcoes={opcoes.sprints}
          textoTodos="Todas as sprints"
          formatar={rotuloSprint}
          onMudar={(sprint) => onMudar({ sprint })}
        />
        <SeletorFiltro
          rotulo="Tag"
          valor={filtros.tag}
          opcoes={opcoes.tags}
          textoTodos={opcoes.tags.length === 0 ? 'Nenhuma tag nos itens' : 'Todas as tags'}
          onMudar={(tag) => onMudar({ tag })}
        />
      </Grid>

      <HStack gap={1.5} flexWrap="wrap">
        <Text
          fontSize="2xs"
          fontWeight="semibold"
          color="fg.subtle"
          textTransform="uppercase"
          me={1}
        >
          Estado
        </Text>
        {opcoes.estados.map((opcao) => {
          const ativo = filtros.estados.includes(opcao.valor)
          const escala = ESCALA_CATEGORIA[categoriaDoEstado(opcao.valor)]
          return (
            <Box
              as="button"
              key={opcao.valor}
              onClick={() => alternarEstado(opcao.valor)}
              px={2.5}
              py={1}
              borderRadius="full"
              fontSize="xs"
              borderWidth="1px"
              borderColor={ativo ? `cirqueira.${escala}.500` : 'border.subtle'}
              bg={ativo ? `cirqueira.${escala}.500/15` : 'transparent'}
              color={ativo ? `cirqueira.${escala}.400` : 'fg.muted'}
              _hover={{ borderColor: `cirqueira.${escala}.500` }}
              transition="all 0.2s"
            >
              {opcao.valor} · {opcao.total}
            </Box>
          )
        })}
      </HStack>
    </VStack>
  )
})
