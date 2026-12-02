import { Box, Flex, Grid, HStack, Link, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { type ReactNode, memo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { HistoriaRetrospectiva, RetrospectivaAnual } from '../../types'
import {
  CORES_GRAFICO_MUSICA,
  CORES_LINHAS_CORRIDA,
  type ChavePeriodoDia,
  DESCRICAO_PERIODO_DIA,
  INFO_PERFIL_OUVINTE,
  NOMES_DIAS_SEMANA_EXTENSO,
  ROTULOS_PERIODO_DIA,
  ROTULOS_TRACO_OUVINTE,
  TOKENS_LINHAS_CORRIDA,
  converterDataUtc,
  descreverPosicaoFa,
  encontrarPeriodoFavorito,
  formatarDataExtensa,
  formatarDataHoraPtBr,
  formatarNomeMesAbreviado,
  formatarNumeroPtBr,
  gerarRotaArtista,
  gerarRotaMusica,
  montarArquivoDoAno,
  montarSerieCorrida,
  percentualDe,
  ultimoMesComDados,
} from '../../utils'
import { CapaMusica } from '../CapaMusica'
import { LinkMusica } from '../LinkMusica'
import { SEM_MOVIMENTO, animacaoCrescerLargura } from './PecasRetrospectiva'
import { ICONES_PERFIL_OUVINTE, type ImagemDeItem } from './SlidesDestaqueRetrospectiva'

const ORDEM_PERIODOS: ChavePeriodoDia[] = ['madrugada', 'manha', 'tarde', 'noite']

export interface BlocoResumoProps {
  dados: RetrospectivaAnual
  historia: HistoriaRetrospectiva
  imagemDe: ImagemDeItem
}

export function CartaoResumo({
  titulo,
  descricao,
  cor = 'cirqueira.musica.verde',
  children,
}: {
  titulo: string
  descricao?: string
  cor?: string
  children: ReactNode
}) {
  return (
    <VStack
      align="stretch"
      gap={4}
      p={{ base: 4, md: 5 }}
      borderRadius="16px"
      bg="cirqueira.musica.cartao"
      border="1px solid"
      borderColor="cirqueira.musica.cartaoElevado"
      position="relative"
      overflow="hidden"
      minW={0}
    >
      <Box position="absolute" top={0} left={0} right={0} h="3px" bg={cor} />
      <VStack align="flex-start" gap={0.5}>
        <Text
          fontSize="xs"
          fontWeight="black"
          textTransform="uppercase"
          letterSpacing="wider"
          color={cor}
        >
          {titulo}
        </Text>
        {descricao && (
          <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
            {descricao}
          </Text>
        )}
      </VStack>
      {children}
    </VStack>
  )
}

function BarraHorizontal({
  percentual,
  cor,
  atraso = 0,
}: { percentual: number; cor: string; atraso?: number }) {
  return (
    <Box h="8px" borderRadius="full" bg="cirqueira.musica.cartaoElevado" overflow="hidden">
      <Box
        h="full"
        w={`${Math.max(1, Math.min(100, percentual))}%`}
        borderRadius="full"
        bg={cor}
        transformOrigin="left"
        animation={`${animacaoCrescerLargura} 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${atraso}s both`}
        css={SEM_MOVIMENTO}
      />
    </Box>
  )
}

export const BlocoPerfilOuvinte = memo(function BlocoPerfilOuvinte({ historia }: BlocoResumoProps) {
  const info = INFO_PERFIL_OUVINTE[historia.perfil.codigo]
  const Icone = ICONES_PERFIL_OUVINTE[historia.perfil.codigo]
  const tracos = [...historia.perfil.tracos].sort((a, b) => b.valor - a.valor)
  return (
    <CartaoResumo
      titulo="Seu DNA de ouvinte"
      descricao="Como você ouve, numa nota de 0 a 100 por traço"
      cor={info.cor}
    >
      <HStack gap={4} align="center">
        <Flex
          boxSize="72px"
          borderRadius="20px"
          bg={info.cor}
          color="cirqueira.musica.tinta"
          align="center"
          justify="center"
          flexShrink={0}
        >
          <Icone size={36} strokeWidth={2.4} />
        </Flex>
        <VStack align="flex-start" gap={0.5} minW={0}>
          <Text fontSize="xl" fontWeight="black" color="cirqueira.musica.textoPrincipal">
            {info.nome}
          </Text>
          <Text fontSize="sm" color="cirqueira.musica.textoSecundario">
            {info.frase} {info.descricao}
          </Text>
        </VStack>
      </HStack>
      <VStack align="stretch" gap={2.5}>
        {tracos.map((traco, indice) => (
          <VStack key={traco.codigo} align="stretch" gap={1}>
            <HStack justify="space-between">
              <Text fontSize="xs" fontWeight="semibold" color="cirqueira.musica.textoPrincipal">
                {ROTULOS_TRACO_OUVINTE[traco.codigo]}
              </Text>
              <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoSecundario">
                {traco.valor}
              </Text>
            </HStack>
            <BarraHorizontal
              percentual={traco.valor}
              cor={INFO_PERFIL_OUVINTE[traco.codigo].cor}
              atraso={indice * 0.08}
            />
          </VStack>
        ))}
      </VStack>
    </CartaoResumo>
  )
})

export const BlocoCorridaArtistas = memo(function BlocoCorridaArtistas({
  dados,
  historia,
}: BlocoResumoProps) {
  const serie = montarSerieCorrida(historia.corridaArtistas, ultimoMesComDados(dados))
  return (
    <CartaoResumo
      titulo="A corrida dos artistas"
      descricao="Minutos acumulados mês a mês dos seus 5 artistas do topo"
      cor="cirqueira.musica.amarelo"
    >
      <Box h="260px" w="full" css={{ '& .recharts-text': { fontSize: '11px' } }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={serie} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={CORES_GRAFICO_MUSICA.grade}
              vertical={false}
            />
            <XAxis
              dataKey="rotulo"
              stroke={CORES_GRAFICO_MUSICA.eixo}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke={CORES_GRAFICO_MUSICA.eixo}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: CORES_GRAFICO_MUSICA.cartao,
                border: 'none',
                borderRadius: 8,
              }}
              formatter={(valor: number, nome: string) => [
                `${formatarNumeroPtBr(valor)} min`,
                nome,
              ]}
            />
            {historia.corridaArtistas.map((linha, indice) => (
              <Line
                key={linha.artista.nome}
                type="monotone"
                dataKey={linha.artista.nome}
                stroke={CORES_LINHAS_CORRIDA[indice % CORES_LINHAS_CORRIDA.length]}
                strokeWidth={indice === 0 ? 3.5 : 2}
                dot={false}
                animationDuration={1400}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>
      <HStack gap={3} wrap="wrap">
        {historia.corridaArtistas.map((linha, indice) => (
          <HStack key={linha.artista.nome} gap={1.5}>
            <Box
              boxSize="10px"
              borderRadius="full"
              bg={TOKENS_LINHAS_CORRIDA[indice % TOKENS_LINHAS_CORRIDA.length]}
            />
            <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
              {linha.artista.nome}
            </Text>
          </HStack>
        ))}
      </HStack>
    </CartaoResumo>
  )
})

export const BlocoMusicaDoMes = memo(function BlocoMusicaDoMes({
  historia,
  imagemDe,
}: BlocoResumoProps) {
  return (
    <CartaoResumo
      titulo="A música de cada mês"
      descricao="A mais ouvida em cada mês do ano"
      cor="cirqueira.musica.rosa"
    >
      <Grid
        templateColumns={{
          base: 'repeat(3, minmax(0, 1fr))',
          sm: 'repeat(4, minmax(0, 1fr))',
          lg: 'repeat(6, minmax(0, 1fr))',
        }}
        gap={3}
      >
        {historia.musicaPorMes.map((linha) => (
          <VStack key={linha.mes} align="stretch" gap={1.5} minW={0}>
            {linha.musica ? (
              <Link
                asChild
                _hover={{ textDecoration: 'none', transform: 'translateY(-3px)' }}
                transition="transform 0.2s ease"
                display="block"
              >
                <LinkMusica
                  to={gerarRotaMusica(
                    linha.musica.nomeFaixa,
                    linha.musica.artista,
                    linha.musica.musicaUuid
                  )}
                >
                  <CapaMusica
                    url={imagemDe(linha.musica)}
                    alt={linha.musica.nomeFaixa}
                    w="full"
                    h="auto"
                    aspectRatio="1"
                    borderRadius="8px"
                  />
                </LinkMusica>
              </Link>
            ) : (
              <Box
                w="full"
                aspectRatio="1"
                borderRadius="8px"
                bg="cirqueira.musica.cartaoElevado"
              />
            )}
            <Text
              fontSize="2xs"
              fontWeight="black"
              textTransform="uppercase"
              color="cirqueira.musica.rosa"
            >
              {formatarNomeMesAbreviado(linha.mes)}
            </Text>
            <Text
              fontSize="xs"
              fontWeight="semibold"
              color="cirqueira.musica.textoPrincipal"
              truncate
            >
              {linha.musica?.nomeFaixa ?? 'Sem músicas'}
            </Text>
            {linha.musica && (
              <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" truncate>
                {linha.musica.artista} · {linha.musica.streams}x
              </Text>
            )}
          </VStack>
        ))}
      </Grid>
    </CartaoResumo>
  )
})

export const BlocoHorarios = memo(function BlocoHorarios({ dados, historia }: BlocoResumoProps) {
  const totalPeriodos = ORDEM_PERIODOS.reduce(
    (soma, chave) => soma + historia.periodosDoDia[chave],
    0
  )
  const maiorDia = Math.max(1, ...historia.diasSemana)
  const favorito = encontrarPeriodoFavorito(historia.periodosDoDia)
  return (
    <CartaoResumo
      titulo="Quando você ouve"
      descricao={`Seu horário nobre é ${DESCRICAO_PERIODO_DIA[favorito]}`}
      cor="cirqueira.musica.azul"
    >
      <SimpleGrid columns={{ base: 1, md: 2 }} gap={5}>
        <VStack align="stretch" gap={2.5}>
          {ORDEM_PERIODOS.map((chave, indice) => (
            <VStack key={chave} align="stretch" gap={1}>
              <HStack justify="space-between">
                <Text fontSize="xs" fontWeight="semibold" color="cirqueira.musica.textoPrincipal">
                  {ROTULOS_PERIODO_DIA[chave]}
                </Text>
                <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
                  {formatarNumeroPtBr(historia.periodosDoDia[chave])} min ·{' '}
                  {percentualDe(historia.periodosDoDia[chave], totalPeriodos).toLocaleString(
                    'pt-BR'
                  )}
                  %
                </Text>
              </HStack>
              <BarraHorizontal
                percentual={percentualDe(historia.periodosDoDia[chave], totalPeriodos)}
                cor={chave === favorito ? 'cirqueira.musica.amarelo' : 'cirqueira.musica.azul'}
                atraso={indice * 0.08}
              />
            </VStack>
          ))}
        </VStack>
        <VStack align="stretch" gap={2}>
          <HStack align="flex-end" gap={2} h="120px">
            {historia.diasSemana.map((minutos, indice) => (
              <VStack
                key={NOMES_DIAS_SEMANA_EXTENSO[indice]}
                flex={1}
                h="full"
                justify="flex-end"
                gap={1}
              >
                <Box
                  w="full"
                  h={`${Math.max(3, (minutos / maiorDia) * 100)}%`}
                  borderRadius="6px"
                  bg={minutos === maiorDia ? 'cirqueira.musica.amarelo' : 'cirqueira.musica.azul'}
                  opacity={minutos === maiorDia ? 1 : 0.7}
                />
                <Text fontSize="2xs" fontWeight="bold" color="cirqueira.musica.textoSecundario">
                  {NOMES_DIAS_SEMANA_EXTENSO[indice]?.slice(0, 3)}
                </Text>
              </VStack>
            ))}
          </HStack>
          {dados.momentoFavorito && (
            <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
              Momento exato preferido:{' '}
              <Text as="span" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
                {NOMES_DIAS_SEMANA_EXTENSO[dados.momentoFavorito.diaSemana]},{' '}
                {dados.momentoFavorito.hora}h
              </Text>
            </Text>
          )}
        </VStack>
      </SimpleGrid>
    </CartaoResumo>
  )
})

function LinhaHabito({
  rotulo,
  valor,
  detalhe,
}: { rotulo: string; valor: string; detalhe: string }) {
  return (
    <VStack
      align="flex-start"
      gap={0.5}
      p={3}
      borderRadius="12px"
      bg="cirqueira.musica.cartaoElevado"
      minW={0}
    >
      <Text
        fontSize="2xs"
        fontWeight="bold"
        textTransform="uppercase"
        color="cirqueira.musica.textoSecundario"
      >
        {rotulo}
      </Text>
      <Text fontSize="lg" fontWeight="black" color="cirqueira.musica.textoPrincipal">
        {valor}
      </Text>
      <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" lineClamp={2}>
        {detalhe}
      </Text>
    </VStack>
  )
}

function formatarTaxa(taxa: number | null): string {
  return taxa === null ? '—' : `${taxa.toLocaleString('pt-BR')}%`
}

export const BlocoHabitos = memo(function BlocoHabitos({ dados, historia }: BlocoResumoProps) {
  const repetidas = historia.repeticao.faixasComStream - historia.repeticao.faixasUmaVez
  const textoFa = descreverPosicaoFa(historia.posicaoFa)
  return (
    <CartaoResumo
      titulo="Seus hábitos"
      descricao="Como foram as suas sessões de música"
      cor="cirqueira.musica.laranja"
    >
      <SimpleGrid columns={{ base: 2, md: 4 }} gap={2.5}>
        <LinhaHabito
          rotulo="Sessões"
          valor={formatarNumeroPtBr(historia.sessoes.total)}
          detalhe={`em média ${historia.sessoes.duracaoMediaMinutos} min cada`}
        />
        <LinhaHabito
          rotulo="Maior maratona"
          valor={`${formatarNumeroPtBr(historia.sessoes.maratonaMinutos)} min`}
          detalhe={
            historia.sessoes.maratonaInicio
              ? formatarDataHoraPtBr(historia.sessoes.maratonaInicio)
              : '—'
          }
        />
        <LinhaHabito
          rotulo="Puladas"
          valor={formatarTaxa(historia.comportamento.taxaPuladas)}
          detalhe="das faixas foram puladas"
        />
        <LinhaHabito
          rotulo="Aleatório"
          valor={formatarTaxa(historia.comportamento.taxaAleatorio)}
          detalhe="das faixas com aleatório ligado"
        />
        <LinhaHabito
          rotulo="Repetidas"
          valor={`${percentualDe(repetidas, historia.repeticao.faixasComStream).toLocaleString('pt-BR')}%`}
          detalhe={`${formatarNumeroPtBr(repetidas)} músicas tocaram mais de uma vez`}
        />
        <LinhaHabito
          rotulo="Uma vez só"
          valor={formatarNumeroPtBr(historia.repeticao.faixasUmaVez)}
          detalhe="músicas que tocaram só uma vez"
        />
        <LinhaHabito
          rotulo="Fidelidade"
          valor={`${dados.percentualTopArtistas.toLocaleString('pt-BR')}%`}
          detalhe="do tempo foi para os 5 artistas do topo"
        />
        <LinhaHabito
          rotulo="Ranking de fãs"
          valor={historia.posicaoFa ? `${historia.posicaoFa.posicao}º` : '—'}
          detalhe={textoFa ?? 'só você ouviu esse artista aqui'}
        />
      </SimpleGrid>
    </CartaoResumo>
  )
})

export const BlocoDescobertas = memo(function BlocoDescobertas({
  dados,
  historia,
  imagemDe,
}: BlocoResumoProps) {
  return (
    <CartaoResumo
      titulo="Descobertas do ano"
      descricao={`${formatarNumeroPtBr(dados.artistasNovos)} artistas e ${formatarNumeroPtBr(dados.musicasNovas)} músicas novas para você`}
      cor="cirqueira.musica.ciano"
    >
      {historia.descobertas.length === 0 && (
        <Text fontSize="sm" color="cirqueira.musica.textoSecundario">
          Nenhum artista novo neste ano.
        </Text>
      )}
      <VStack align="stretch" gap={1}>
        {historia.descobertas.map((descoberta, indice) => (
          <Link
            key={descoberta.artista.nome}
            asChild
            _hover={{ textDecoration: 'none' }}
            display="block"
          >
            <LinkMusica
              to={gerarRotaArtista(descoberta.artista.nome, descoberta.artista.artistaUuid)}
            >
              <HStack
                gap={3}
                p={1.5}
                borderRadius="10px"
                _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
              >
                <Text
                  w="16px"
                  fontSize="sm"
                  fontWeight="black"
                  color={
                    indice === 0 ? 'cirqueira.musica.ciano' : 'cirqueira.musica.textoDesabilitado'
                  }
                >
                  {indice + 1}
                </Text>
                <CapaMusica
                  url={imagemDe(descoberta.artista)}
                  alt={descoberta.artista.nome}
                  tipo="artista"
                  boxSize="44px"
                />
                <VStack align="flex-start" gap={0} minW={0} flex={1}>
                  <Text
                    fontSize="sm"
                    fontWeight="semibold"
                    color="cirqueira.musica.textoPrincipal"
                    truncate
                    maxW="full"
                  >
                    {descoberta.artista.nome}
                  </Text>
                  <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                    primeira vez em {formatarDataExtensa(converterDataUtc(descoberta.primeira))} ·{' '}
                    {formatarNumeroPtBr(Math.round(descoberta.artista.minutos))} min ·{' '}
                    {formatarNumeroPtBr(descoberta.artista.streams)} streams
                  </Text>
                </VStack>
              </HStack>
            </LinkMusica>
          </Link>
        ))}
      </VStack>
    </CartaoResumo>
  )
})

export const BlocoArquivo = memo(function BlocoArquivo({ dados, historia }: BlocoResumoProps) {
  const momentos = montarArquivoDoAno(dados, historia)
  return (
    <CartaoResumo
      titulo="Arquivo do ano"
      descricao="Os dias que ficaram marcados"
      cor="cirqueira.musica.amarelo"
    >
      <VStack align="stretch" gap={0}>
        {dados.primeiraMusica && (
          <ItemLinhaDoTempo
            data="1º play do ano"
            titulo={dados.primeiraMusica.nomeFaixa}
            descricao={dados.primeiraMusica.artista}
          />
        )}
        {momentos.map((momento) => (
          <ItemLinhaDoTempo
            key={momento.chave}
            data={formatarDataExtensa(momento.data)}
            titulo={momento.titulo}
            descricao={momento.descricao}
          />
        ))}
        <ItemLinhaDoTempo
          data={`${dados.maiorSequencia} dias`}
          titulo="Maior sequência"
          descricao={
            dados.inicioMaiorSequencia
              ? `de ${formatarDataExtensa(dados.inicioMaiorSequencia)} a ${formatarDataExtensa(dados.fimMaiorSequencia)}`
              : 'sem sequência longa'
          }
        />
      </VStack>
    </CartaoResumo>
  )
})

function ItemLinhaDoTempo({
  data,
  titulo,
  descricao,
}: { data: string; titulo: string; descricao: string }) {
  return (
    <HStack align="stretch" gap={3}>
      <VStack gap={0} align="center" w="12px">
        <Box boxSize="10px" mt={1.5} borderRadius="full" bg="cirqueira.musica.amarelo" />
        <Box flex={1} w="2px" bg="cirqueira.musica.cartaoElevado" />
      </VStack>
      <VStack align="flex-start" gap={0} pb={3} minW={0}>
        <Text
          fontSize="2xs"
          fontWeight="black"
          textTransform="uppercase"
          color="cirqueira.musica.amarelo"
        >
          {data}
        </Text>
        <Text fontSize="sm" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
          {titulo}
        </Text>
        <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
          {descricao}
        </Text>
      </VStack>
    </HStack>
  )
}
