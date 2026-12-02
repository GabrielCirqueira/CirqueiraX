import { Box, Center, Flex, HStack, IconButton, Portal, Text } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { type KeyboardEvent, type PointerEvent, memo, useRef, useState } from 'react'
import type { HistoriaRetrospectiva, RetrospectivaAnual } from '../../types'
import {
  FUNDOS_SLIDE,
  SLIDES_FUNDO_CLARO,
  duracaoDoSlide,
  interpretarGestoPlayer,
  listarSlidesDisponiveis,
} from '../../utils'
import { FundoAnimado, SEM_MOVIMENTO, animacaoProgresso } from './PecasRetrospectiva'
import { SlideRetrospectiva } from './SlideRetrospectiva'
import type { ImagemDeItem } from './SlidesDestaqueRetrospectiva'

const entradaSlide = keyframes`
  from { opacity: 0; transform: scale(1.04); }
  to { opacity: 1; transform: scale(1); }
`

export interface PlayerRetrospectivaProps {
  aberto: boolean
  onFechar: () => void
  dados: RetrospectivaAnual
  historia?: HistoriaRetrospectiva
  imagemDe: ImagemDeItem
}

export const PlayerRetrospectiva = memo(function PlayerRetrospectiva({
  aberto,
  ...props
}: PlayerRetrospectivaProps) {
  if (!aberto) return null
  return (
    <Portal>
      <ConteudoPlayer {...props} />
    </Portal>
  )
})

interface InicioGesto {
  x: number
  instante: number
}

function ConteudoPlayer({
  onFechar,
  dados,
  historia,
  imagemDe,
}: Omit<PlayerRetrospectivaProps, 'aberto'>) {
  const slides = listarSlidesDisponiveis(dados, historia)
  const [indice, setIndice] = useState(0)
  const [rodada, setRodada] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [segurando, setSegurando] = useState(false)
  const inicioGesto = useRef<InicioGesto | null>(null)
  const chave = slides[indice] ?? 'abertura'
  const ultimo = indice >= slides.length - 1
  const claro = SLIDES_FUNDO_CLARO.has(chave)
  const parado = pausado || segurando

  const irPara = (proximo: number) => {
    setIndice(Math.min(Math.max(proximo, 0), slides.length - 1))
    setRodada((atual) => atual + 1)
  }
  const avancar = () => {
    if (!ultimo) irPara(indice + 1)
  }
  const voltar = () => irPara(indice - 1)
  const rever = () => {
    setPausado(false)
    irPara(0)
  }

  const aoApertar = (evento: PointerEvent<HTMLDivElement>) => {
    inicioGesto.current = { x: evento.clientX, instante: performance.now() }
    setSegurando(true)
  }

  const aoSoltar = (evento: PointerEvent<HTMLDivElement>) => {
    setSegurando(false)
    const inicio = inicioGesto.current
    inicioGesto.current = null
    if (!inicio) return
    const area = evento.currentTarget.getBoundingClientRect()
    const gesto = interpretarGestoPlayer({
      deslocamentoX: evento.clientX - inicio.x,
      duracaoMs: performance.now() - inicio.instante,
      posicaoRelativa: (evento.clientX - area.left) / area.width,
    })
    if (gesto === 'avancar') avancar()
    if (gesto === 'voltar') voltar()
  }

  const aoTeclar = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === 'ArrowRight') avancar()
    if (evento.key === 'ArrowLeft') voltar()
    if (evento.key === 'Escape') onFechar()
    if (evento.key === ' ') {
      evento.preventDefault()
      setPausado((atual) => !atual)
    }
  }

  return (
    <Center
      position="fixed"
      inset={0}
      zIndex="modal"
      bg="cirqueira.musica.tinta"
      outline="none"
      tabIndex={-1}
      ref={(no) => no?.focus()}
      onKeyDown={aoTeclar}
      role="dialog"
      aria-modal="true"
      aria-label={`Retrospectiva ${dados.ano}`}
    >
      <IconButton
        aria-label="Slide anterior"
        display={{ base: 'none', md: 'flex' }}
        position="absolute"
        left="calc(50% - 300px)"
        borderRadius="full"
        bg="cirqueira.musica.vidro"
        color="cirqueira.musica.textoPrincipal"
        disabled={indice === 0}
        onClick={voltar}
      >
        <ChevronLeft />
      </IconButton>
      <IconButton
        aria-label="Próximo slide"
        display={{ base: 'none', md: 'flex' }}
        position="absolute"
        right="calc(50% - 300px)"
        borderRadius="full"
        bg="cirqueira.musica.vidro"
        color="cirqueira.musica.textoPrincipal"
        disabled={ultimo}
        onClick={avancar}
      >
        <ChevronRight />
      </IconButton>

      <Box
        position="relative"
        w={{ base: '100vw', md: '460px' }}
        h={{ base: '100dvh', md: 'min(92vh, 860px)' }}
        borderRadius={{ base: 0, md: '28px' }}
        overflow="hidden"
        color={claro ? 'cirqueira.musica.tinta' : 'cirqueira.musica.textoPrincipal'}
        boxShadow="0 40px 120px rgba(0, 0, 0, 0.6)"
        userSelect="none"
        css={{ touchAction: 'pan-y' }}
      >
        <Box
          key={`fundo-${chave}`}
          position="absolute"
          inset={0}
          animation={`${entradaSlide} 0.6s ease both`}
          css={SEM_MOVIMENTO}
        >
          <FundoAnimado cores={FUNDOS_SLIDE[chave]} />
        </Box>

        <Flex
          position="absolute"
          top={0}
          left={0}
          right={0}
          zIndex={2}
          direction="column"
          gap={3}
          px={3}
          pt={3}
        >
          <HStack gap={1}>
            {slides.map((slide, posicao) => (
              <Box
                key={slide}
                flex={1}
                h="3px"
                borderRadius="full"
                bg="cirqueira.musica.vidroForte"
                overflow="hidden"
              >
                {posicao < indice && <Box h="full" bg="currentColor" />}
                {posicao === indice && (
                  <Box
                    key={`${indice}-${rodada}`}
                    h="full"
                    bg="currentColor"
                    transformOrigin="left"
                    animation={`${animacaoProgresso} ${duracaoDoSlide(slide)}ms linear both`}
                    animationPlayState={parado ? 'paused' : 'running'}
                    onAnimationEnd={avancar}
                  />
                )}
              </Box>
            ))}
          </HStack>
          <HStack justify="space-between">
            <Text fontSize="xs" fontWeight="black" textTransform="uppercase" letterSpacing="0.2em">
              Retrospectiva {dados.ano}
            </Text>
            <HStack gap={1}>
              <IconButton
                aria-label={pausado ? 'Continuar' : 'Pausar'}
                size="sm"
                variant="ghost"
                color="inherit"
                borderRadius="full"
                onClick={() => setPausado((atual) => !atual)}
              >
                {pausado ? <Play size={18} /> : <Pause size={18} />}
              </IconButton>
              <IconButton
                aria-label="Fechar retrospectiva"
                size="sm"
                variant="ghost"
                color="inherit"
                borderRadius="full"
                onClick={onFechar}
              >
                <X size={20} />
              </IconButton>
            </HStack>
          </HStack>
        </Flex>

        <Box
          key={`${chave}-${rodada}`}
          position="absolute"
          inset={0}
          pt="70px"
          pb={6}
          zIndex={1}
          overflowY="auto"
          onPointerDown={aoApertar}
          onPointerUp={aoSoltar}
          onPointerLeave={() => setSegurando(false)}
          onPointerCancel={() => setSegurando(false)}
          animation={`${entradaSlide} 0.5s cubic-bezier(0.22, 1, 0.36, 1) both`}
          css={{
            ...SEM_MOVIMENTO,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <SlideRetrospectiva
            chave={chave}
            dados={dados}
            historia={historia}
            imagemDe={imagemDe}
            onRever={rever}
            onFechar={onFechar}
          />
        </Box>
      </Box>
    </Center>
  )
}
