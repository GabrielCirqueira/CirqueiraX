import { useMountEffect } from '@/shared/hooks'
import { Box, type BoxProps, Text, type TextProps } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { type ReactNode, memo, useState } from 'react'
import { formatarNumeroPtBr } from '../../utils'

export const animacaoSurgir = keyframes`
  from { opacity: 0; transform: translateY(28px) scale(0.98); filter: blur(6px); }
  to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
`

export const animacaoEstourar = keyframes`
  0% { opacity: 0; transform: scale(0.4) rotate(-8deg); }
  60% { opacity: 1; transform: scale(1.08) rotate(2deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
`

export const animacaoFlutuar = keyframes`
  0% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(8%, -6%) scale(1.12); }
  66% { transform: translate(-6%, 8%) scale(0.92); }
  100% { transform: translate(0, 0) scale(1); }
`

export const animacaoGirar = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

export const animacaoCrescerLargura = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`

export const animacaoCrescerAltura = keyframes`
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
`

export const animacaoProgresso = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`

export const animacaoBrilho = keyframes`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`

export const SEM_MOVIMENTO = {
  '@media (prefers-reduced-motion: reduce)': { animation: 'none !important' },
}

const CURVA_SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)'

export interface SurgirProps extends BoxProps {
  atraso?: number
  duracao?: number
  estourar?: boolean
}

export const Surgir = memo(function Surgir({
  atraso = 0,
  duracao = 0.7,
  estourar = false,
  children,
  ...props
}: SurgirProps) {
  const animacao = estourar ? animacaoEstourar : animacaoSurgir
  return (
    <Box
      animation={`${animacao} ${duracao}s ${CURVA_SUAVE} ${atraso}s both`}
      css={SEM_MOVIMENTO}
      {...props}
    >
      {children}
    </Box>
  )
})

const BOLHAS = [
  { top: '-12%', left: '-18%', tamanho: '70%', duracao: 14, atraso: 0, indiceCor: 1 },
  { top: '45%', left: '40%', tamanho: '80%', duracao: 18, atraso: -4, indiceCor: 2 },
  { top: '10%', left: '55%', tamanho: '45%', duracao: 11, atraso: -7, indiceCor: 1 },
] as const

export interface FundoAnimadoProps {
  cores: readonly [string, string, string]
}

export const FundoAnimado = memo(function FundoAnimado({ cores }: FundoAnimadoProps) {
  return (
    <Box position="absolute" inset={0} bg={cores[0]} overflow="hidden" pointerEvents="none">
      {BOLHAS.map((bolha) => (
        <Box
          key={`${bolha.top}-${bolha.left}`}
          position="absolute"
          top={bolha.top}
          left={bolha.left}
          w={bolha.tamanho}
          aspectRatio="1"
          borderRadius="full"
          bg={cores[bolha.indiceCor]}
          filter="blur(60px)"
          opacity={0.85}
          animation={`${animacaoFlutuar} ${bolha.duracao}s ease-in-out ${bolha.atraso}s infinite`}
          css={SEM_MOVIMENTO}
        />
      ))}
      <Box
        position="absolute"
        inset={0}
        opacity={0.08}
        backgroundImage="radial-gradient(currentColor 1px, transparent 1px)"
        backgroundSize="6px 6px"
      />
    </Box>
  )
})

export function RotuloSlide({ children, ...props }: TextProps) {
  return (
    <Text
      fontSize={{ base: 'xs', md: 'sm' }}
      fontWeight="bold"
      textTransform="uppercase"
      letterSpacing="0.2em"
      opacity={0.85}
      {...props}
    >
      {children}
    </Text>
  )
}

export function TituloSlide({ children, ...props }: TextProps) {
  return (
    <Text
      as="h3"
      fontSize={{ base: '3xl', md: '4xl' }}
      fontWeight="black"
      lineHeight="1.05"
      letterSpacing="-0.02em"
      {...props}
    >
      {children}
    </Text>
  )
}

export interface ContadorAnimadoProps {
  valor: number
  duracaoMs?: number
  formatar?: (valor: number) => string
}

export const ContadorAnimado = memo(function ContadorAnimado({
  valor,
  duracaoMs = 1800,
  formatar = (numero) => formatarNumeroPtBr(Math.round(numero)),
}: ContadorAnimadoProps) {
  const reduzido =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [atual, setAtual] = useState(reduzido ? valor : 0)

  useMountEffect(() => {
    if (reduzido) return
    const inicio = performance.now()
    let quadro = 0
    const passo = (agora: number) => {
      const progresso = Math.min(1, (agora - inicio) / duracaoMs)
      const suavizado = 1 - (1 - progresso) ** 4
      setAtual(valor * suavizado)
      if (progresso < 1) {
        quadro = requestAnimationFrame(passo)
      }
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  })

  return <>{formatar(atual)}</>
})

export interface DiscoGirandoProps {
  children: ReactNode
  tamanho: BoxProps['boxSize']
}

export const DiscoGirando = memo(function DiscoGirando({ children, tamanho }: DiscoGirandoProps) {
  return (
    <Box position="relative" boxSize={tamanho} flexShrink={0}>
      <Box
        position="absolute"
        inset="-6%"
        borderRadius="full"
        bg="cirqueira.musica.tinta"
        animation={`${animacaoGirar} 6s linear infinite`}
        css={SEM_MOVIMENTO}
        backgroundImage="repeating-radial-gradient(circle, transparent 0 3px, rgba(255,255,255,0.06) 3px 4px)"
      />
      <Box position="relative" boxSize="full" borderRadius="full" overflow="hidden">
        {children}
      </Box>
    </Box>
  )
})
