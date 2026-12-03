import { Box } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { memo } from 'react'
import type { AjustesVideo } from '../types'
import {
  montarCamadasCorVideo,
  montarFundoLinhasTv,
  opacidadeGranulacao,
} from '../utils/filtrosVideo'

const TAMANHO_TEXTURA_PX = 160
const INTENSIDADE_RUIDO = 255

const tremerGranulacao = keyframes`
  0% { transform: translate(0, 0); }
  25% { transform: translate(-12%, 8%); }
  50% { transform: translate(9%, -14%); }
  75% { transform: translate(-6%, -5%); }
  100% { transform: translate(0, 0); }
`

let texturaGranulacao: string | null = null

function obterTexturaGranulacao(): string {
  if (texturaGranulacao) return texturaGranulacao
  const canvas = document.createElement('canvas')
  canvas.width = TAMANHO_TEXTURA_PX
  canvas.height = TAMANHO_TEXTURA_PX
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const imagem = ctx.createImageData(TAMANHO_TEXTURA_PX, TAMANHO_TEXTURA_PX)
  for (let i = 0; i < imagem.data.length; i += 4) {
    const valor = Math.random() * INTENSIDADE_RUIDO
    imagem.data[i] = valor
    imagem.data[i + 1] = valor
    imagem.data[i + 2] = valor
    imagem.data[i + 3] = INTENSIDADE_RUIDO
  }
  ctx.putImageData(imagem, 0, 0)
  texturaGranulacao = canvas.toDataURL('image/png')
  return texturaGranulacao
}

export interface CamadasEfeitoVideoProps {
  ajustes: Partial<AjustesVideo>
  animarGranulacao?: boolean
}

/**
 * Prévia dos efeitos que o CSS filter não faz (temperatura, tonalidade, desbotar, granulação e
 * linhas de TV). São só camadas com mistura de cor por cima do vídeo: a GPU compõe sem
 * reprocessar os quadros, então não pesa na reprodução.
 */
export const CamadasEfeitoVideo = memo(function CamadasEfeitoVideo({
  ajustes,
  animarGranulacao = true,
}: CamadasEfeitoVideoProps) {
  const camadasCor = montarCamadasCorVideo(ajustes)
  const granulacao = opacidadeGranulacao(ajustes.granulacao ?? 0)
  const linhas = montarFundoLinhasTv(ajustes.linhasTv ?? 0)

  return (
    <>
      {camadasCor.map((camada) => (
        <Box
          key={`${camada.mistura}-${camada.cor}`}
          position="absolute"
          inset={0}
          pointerEvents="none"
          style={{
            backgroundColor: camada.cor,
            opacity: camada.opacidade,
            mixBlendMode: camada.mistura,
          }}
        />
      ))}
      {granulacao > 0 && (
        <Box position="absolute" inset={0} overflow="hidden" pointerEvents="none">
          <Box
            position="absolute"
            inset="-30%"
            animation={animarGranulacao ? `${tremerGranulacao} 0.4s steps(4) infinite` : undefined}
            willChange={animarGranulacao ? 'transform' : undefined}
            style={{
              backgroundImage: `url(${obterTexturaGranulacao()})`,
              backgroundSize: `${TAMANHO_TEXTURA_PX}px`,
              opacity: granulacao,
              mixBlendMode: 'overlay',
            }}
          />
        </Box>
      )}
      {linhas && (
        <Box
          position="absolute"
          inset={0}
          pointerEvents="none"
          style={{ backgroundImage: linhas }}
        />
      )}
    </>
  )
})
