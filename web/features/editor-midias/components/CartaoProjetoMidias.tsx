import { tempoRelativo } from '@/shared/utils/formatarData'
import {
  Box,
  HStack,
  IconButton,
  Image,
  Menu,
  Portal,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Film, Images, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { montarUrlMiniaturaItemProjeto } from '../api'
import type { ProjetoMidiasResumo } from '../types'
import { montarRotaProjetoMidias } from '../utils/rotas'

export interface CartaoProjetoMidiasProps {
  projeto: ProjetoMidiasResumo
  onRenomear: (projeto: ProjetoMidiasResumo) => void
  onApagar: (projeto: ProjetoMidiasResumo) => void
}

function descreverConteudo(projeto: ProjetoMidiasResumo): string {
  const partes = [
    projeto.totalImagens > 0 &&
      `${projeto.totalImagens} ${projeto.totalImagens === 1 ? 'foto' : 'fotos'}`,
    projeto.totalVideos > 0 &&
      `${projeto.totalVideos} ${projeto.totalVideos === 1 ? 'vídeo' : 'vídeos'}`,
  ].filter(Boolean)
  return partes.length > 0 ? partes.join(' · ') : 'Sem mídias'
}

export const CartaoProjetoMidias = memo(function CartaoProjetoMidias({
  projeto,
  onRenomear,
  onApagar,
}: CartaoProjetoMidiasProps) {
  const rota = montarRotaProjetoMidias(projeto.uuid)
  return (
    <VStack
      gap={0}
      alignItems="stretch"
      borderRadius="xl"
      borderWidth="1px"
      borderColor="border.subtle"
      bg="bg.panel"
      overflow="hidden"
      transition="border-color 0.15s, transform 0.15s"
      _hover={{ borderColor: 'cirqueira.brand.500/50', transform: 'translateY(-1px)' }}
    >
      <Link to={rota} aria-label={`Abrir ${projeto.titulo}`}>
        <Box aspectRatio="4 / 3" bg="bg.muted" position="relative">
          {projeto.capas.length > 0 ? (
            <SimpleGrid columns={projeto.capas.length > 1 ? 2 : 1} gap="1px" h="full">
              {projeto.capas.map((itemUuid) => (
                <Image
                  key={itemUuid}
                  src={montarUrlMiniaturaItemProjeto(projeto.uuid, itemUuid)}
                  alt=""
                  w="full"
                  h="full"
                  objectFit="cover"
                  loading="lazy"
                  draggable={false}
                />
              ))}
            </SimpleGrid>
          ) : (
            <VStack h="full" justify="center" color="fg.subtle">
              {projeto.totalVideos > projeto.totalImagens ? (
                <Film size={28} />
              ) : (
                <Images size={28} />
              )}
            </VStack>
          )}
        </Box>
      </Link>
      <HStack justify="space-between" align="flex-start" gap={2} p={3}>
        <VStack gap={0.5} alignItems="flex-start" minW={0}>
          <Link to={rota}>
            <Text fontSize="sm" fontWeight="semibold" lineClamp={2} lineHeight="1.3">
              {projeto.titulo}
            </Text>
          </Link>
          <Text fontSize="xs" color="fg.muted">
            {descreverConteudo(projeto)}
          </Text>
          <Text fontSize="xs" color="fg.subtle">
            Editado {tempoRelativo(projeto.atualizadoEm)}
          </Text>
        </VStack>
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <IconButton
              size="xs"
              variant="ghost"
              borderRadius="lg"
              color="fg.muted"
              aria-label="Opções do projeto"
            >
              <MoreVertical size={15} />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="160px">
                <Menu.Item value="renomear" onClick={() => onRenomear(projeto)}>
                  <Pencil size={14} />
                  Renomear
                </Menu.Item>
                <Menu.Item
                  value="apagar"
                  color="cirqueira.red.400"
                  onClick={() => onApagar(projeto)}
                >
                  <Trash2 size={14} />
                  Apagar projeto
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>
    </VStack>
  )
})
