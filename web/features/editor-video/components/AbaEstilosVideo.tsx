import { Box, HStack, Image, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { Palette } from 'lucide-react'
import { memo } from 'react'
import type { AjustesVideo } from '../types'
import {
  INTENSIDADE_ESTILO_MINIMA,
  PASSO_INTENSIDADE_ESTILO,
  PRESETS_COR_VIDEO,
  ajustesDoEstilo,
  estiloAtivoAtual,
  montarCssFilterVideo,
} from '../utils/filtrosVideo'
import { CamadasEfeitoVideo } from './CamadasEfeitoVideo'
import { ControleSlider, TituloSecaoVideo } from './ControlesAjusteVideo'

const INTENSIDADE_CHEIA = 100
const ID_ESTILO_ORIGINAL = 'original'

export interface AbaEstilosVideoProps {
  ajustes: AjustesVideo
  quadroReferencia: string | null
  onRegistrarHistorico: () => void
  onAplicarEstilo: (presetId: string, intensidade?: number, salvarNoHistorico?: boolean) => void
}

export const AbaEstilosVideo = memo(function AbaEstilosVideo({
  ajustes,
  quadroReferencia,
  onRegistrarHistorico,
  onAplicarEstilo,
}: AbaEstilosVideoProps) {
  const estiloAtual = estiloAtivoAtual(ajustes)
  const estiloComIntensidade =
    estiloAtual !== null && estiloAtual.id !== ID_ESTILO_ORIGINAL ? estiloAtual : null
  const rotuloEstiloAtual = PRESETS_COR_VIDEO.find(
    (preset) => preset.id === estiloComIntensidade?.id
  )?.rotulo

  return (
    <VStack gap={4} align="stretch">
      <TituloSecaoVideo
        titulo="Estilos prontos"
        detalhe="Um clique aplica cor, contraste e efeitos de uma vez. Depois dá para refinar na aba Cor."
      />

      {estiloComIntensidade && (
        <Box
          p={3}
          borderRadius="xl"
          bg="cirqueira.brand.500/8"
          borderWidth="1px"
          borderColor="cirqueira.brand.500/30"
        >
          <ControleSlider
            rotulo={`Intensidade do estilo ${rotuloEstiloAtual ?? ''}`}
            valor={estiloComIntensidade.intensidade}
            min={INTENSIDADE_ESTILO_MINIMA}
            max={INTENSIDADE_CHEIA}
            padrao={INTENSIDADE_CHEIA}
            passo={PASSO_INTENSIDADE_ESTILO}
            sufixo="%"
            onIniciarArraste={onRegistrarHistorico}
            onChange={(valor) => onAplicarEstilo(estiloComIntensidade.id, valor, false)}
          />
        </Box>
      )}

      {estiloAtual === null && (
        <HStack
          gap={2}
          p={2.5}
          borderRadius="lg"
          bg="bg.canvas"
          borderWidth="1px"
          borderColor="border.subtle"
        >
          <Palette size={13} />
          <Text fontSize="11px" color="fg.muted" lineHeight="1.4">
            Ajuste personalizado. Escolha um estilo abaixo para recomeçar a partir dele.
          </Text>
        </HStack>
      )}

      <SimpleGrid columns={2} gap={2}>
        {PRESETS_COR_VIDEO.map((preset) => {
          const ativo = estiloAtual?.id === preset.id
          const ajustesMiniatura = ajustesDoEstilo(preset)
          const filtroPreset = montarCssFilterVideo(ajustesMiniatura)
          return (
            <Box
              key={preset.id}
              as="button"
              borderRadius="xl"
              overflow="hidden"
              borderWidth="1.5px"
              borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
              bg="bg.canvas"
              cursor="pointer"
              textAlign="left"
              transition="all 0.14s ease"
              _hover={{ borderColor: ativo ? 'cirqueira.brand.500' : 'border' }}
              onClick={() => onAplicarEstilo(preset.id)}
            >
              <Box h="58px" bg="cirqueira.grey.900" overflow="hidden" position="relative">
                {quadroReferencia ? (
                  <Image
                    src={quadroReferencia}
                    alt={preset.rotulo}
                    w="full"
                    h="full"
                    objectFit="cover"
                    style={{ filter: filtroPreset }}
                  />
                ) : (
                  <Box
                    w="full"
                    h="full"
                    bgGradient="to-r"
                    gradientFrom="cirqueira.brand.700"
                    gradientTo="cirqueira.orange.500"
                    style={{ filter: filtroPreset }}
                  />
                )}
                <CamadasEfeitoVideo ajustes={ajustesMiniatura} animarGranulacao={false} />
              </Box>
              <HStack px={2.5} py={1.5} justify="space-between">
                <Text
                  fontSize="11px"
                  fontWeight={ativo ? 'semibold' : 'medium'}
                  color={ativo ? 'cirqueira.brand.400' : 'fg'}
                >
                  {preset.rotulo}
                </Text>
                {ativo && estiloAtual && estiloAtual.intensidade < INTENSIDADE_CHEIA && (
                  <Text fontSize="10px" fontFamily="mono" color="cirqueira.brand.400">
                    {estiloAtual.intensidade}%
                  </Text>
                )}
                {ativo && estiloAtual?.intensidade === INTENSIDADE_CHEIA && (
                  <Box boxSize={1.5} borderRadius="full" bg="cirqueira.brand.400" />
                )}
              </HStack>
            </Box>
          )
        })}
      </SimpleGrid>
    </VStack>
  )
})
