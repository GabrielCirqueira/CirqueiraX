import { Box, Grid, HStack, Text, VStack } from '@chakra-ui/react'
import { CalendarHeart, Flame, type LucideIcon, Repeat, Timer } from 'lucide-react'
import { memo } from 'react'
import {
  type ChavePeriodoDia,
  DESCRICAO_PERIODO_DIA,
  FAIXAS_PERIODO_DIA,
  NOMES_DIAS_SEMANA_EXTENSO,
  ROTULOS_PERIODO_DIA,
  descreverSequencia,
  encontrarDiaSemanaFavorito,
  encontrarPeriodoFavorito,
  formatarDataExtensa,
  formatarNumeroPtBr,
  montarArquivoDoAno,
  percentualDe,
} from '../../utils'
import {
  RotuloSlide,
  SEM_MOVIMENTO,
  Surgir,
  TituloSlide,
  animacaoCrescerLargura,
} from './PecasRetrospectiva'
import type { SlideBaseProps } from './SlidesDestaqueRetrospectiva'

const ORDEM_PERIODOS: ChavePeriodoDia[] = ['madrugada', 'manha', 'tarde', 'noite']
const ROTACOES_POLAROID = ['-4deg', '3deg', '-2deg', '5deg']

export const SlideHorarios = memo(function SlideHorarios({ dados, historia }: SlideBaseProps) {
  if (!historia) return null
  const favorito = encontrarPeriodoFavorito(historia.periodosDoDia)
  const total = ORDEM_PERIODOS.reduce((soma, chave) => soma + historia.periodosDoDia[chave], 0)
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Seu horário nobre</RotuloSlide>
        <TituloSlide mt={1}>A {ROTULOS_PERIODO_DIA[favorito].toLowerCase()} é sua</TituloSlide>
        <Text fontSize="sm" fontWeight="semibold" opacity={0.85} mt={1}>
          {percentualDe(historia.periodosDoDia[favorito], total).toLocaleString('pt-BR')}% dos seus
          minutos tocaram {DESCRICAO_PERIODO_DIA[favorito]}.
        </Text>
      </Surgir>
      <VStack align="stretch" gap={3}>
        {ORDEM_PERIODOS.map((chave, indice) => {
          const percentual = percentualDe(historia.periodosDoDia[chave], total)
          const destaque = chave === favorito
          return (
            <Surgir key={chave} atraso={0.4 + indice * 0.15}>
              <HStack justify="space-between" mb={1}>
                <Text fontSize="sm" fontWeight="black">
                  {ROTULOS_PERIODO_DIA[chave]}{' '}
                  <Text as="span" fontSize="xs" fontWeight="semibold" opacity={0.7}>
                    {FAIXAS_PERIODO_DIA[chave]}
                  </Text>
                </Text>
                <Text fontSize="sm" fontWeight="black">
                  {percentual.toLocaleString('pt-BR')}%
                </Text>
              </HStack>
              <Box h="14px" borderRadius="full" bg="cirqueira.musica.vidro" overflow="hidden">
                <Box
                  h="full"
                  w={`${Math.max(2, percentual)}%`}
                  borderRadius="full"
                  bg={destaque ? 'cirqueira.musica.amarelo' : 'cirqueira.musica.ciano'}
                  transformOrigin="left"
                  animation={`${animacaoCrescerLargura} 1s cubic-bezier(0.22, 1, 0.36, 1) ${0.5 + indice * 0.15}s both`}
                  css={SEM_MOVIMENTO}
                />
              </Box>
            </Surgir>
          )
        })}
      </VStack>
      <Surgir atraso={1.3}>
        <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap={3}>
          <CaixaFato
            rotulo="Dia favorito"
            valor={encontrarDiaSemanaFavorito(historia.diasSemana)}
          />
          <CaixaFato
            rotulo="Momento exato"
            valor={
              dados.momentoFavorito
                ? `${NOMES_DIAS_SEMANA_EXTENSO[dados.momentoFavorito.diaSemana]?.split('-')[0]}, ${dados.momentoFavorito.hora}h`
                : '—'
            }
          />
        </Grid>
      </Surgir>
    </VStack>
  )
})

function CaixaFato({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <VStack align="flex-start" gap={0} p={3} borderRadius="14px" bg="cirqueira.musica.vidro">
      <Text
        fontSize="2xs"
        fontWeight="black"
        textTransform="uppercase"
        letterSpacing="0.15em"
        opacity={0.75}
      >
        {rotulo}
      </Text>
      <Text fontSize="lg" fontWeight="black" textTransform="capitalize">
        {valor}
      </Text>
    </VStack>
  )
}

interface CartaoRecorde {
  chave: string
  icone: LucideIcon
  cor: string
  valor: string
  rotulo: string
  detalhe: string
}

function montarCartoesRecorde({ dados, historia }: SlideBaseProps): CartaoRecorde[] {
  const cartoes: CartaoRecorde[] = []
  if (dados.diaRecorde) {
    cartoes.push({
      chave: 'dia',
      icone: CalendarHeart,
      cor: 'cirqueira.musica.amarelo',
      valor: `${formatarNumeroPtBr(Math.round(dados.diaRecorde.minutos))} min`,
      rotulo: 'Dia recorde',
      detalhe: formatarDataExtensa(dados.diaRecorde.data),
    })
  }
  cartoes.push({
    chave: 'sequencia',
    icone: Flame,
    cor: 'cirqueira.musica.laranja',
    valor: `${dados.maiorSequencia} dias`,
    rotulo: 'Maior sequência',
    detalhe: descreverSequencia(dados),
  })
  if (dados.maiorRepeticaoDiaria) {
    cartoes.push({
      chave: 'repeticao',
      icone: Repeat,
      cor: 'cirqueira.musica.rosa',
      valor: `${dados.maiorRepeticaoDiaria.vezes}x`,
      rotulo: 'Repeat recorde',
      detalhe: `${dados.maiorRepeticaoDiaria.musica.nomeFaixa} num dia só`,
    })
  }
  if (historia && historia.sessoes.maratonaMinutos > 0) {
    cartoes.push({
      chave: 'maratona',
      icone: Timer,
      cor: 'cirqueira.musica.ciano',
      valor: `${formatarNumeroPtBr(historia.sessoes.maratonaMinutos)} min`,
      rotulo: 'Maior maratona',
      detalhe: `${historia.sessoes.maratonaFaixas} faixas sem parar`,
    })
  }
  return cartoes
}

export const SlideRecordes = memo(function SlideRecordes(props: SlideBaseProps) {
  const cartoes = montarCartoesRecorde(props)
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Os seus recordes</RotuloSlide>
        <TituloSlide mt={1}>Ninguém segurou você</TituloSlide>
      </Surgir>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap={3}>
        {cartoes.map((cartao, indice) => {
          const Icone = cartao.icone
          return (
            <Surgir key={cartao.chave} atraso={0.3 + indice * 0.2} estourar>
              <VStack
                align="flex-start"
                gap={1}
                p={4}
                h="full"
                borderRadius="18px"
                bg="cirqueira.musica.tinta"
                color="cirqueira.musica.creme"
              >
                <Box color={cartao.cor}>
                  <Icone size={22} />
                </Box>
                <Text fontSize="2xl" fontWeight="black" lineHeight="1.1">
                  {cartao.valor}
                </Text>
                <Text fontSize="xs" fontWeight="black" textTransform="uppercase" color={cartao.cor}>
                  {cartao.rotulo}
                </Text>
                <Text fontSize="xs" opacity={0.8} lineClamp={2}>
                  {cartao.detalhe}
                </Text>
              </VStack>
            </Surgir>
          )
        })}
      </Grid>
    </VStack>
  )
})

export const SlideArquivo = memo(function SlideArquivo({ dados, historia }: SlideBaseProps) {
  const momentos = montarArquivoDoAno(dados, historia)
  return (
    <VStack h="full" justify="center" align="stretch" gap={5} px={{ base: 5, md: 8 }}>
      <Surgir>
        <RotuloSlide>Arquivo do ano</RotuloSlide>
        <TituloSlide mt={1}>Dias que ficaram marcados</TituloSlide>
      </Surgir>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap={4}>
        {momentos.map((momento, indice) => (
          <Surgir key={momento.chave} atraso={0.3 + indice * 0.25} estourar>
            <VStack
              align="flex-start"
              gap={1}
              p={3}
              pb={4}
              bg="cirqueira.musica.textoPrincipal"
              color="cirqueira.musica.tinta"
              borderRadius="6px"
              boxShadow="0 14px 30px rgba(10, 10, 15, 0.25)"
              transform={`rotate(${ROTACOES_POLAROID[indice % ROTACOES_POLAROID.length]})`}
            >
              <Box
                w="full"
                py={4}
                borderRadius="4px"
                bg="cirqueira.musica.tinta"
                color="cirqueira.musica.amarelo"
                textAlign="center"
              >
                <Text fontSize="xl" fontWeight="black" lineHeight="1">
                  {formatarDataExtensa(momento.data)}
                </Text>
              </Box>
              <Text fontSize="sm" fontWeight="black" mt={1}>
                {momento.titulo}
              </Text>
              <Text fontSize="xs" fontWeight="semibold" opacity={0.75} lineClamp={2}>
                {momento.descricao}
              </Text>
            </VStack>
          </Surgir>
        ))}
      </Grid>
    </VStack>
  )
})
