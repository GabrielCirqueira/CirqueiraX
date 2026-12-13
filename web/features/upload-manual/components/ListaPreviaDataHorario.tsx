import { Box, HStack, IconButton, Image, Text, VStack } from '@chakra-ui/react'
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Film,
  GripVertical,
  ImageIcon,
} from 'lucide-react'
import { memo, useState } from 'react'
import { formatarDataExibicao } from '../utils/dataCaptura'
import type { ItemDataHorario } from './ModalDataHorarioFila'

interface ListaPreviaDataHorarioProps {
  linhas: Array<{ item: ItemDataHorario; nova: string }>
  onMover?: (origem: number, destino: number) => void
}

const Miniatura = memo(function Miniatura({ item }: { item: ItemDataHorario }) {
  return (
    <Box
      boxSize="44px"
      flexShrink={0}
      borderRadius="6px"
      overflow="hidden"
      bg="bg.muted"
      display="flex"
      alignItems="center"
      justifyContent="center"
      color="fg.subtle"
    >
      {item.miniaturaUrl ? (
        <Image src={item.miniaturaUrl} alt="" boxSize="full" objectFit="cover" draggable={false} />
      ) : item.videoUrl ? (
        <video
          src={`${item.videoUrl}#t=0.5`}
          muted
          preload="metadata"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        >
          <track kind="captions" />
        </video>
      ) : item.ehVideo ? (
        <Film size={18} />
      ) : (
        <ImageIcon size={18} />
      )}
    </Box>
  )
})

export const ListaPreviaDataHorario = memo(function ListaPreviaDataHorario({
  linhas,
  onMover,
}: ListaPreviaDataHorarioProps) {
  const [arrastando, setArrastando] = useState<number | null>(null)
  const [alvo, setAlvo] = useState<number | null>(null)
  const ultimo = linhas.length - 1

  const soltar = (destino: number) => {
    if (arrastando !== null && arrastando !== destino) onMover?.(arrastando, destino)
    setArrastando(null)
    setAlvo(null)
  }

  return (
    <VStack gap={1} align="stretch" maxH="320px" overflowY="auto">
      {linhas.map(({ item, nova }, indice) => (
        <HStack
          key={item.id}
          gap={2}
          p={1}
          borderRadius="8px"
          borderWidth="1px"
          borderColor={alvo === indice ? 'cirqueira.brand.500' : 'transparent'}
          opacity={arrastando === indice ? 0.4 : 1}
          cursor={onMover ? 'grab' : 'default'}
          draggable={Boolean(onMover)}
          onDragStart={() => setArrastando(indice)}
          onDragOver={(e) => {
            e.preventDefault()
            setAlvo(indice)
          }}
          onDrop={(e) => {
            e.preventDefault()
            soltar(indice)
          }}
          onDragEnd={() => {
            setArrastando(null)
            setAlvo(null)
          }}
        >
          {onMover && <GripVertical size={14} style={{ flexShrink: 0, opacity: 0.5 }} />}
          <Text fontSize="11px" color="fg.subtle" w="20px" textAlign="right" flexShrink={0}>
            {indice + 1}
          </Text>
          <Miniatura item={item} />
          <Box flex="1" minW={0}>
            <Text fontSize="xs" truncate title={item.nome}>
              {item.nome}
            </Text>
            <Text fontSize="11px" whiteSpace="nowrap">
              <Text as="span" color="fg.subtle" textDecoration="line-through" mr={1.5}>
                {formatarDataExibicao(item.dataCaptura)}
              </Text>
              {formatarDataExibicao(nova)}
            </Text>
          </Box>
          {onMover && (
            <HStack gap={0} flexShrink={0}>
              <IconButton
                size="2xs"
                variant="ghost"
                aria-label="Mover para o início"
                title="Mover para o início"
                disabled={indice === 0}
                onClick={() => onMover(indice, 0)}
              >
                <ArrowUpToLine />
              </IconButton>
              <IconButton
                size="2xs"
                variant="ghost"
                aria-label="Subir"
                title="Subir"
                disabled={indice === 0}
                onClick={() => onMover(indice, indice - 1)}
              >
                <ArrowUp />
              </IconButton>
              <IconButton
                size="2xs"
                variant="ghost"
                aria-label="Descer"
                title="Descer"
                disabled={indice === ultimo}
                onClick={() => onMover(indice, indice + 1)}
              >
                <ArrowDown />
              </IconButton>
              <IconButton
                size="2xs"
                variant="ghost"
                aria-label="Mover para o fim"
                title="Mover para o fim"
                disabled={indice === ultimo}
                onClick={() => onMover(indice, ultimo)}
              >
                <ArrowDownToLine />
              </IconButton>
            </HStack>
          )}
        </HStack>
      ))}
    </VStack>
  )
})
