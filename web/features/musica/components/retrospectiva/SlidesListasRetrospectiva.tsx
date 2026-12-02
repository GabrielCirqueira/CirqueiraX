import { useMountEffect } from '@/shared/hooks'
import { Box, Grid, HStack, Text, VStack } from '@chakra-ui/react'
import { type ReactNode, memo, useState } from 'react'
import {
  converterDataUtc,
  encontrarMesMaisIntenso,
  formatarDataExtensa,
  formatarNomeMes,
  formatarNomeMesAbreviado,
  formatarNumeroPtBr,
  montarQuadroCorrida,
  topParaSlide,
  ultimoMesComDados,
} from '../../utils'
import { CapaMusica } from '../CapaMusica'
import {
  ContadorAnimado,
  RotuloSlide,
  SEM_MOVIMENTO,
  Surgir,
  TituloSlide,
  animacaoCrescerAltura,
} from './PecasRetrospectiva'
import type { SlideBaseProps } from './SlidesDestaqueRetrospectiva'

const INTERVALO_CORRIDA_MS = 650
const ALTURA_LINHA_CORRIDA = 64

interface LinhaTopoSlideProps {
  posicao: number
  capa: ReactNode
  titulo: string
  subtitulo: string
  atraso: number
}

function LinhaTopoSlide({ posicao, capa, titulo, subtitulo, atraso }: LinhaTopoSlideProps) {
  const primeiro = posicao === 1
  return (
    <Surgir atraso={atraso} w="full">
      <HStack gap={{ base: 3, md: 4 }} w="full" minW={0}>
        <Text
          w={primeiro ? '40px' : '32px'}
          fontSize={primeiro ? '4xl' : '2xl'}
          fontWeight="black"
          textAlign="center"
          lineHeight="1"
        >
          {posicao}
        </Text>
        {capa}
        <VStack align="flex-start" gap={0} minW={0} flex={1}>
          <Text fontSize={primeiro ? 'xl' : 'md'} fontWeight="black" truncate maxW="full">
            {titulo}
          </Text>
          <Text fontSize="xs" fontWeight="semibold" opacity={0.75} truncate maxW="full">
            {subtitulo}
          </Text>
        </VStack>
      </HStack>
    </Surgir>
  )
}

export const SlideTopMusicas = memo(function SlideTopMusicas({ dados, imagemDe }: SlideBaseProps) {
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>As que mais tocaram</RotuloSlide>
        <TituloSlide mt={1}>Suas top músicas</TituloSlide>
      </Surgir>
      <VStack align="stretch" gap={4}>
        {topParaSlide(dados.topMusicas).map((musica, indice) => (
          <LinhaTopoSlide
            key={`${musica.nomeFaixa}-${musica.artista}`}
            posicao={indice + 1}
            atraso={0.3 + indice * 0.18}
            capa={
              <CapaMusica
                url={imagemDe(musica)}
                alt={musica.album}
                boxSize={indice === 0 ? '76px' : '56px'}
                borderRadius="8px"
                boxShadow="0 10px 24px rgba(0, 0, 0, 0.4)"
              />
            }
            titulo={musica.nomeFaixa}
            subtitulo={`${musica.artista} · ${formatarNumeroPtBr(musica.streams)} streams`}
          />
        ))}
      </VStack>
    </VStack>
  )
})

export const SlideTopArtistas = memo(function SlideTopArtistas({
  dados,
  imagemDe,
}: SlideBaseProps) {
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Quem dominou seus fones</RotuloSlide>
        <TituloSlide mt={1}>Seus top artistas</TituloSlide>
      </Surgir>
      <VStack align="stretch" gap={4}>
        {topParaSlide(dados.topArtistas).map((artista, indice) => (
          <LinhaTopoSlide
            key={artista.nome}
            posicao={indice + 1}
            atraso={0.3 + indice * 0.18}
            capa={
              <CapaMusica
                url={imagemDe(artista)}
                alt={artista.nome}
                tipo="artista"
                boxSize={indice === 0 ? '76px' : '56px'}
                boxShadow="0 10px 24px rgba(0, 0, 0, 0.4)"
              />
            }
            titulo={artista.nome}
            subtitulo={`${formatarNumeroPtBr(Math.round(artista.minutos))} minutos · ${formatarNumeroPtBr(artista.streams)} streams`}
          />
        ))}
      </VStack>
    </VStack>
  )
})

export const SlideTopAlbuns = memo(function SlideTopAlbuns({ dados, imagemDe }: SlideBaseProps) {
  const [principal, ...demais] = topParaSlide(dados.topAlbuns)
  if (!principal) return null
  return (
    <VStack h="full" justify="center" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir textAlign="center">
        <RotuloSlide>Do começo ao fim</RotuloSlide>
        <TituloSlide mt={1}>Seus álbuns do ano</TituloSlide>
      </Surgir>
      <Surgir atraso={0.3} estourar textAlign="center">
        <CapaMusica
          url={imagemDe(principal)}
          alt={principal.album}
          tipo="album"
          boxSize={{ base: '180px', md: '210px' }}
          borderRadius="12px"
          tamanhoIcone={56}
          boxShadow="0 26px 60px rgba(0, 0, 0, 0.55)"
          mx="auto"
        />
        <Text fontSize="xl" fontWeight="black" mt={3} lineClamp={1}>
          {principal.album}
        </Text>
        <Text fontSize="sm" opacity={0.8}>
          {principal.artista} · {principal.faixasDistintas} faixas diferentes ·{' '}
          {formatarNumeroPtBr(principal.streams)} streams
        </Text>
      </Surgir>
      <Grid
        templateColumns={`repeat(${Math.max(1, demais.length)}, minmax(0, 1fr))`}
        gap={3}
        w="full"
      >
        {demais.map((album, indice) => (
          <Surgir
            key={`${album.album}-${album.artista}`}
            atraso={0.9 + indice * 0.15}
            textAlign="center"
            minW={0}
          >
            <CapaMusica
              url={imagemDe(album)}
              alt={album.album}
              tipo="album"
              w="full"
              h="auto"
              aspectRatio="1"
              borderRadius="8px"
            />
            <Text fontSize="2xs" fontWeight="bold" mt={1.5} truncate>
              {indice + 2}. {album.album}
            </Text>
          </Surgir>
        ))}
      </Grid>
    </VStack>
  )
})

export const SlideCorrida = memo(function SlideCorrida({
  dados,
  historia,
  imagemDe,
}: SlideBaseProps) {
  const ultimoMes = ultimoMesComDados(dados)
  const [mes, setMes] = useState(0)

  useMountEffect(() => {
    const intervalo = setInterval(() => {
      setMes((atual) => {
        if (atual >= ultimoMes) {
          clearInterval(intervalo)
          return atual
        }
        return atual + 1
      })
    }, INTERVALO_CORRIDA_MS)
    return () => clearInterval(intervalo)
  })

  if (!historia) return null
  const quadro = montarQuadroCorrida(historia.corridaArtistas, mes)
  const terminou = mes >= ultimoMes

  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>A corrida do ano</RotuloSlide>
        <TituloSlide mt={1}>Quem chegou primeiro?</TituloSlide>
      </Surgir>
      <Text fontSize="5xl" fontWeight="black" lineHeight="1" letterSpacing="-0.03em">
        {formatarNomeMes(mes + 1)}
      </Text>
      <Box position="relative" h={`${quadro.length * ALTURA_LINHA_CORRIDA}px`} w="full">
        {quadro.map((linha) => (
          <HStack
            key={linha.artista.nome}
            position="absolute"
            left={0}
            right={0}
            top={`${linha.posicao * ALTURA_LINHA_CORRIDA}px`}
            h={`${ALTURA_LINHA_CORRIDA - 10}px`}
            gap={3}
            transition="top 0.55s cubic-bezier(0.22, 1, 0.36, 1)"
          >
            <CapaMusica
              url={imagemDe(linha.artista)}
              alt={linha.artista.nome}
              tipo="artista"
              boxSize="46px"
            />
            <VStack align="stretch" gap={1} flex={1} minW={0}>
              <HStack justify="space-between" gap={2}>
                <Text fontSize="sm" fontWeight="black" truncate>
                  {linha.artista.nome}
                </Text>
                <Text fontSize="xs" fontWeight="bold" flexShrink={0}>
                  {formatarNumeroPtBr(linha.minutos)} min
                </Text>
              </HStack>
              <Box h="12px" borderRadius="full" bg="cirqueira.musica.sombraClara" overflow="hidden">
                <Box
                  h="full"
                  w={`${linha.percentual}%`}
                  borderRadius="full"
                  bg={linha.posicao === 0 ? 'cirqueira.musica.tinta' : 'cirqueira.musica.vinho'}
                  transition="width 0.55s cubic-bezier(0.22, 1, 0.36, 1)"
                />
              </Box>
            </VStack>
          </HStack>
        ))}
      </Box>
      <Box minH="28px">
        {terminou && quadro.length > 0 && (
          <Surgir estourar>
            <Text fontSize="md" fontWeight="black">
              {quadro.find((linha) => linha.posicao === 0)?.artista.nome} cruzou a linha de chegada.
            </Text>
          </Surgir>
        )}
      </Box>
    </VStack>
  )
})

export const SlideMesAMes = memo(function SlideMesAMes({
  dados,
  historia,
  imagemDe,
}: SlideBaseProps) {
  const maisIntenso = encontrarMesMaisIntenso(dados)
  const maior = Math.max(1, ...dados.meses.map((mes) => mes.minutos))
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Mês a mês</RotuloSlide>
        <TituloSlide mt={1}>
          {maisIntenso ? `${formatarNomeMes(maisIntenso.mes)} foi o seu mês` : 'Seu ano, mês a mês'}
        </TituloSlide>
        {maisIntenso && (
          <Text fontSize="sm" fontWeight="semibold" opacity={0.85} mt={1}>
            {formatarNumeroPtBr(Math.round(maisIntenso.minutos))} minutos, o mais intenso do ano
          </Text>
        )}
      </Surgir>
      <HStack align="flex-end" gap={1.5} h="160px" w="full">
        {dados.meses.map((mes, indice) => {
          const destaque = maisIntenso?.mes === mes.mes
          return (
            <VStack key={mes.mes} flex={1} h="full" justify="flex-end" gap={1} minW={0}>
              <Box
                w="full"
                h={`${Math.max(2, (mes.minutos / maior) * 100)}%`}
                borderRadius="6px"
                bg={destaque ? 'cirqueira.musica.amarelo' : 'cirqueira.musica.rosa'}
                opacity={destaque ? 1 : 0.75}
                transformOrigin="bottom"
                animation={`${animacaoCrescerAltura} 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${0.3 + indice * 0.07}s both`}
                css={SEM_MOVIMENTO}
              />
              <Text fontSize="2xs" fontWeight="bold" opacity={0.8}>
                {formatarNomeMesAbreviado(mes.mes).slice(0, 1)}
              </Text>
            </VStack>
          )
        })}
      </HStack>
      {historia && (
        <Surgir atraso={1.4}>
          <Text
            fontSize="xs"
            fontWeight="bold"
            textTransform="uppercase"
            letterSpacing="0.15em"
            mb={2}
            opacity={0.8}
          >
            A música de cada mês
          </Text>
          <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={1.5}>
            {historia.musicaPorMes.map((linha) => (
              <Box
                key={linha.mes}
                position="relative"
                aspectRatio="1"
                borderRadius="6px"
                overflow="hidden"
                bg="cirqueira.musica.vidro"
              >
                {linha.musica && (
                  <CapaMusica
                    url={imagemDe(linha.musica)}
                    alt={linha.musica.nomeFaixa}
                    w="full"
                    h="full"
                    borderRadius="0"
                  />
                )}
                <Text
                  position="absolute"
                  bottom={0}
                  left={0}
                  right={0}
                  fontSize="2xs"
                  fontWeight="black"
                  textAlign="center"
                  bg="cirqueira.musica.tinta"
                  color="cirqueira.musica.creme"
                  opacity={0.85}
                >
                  {formatarNomeMesAbreviado(linha.mes)}
                </Text>
              </Box>
            ))}
          </Grid>
        </Surgir>
      )}
    </VStack>
  )
})

export const SlideDescobertas = memo(function SlideDescobertas({
  dados,
  historia,
  imagemDe,
}: SlideBaseProps) {
  const descobertas = historia?.descobertas.slice(0, 3) ?? []
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Gente nova na área</RotuloSlide>
      </Surgir>
      <Surgir atraso={0.2} estourar>
        <Text fontSize={{ base: '6xl', md: '7xl' }} fontWeight="black" lineHeight="0.95">
          <ContadorAnimado valor={dados.artistasNovos} />
        </Text>
        <TituloSlide>artistas que você ouviu pela primeira vez</TituloSlide>
        <Text fontSize="sm" fontWeight="semibold" mt={2} opacity={0.85}>
          E {formatarNumeroPtBr(dados.musicasNovas)} músicas que nunca tinham tocado para você.
        </Text>
      </Surgir>
      {descobertas.length > 0 && (
        <VStack align="stretch" gap={3}>
          <Surgir atraso={1}>
            <Text fontSize="xs" fontWeight="black" textTransform="uppercase" letterSpacing="0.15em">
              As melhores descobertas
            </Text>
          </Surgir>
          {descobertas.map((descoberta, indice) => (
            <Surgir key={descoberta.artista.nome} atraso={1.2 + indice * 0.2}>
              <HStack gap={3} p={2} borderRadius="14px" bg="cirqueira.musica.sombraClara">
                <CapaMusica
                  url={imagemDe(descoberta.artista)}
                  alt={descoberta.artista.nome}
                  tipo="artista"
                  boxSize="48px"
                />
                <VStack align="flex-start" gap={0} minW={0} flex={1}>
                  <Text fontSize="md" fontWeight="black" truncate maxW="full">
                    {descoberta.artista.nome}
                  </Text>
                  <Text fontSize="xs" fontWeight="semibold" opacity={0.8}>
                    desde {formatarDataExtensa(converterDataUtc(descoberta.primeira))} ·{' '}
                    {formatarNumeroPtBr(Math.round(descoberta.artista.minutos))} min
                  </Text>
                </VStack>
              </HStack>
            </Surgir>
          ))}
        </VStack>
      )}
    </VStack>
  )
})
