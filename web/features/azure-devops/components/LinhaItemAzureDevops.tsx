import { iniciaisNome } from '@/shared/utils/iniciaisNome'
import { Avatar, Box, Checkbox, HStack, IconButton, Text } from '@chakra-ui/react'
import { ChevronRight, Repeat } from 'lucide-react'
import { memo } from 'react'
import type { ItemAzureDevops } from '../types'
import { type FormatoCopia, categoriaDoEstado } from '../utils'
import { MenuCopiarAzureDevops } from './MenuCopiarAzureDevops'
import { SeloEstado, SeloTipo } from './PecasAzureDevops'

const RECUO_POR_NIVEL_PX = 18
const RECUO_MAXIMO_PX = 160

export interface LinhaItemAzureDevopsProps {
  item: ItemAzureDevops
  nivel: number
  mostrarHierarquia: boolean
  podeExpandir: boolean
  recolhido: boolean
  correspondeFiltro: boolean
  selecionado: boolean
  marcado: boolean
  onMarcar: (id: number, comShift: boolean) => void
  onAlternar: (id: number) => void
  onSelecionar: (id: number) => void
  onCopiar: (id: number, formato: FormatoCopia) => void
}

function corFundo(selecionado: boolean, marcado: boolean): string {
  if (selecionado) return 'cirqueira.blue.500/12'
  if (marcado) return 'cirqueira.blue.500/6'
  return 'transparent'
}

export const LinhaItemAzureDevops = memo(function LinhaItemAzureDevops({
  item,
  nivel,
  mostrarHierarquia,
  podeExpandir,
  recolhido,
  correspondeFiltro,
  selecionado,
  marcado,
  onMarcar,
  onAlternar,
  onSelecionar,
  onCopiar,
}: LinhaItemAzureDevopsProps) {
  const concluido = categoriaDoEstado(item.estado) === 'concluido'
  const recuo = mostrarHierarquia ? Math.min(nivel * RECUO_POR_NIVEL_PX, RECUO_MAXIMO_PX) : 0

  return (
    <HStack
      className="group"
      role="treeitem"
      aria-selected={selecionado}
      aria-expanded={podeExpandir ? !recolhido : undefined}
      gap={2}
      ps="6px"
      pe={2}
      py={1.5}
      borderRadius="8px"
      cursor="pointer"
      bg={corFundo(selecionado, marcado)}
      borderWidth="1px"
      borderColor={selecionado ? 'cirqueira.blue.500/50' : 'transparent'}
      opacity={correspondeFiltro ? 1 : 0.45}
      _hover={{ bg: selecionado ? 'cirqueira.blue.500/15' : 'bg.muted' }}
      transition="background 0.15s, opacity 0.2s"
      onClick={() => onSelecionar(item.id)}
    >
      <Checkbox.Root
        size="sm"
        colorPalette="blue"
        flexShrink={0}
        checked={marcado}
        aria-label={`Marcar #${item.id}`}
        onMouseDown={(evento) => {
          if (evento.shiftKey) evento.preventDefault()
        }}
        onClick={(evento) => {
          evento.stopPropagation()
          evento.preventDefault()
          onMarcar(item.id, evento.shiftKey)
        }}
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control cursor="pointer" />
      </Checkbox.Root>
      {recuo > 0 && <Box w={`${recuo}px`} flexShrink={0} />}
      {mostrarHierarquia &&
        (podeExpandir ? (
          <IconButton
            aria-label={recolhido ? 'Expandir' : 'Recolher'}
            size="2xs"
            variant="ghost"
            color="fg.subtle"
            onClick={(evento) => {
              evento.stopPropagation()
              onAlternar(item.id)
            }}
          >
            <Box
              display="inline-flex"
              transform={recolhido ? 'rotate(0deg)' : 'rotate(90deg)'}
              transition="transform 0.2s"
            >
              <ChevronRight size={14} />
            </Box>
          </IconButton>
        ) : (
          <Box w="24px" flexShrink={0} />
        ))}

      <SeloTipo tipo={item.tipo} compacto />
      <Text fontSize="xs" color="fg.subtle" fontFamily="mono" flexShrink={0}>
        #{item.id}
      </Text>
      <Text
        fontSize="sm"
        color={concluido ? 'fg.muted' : 'fg'}
        textDecoration={concluido ? 'line-through' : 'none'}
        textDecorationColor="fg.subtle"
        fontWeight={nivel === 0 && mostrarHierarquia ? 'bold' : 'medium'}
        truncate
        flex={1}
        minW={0}
        title={item.titulo}
      >
        {item.titulo}
      </Text>

      {item.totalFilhos > 0 && recolhido && (
        <Text fontSize="2xs" color="fg.subtle" flexShrink={0}>
          +{item.totalFilhos}
        </Text>
      )}
      {item.sprint && (
        <HStack
          gap={1}
          color="fg.subtle"
          flexShrink={0}
          display={{ base: 'none', lg: 'flex' }}
          title={item.sprintCaminho ?? undefined}
        >
          <Repeat size={11} />
          <Text fontSize="2xs" maxW="110px" truncate>
            {item.sprint}
          </Text>
        </HStack>
      )}
      <SeloEstado estado={item.estado} />
      <MenuCopiarAzureDevops
        variante="icone"
        rotulo={item.totalFilhos > 0 ? `Copiar #${item.id} e tudo abaixo` : `Copiar #${item.id}`}
        descricao={
          item.totalFilhos > 0
            ? `#${item.id} e todos os itens abaixo dele`
            : `#${item.id} com todos os campos`
        }
        onCopiar={(formato) => onCopiar(item.id, formato)}
      />
      <Avatar.Root
        size="2xs"
        flexShrink={0}
        bg={item.responsavel ? 'cirqueira.indigo.500/25' : 'bg.muted'}
        color={item.responsavel ? 'cirqueira.indigo.300' : 'fg.subtle'}
        title={item.responsavel?.nome ?? 'Sem responsável'}
      >
        <Avatar.Fallback fontSize="2xs">
          {item.responsavel ? iniciaisNome(item.responsavel.nome) : '–'}
        </Avatar.Fallback>
      </Avatar.Root>
    </HStack>
  )
})
