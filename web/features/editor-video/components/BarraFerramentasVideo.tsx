import { Badge, Box, Flex, Text, VStack } from '@chakra-ui/react'
import { Crop, Palette, Scissors, SlidersHorizontal, Sparkles, Type, Volume2 } from 'lucide-react'
import { memo } from 'react'
import type { AbaFerramentaVideo, AjustesVideo } from '../types'
import {
  contarAjustesAudioAtivos,
  contarAjustesCorAtivos,
  contarAjustesEfeitosAtivos,
  contarAjustesQuadroAtivos,
  contarAjustesTextoAtivos,
  estiloAtivoAtual,
} from '../utils/filtrosVideo'

export interface BarraFerramentasVideoProps {
  abaAtiva: AbaFerramentaVideo
  ajustes: AjustesVideo
  quantidadeTrechos: number
  onSelecionarAba: (aba: AbaFerramentaVideo) => void
}

const ITENS_BARRA: Array<{
  id: AbaFerramentaVideo
  rotulo: string
  icone: typeof Scissors
}> = [
  { id: 'cor', rotulo: 'Cor', icone: SlidersHorizontal },
  { id: 'efeitos', rotulo: 'Efeitos', icone: Sparkles },
  { id: 'cortes', rotulo: 'Cortes', icone: Scissors },
  { id: 'quadro', rotulo: 'Quadro', icone: Crop },
  { id: 'audio', rotulo: 'Áudio', icone: Volume2 },
  { id: 'texto', rotulo: 'Texto', icone: Type },
  { id: 'estilos', rotulo: 'Estilos', icone: Palette },
]

export const BarraFerramentasVideo = memo(function BarraFerramentasVideo({
  abaAtiva,
  ajustes,
  quantidadeTrechos,
  onSelecionarAba,
}: BarraFerramentasVideoProps) {
  const estiloAtual = estiloAtivoAtual(ajustes)
  const contadores: Record<AbaFerramentaVideo, number> = {
    estilos: estiloAtual !== null && estiloAtual.id !== 'original' ? 1 : 0,
    cor: contarAjustesCorAtivos(ajustes),
    efeitos: contarAjustesEfeitosAtivos(ajustes),
    cortes: quantidadeTrechos > 1 ? quantidadeTrechos : 0,
    quadro: contarAjustesQuadroAtivos(ajustes),
    audio: contarAjustesAudioAtivos(ajustes),
    texto: contarAjustesTextoAtivos(ajustes),
  }

  return (
    <Flex
      direction={{ base: 'row', lg: 'column' }}
      w={{ base: 'full', lg: '68px' }}
      flexShrink={0}
      bg="bg.panel"
      borderRightWidth={{ base: '0', lg: '1px' }}
      borderBottomWidth={{ base: '1px', lg: '0' }}
      borderColor="border.subtle"
      p={2}
      gap={1.5}
      justify={{ base: 'space-around', lg: 'flex-start' }}
      align="center"
    >
      {ITENS_BARRA.map((item) => {
        const Icone = item.icone
        const ativo = abaAtiva === item.id
        const contador = contadores[item.id]

        return (
          <Box
            key={item.id}
            as="button"
            position="relative"
            w={{ base: 'auto', lg: '52px' }}
            minW={{ base: '44px', lg: '52px' }}
            py={2}
            px={2}
            borderRadius="xl"
            cursor="pointer"
            bg={ativo ? 'cirqueira.brand.500/14' : 'transparent'}
            color={ativo ? 'cirqueira.brand.400' : 'fg.muted'}
            borderWidth="1px"
            borderColor={ativo ? 'cirqueira.brand.500/35' : 'transparent'}
            transition="all 0.14s ease"
            _hover={{
              bg: ativo ? 'cirqueira.brand.500/18' : 'bg.muted',
              color: ativo ? 'cirqueira.brand.400' : 'fg',
            }}
            onClick={() => onSelecionarAba(item.id)}
          >
            <VStack gap={1}>
              <Icone size={18} strokeWidth={ativo ? 2.2 : 1.8} />
              <Text fontSize="10px" fontWeight={ativo ? 'semibold' : 'medium'} lineHeight="1">
                {item.rotulo}
              </Text>
            </VStack>
            {contador > 0 && (
              <Badge
                position="absolute"
                top="-3px"
                right="-3px"
                size="xs"
                px={1.5}
                minW="16px"
                h="16px"
                justifyContent="center"
                colorPalette={item.id === 'cortes' ? 'orange' : 'brand'}
                variant="solid"
                borderRadius="full"
                fontSize="9px"
              >
                {contador}
              </Badge>
            )}
          </Box>
        )
      })}
    </Flex>
  )
})
