import { Badge, Box, Flex, Grid, HStack, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import {
  CalendarCheck2,
  Clock3,
  Flame,
  Mic2,
  Moon,
  Music2,
  Repeat,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Trophy,
} from 'lucide-react'
import { type ReactNode, memo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CapsulaMensal } from '../types'
import {
  NOMES_DIAS_SEMANA_EXTENSO,
  descreverPerfilTurno,
  formatarDataExtensa,
  formatarMinutos,
  formatarMinutosEmHorasExtenso,
  formatarNumeroPtBr,
} from '../utils'
import { MinutosMusica } from './MinutosMusica'

export interface DestaquesRitmoCapsulaProps {
  capsula: CapsulaMensal
}

const CORES_TURNO: Record<string, string> = {
  madrugada: 'cirqueira.musica.azul',
  manha: 'cirqueira.musica.amarelo',
  tarde: 'cirqueira.musica.verde',
  noite: 'cirqueira.musica.azul',
}

function iconeDoTurno(chave: string): ReactNode {
  if (chave === 'madrugada') return <Moon size={15} />
  if (chave === 'manha') return <Sunrise size={15} />
  if (chave === 'tarde') return <Sun size={15} />
  return <Sunset size={15} />
}

export const DestaquesRitmoCapsula = memo(function DestaquesRitmoCapsula({
  capsula,
}: DestaquesRitmoCapsulaProps) {
  const mediaPorDiaAtivo =
    capsula.diasOuvindo > 0 ? Math.round(capsula.totalMinutos / capsula.diasOuvindo) : 0
  const perfilTurno = descreverPerfilTurno(capsula.turnos)
  const diaRecordeNumero = capsula.diaRecorde
    ? Number.parseInt(capsula.diaRecorde.data.split('-')[2] ?? '0', 10)
    : 0
  const temRitmoDiario = capsula.minutosPorDia.some((ponto) => ponto.minutos > 0)
  const temTurnos = capsula.turnos.some((turno) => turno.minutos > 0)

  return (
    <VStack align="stretch" gap={4} w="full">
      <SimpleGrid columns={{ base: 2, lg: 4 }} gap={{ base: 2.5, md: 3 }}>
        <CartaoFatoCapsula
          icone={<CalendarCheck2 size={15} />}
          cor="cirqueira.musica.verde"
          rotulo="Constância no mês"
          valor={`${capsula.diasOuvindo}/${capsula.totalDiasNoMes} dias`}
          detalhe={
            mediaPorDiaAtivo > 0 ? (
              <>
                Média de <MinutosMusica minutos={mediaPorDiaAtivo} /> por dia ativo
              </>
            ) : (
              'Dias com música registrada'
            )
          }
        />

        <CartaoFatoCapsula
          icone={<Flame size={15} />}
          cor="cirqueira.musica.amarelo"
          rotulo="Maior sequência"
          valor={
            capsula.maiorSequencia > 0
              ? `${capsula.maiorSequencia} ${capsula.maiorSequencia === 1 ? 'dia' : 'dias seguidos'}`
              : '—'
          }
          detalhe={
            capsula.inicioMaiorSequencia && capsula.fimMaiorSequencia
              ? `${formatarDataExtensa(capsula.inicioMaiorSequencia)} a ${formatarDataExtensa(capsula.fimMaiorSequencia)}`
              : undefined
          }
        />

        <CartaoFatoCapsula
          icone={<Trophy size={15} />}
          cor="cirqueira.musica.azul"
          rotulo="Dia mais intenso"
          valor={capsula.diaRecorde ? <MinutosMusica minutos={capsula.diaRecorde.minutos} /> : '—'}
          detalhe={capsula.diaRecorde ? formatarDataExtensa(capsula.diaRecorde.data) : undefined}
        />

        <CartaoFatoCapsula
          icone={<Clock3 size={15} />}
          cor="cirqueira.musica.verde"
          rotulo="Momento favorito"
          valor={
            capsula.momentoFavorito
              ? `${NOMES_DIAS_SEMANA_EXTENSO[capsula.momentoFavorito.diaSemana]}, ${capsula.momentoFavorito.hora}h`
              : '—'
          }
          detalhe={capsula.momentoFavorito ? 'Dia e horário com mais tempo ouvido' : undefined}
        />

        <CartaoFatoCapsula
          icone={<Sparkles size={15} />}
          cor="cirqueira.musica.verde"
          rotulo="Descobertas"
          valor={`${formatarNumeroPtBr(capsula.artistasNovos)} artistas novos`}
          detalhe={`e ${formatarNumeroPtBr(capsula.musicasNovas)} músicas inéditas no mês`}
        />

        <CartaoFatoCapsula
          icone={<Repeat size={15} />}
          cor="cirqueira.musica.amarelo"
          rotulo="Obsessão do mês"
          valor={
            capsula.maiorRepeticaoDiaria ? `${capsula.maiorRepeticaoDiaria.vezes}x num dia` : '—'
          }
          detalhe={
            capsula.maiorRepeticaoDiaria
              ? `${capsula.maiorRepeticaoDiaria.musica.nomeFaixa} · ${formatarDataExtensa(capsula.maiorRepeticaoDiaria.data)}`
              : undefined
          }
        />

        <CartaoFatoCapsula
          icone={<Mic2 size={15} />}
          cor="cirqueira.musica.azul"
          rotulo="Fidelidade"
          valor={`${capsula.percentualTopArtistas.toLocaleString('pt-BR')}%`}
          detalhe="do tempo dedicado aos 5 artistas do topo"
        />

        <CartaoFatoCapsula
          icone={<Music2 size={15} />}
          cor="cirqueira.musica.verde"
          rotulo="Abertura do mês"
          valor={capsula.primeiraMusica?.nomeFaixa ?? '—'}
          detalhe={capsula.primeiraMusica?.artista}
        />
      </SimpleGrid>

      {(temRitmoDiario || temTurnos) && (
        <Grid
          templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1.35fr) minmax(0, 1fr)' }}
          gap={4}
        >
          {temRitmoDiario && (
            <Box
              p={{ base: 4, sm: 5 }}
              borderRadius="8px"
              bg="cirqueira.musica.cartao"
              border="1px solid"
              borderColor="border.subtle"
              minW={0}
            >
              <Flex
                justify="space-between"
                align={{ base: 'flex-start', sm: 'center' }}
                direction={{ base: 'column', sm: 'row' }}
                gap={1}
                mb={3}
              >
                <VStack align="flex-start" gap={0}>
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    textTransform="uppercase"
                    letterSpacing="wider"
                    color="cirqueira.musica.textoSecundario"
                  >
                    Ritmo diário do mês
                  </Text>
                  <Text fontSize="xs" color="cirqueira.musica.textoPrincipal" fontWeight="semibold">
                    Minutos ouvidos em cada dia de {capsula.rotulo}
                  </Text>
                </VStack>

                {capsula.diaRecorde && (
                  <Badge
                    size="xs"
                    borderRadius="full"
                    variant="subtle"
                    colorPalette="yellow"
                    fontWeight="bold"
                  >
                    Pico: dia {diaRecordeNumero} ({formatarMinutos(capsula.diaRecorde.minutos)})
                  </Badge>
                )}
              </Flex>

              <Box h="190px" w="full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={capsula.minutosPorDia}
                    margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--chakra-colors-border-subtle)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="dia"
                      stroke="var(--chakra-colors-cirqueira-musica-textoSecundario)"
                      fontSize={10}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--chakra-colors-cirqueira-musica-textoSecundario)"
                      fontSize={10}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        const primeiro = payload?.[0]
                        if (!active || !primeiro) return null
                        const dado = primeiro.payload as { dia: number; minutos: number }
                        return (
                          <Box
                            bg="cirqueira.musica.cartaoElevado"
                            border="1px solid"
                            borderColor="border.subtle"
                            p={2}
                            borderRadius="6px"
                            fontSize="xs"
                          >
                            <Text fontWeight="bold" color="cirqueira.musica.textoPrincipal">
                              Dia {dado.dia}
                            </Text>
                            <Text color="cirqueira.musica.verde">
                              {formatarMinutos(dado.minutos)}
                            </Text>
                            {dado.minutos >= 60 && (
                              <Text color="cirqueira.musica.textoSecundario">
                                {formatarMinutosEmHorasExtenso(dado.minutos)}
                              </Text>
                            )}
                          </Box>
                        )
                      }}
                    />
                    <Bar dataKey="minutos" radius={[3, 3, 0, 0]}>
                      {capsula.minutosPorDia.map((ponto) => (
                        <Cell
                          key={ponto.data}
                          fill={
                            ponto.dia === diaRecordeNumero && ponto.minutos > 0
                              ? 'var(--chakra-colors-cirqueira-musica-amarelo)'
                              : 'var(--chakra-colors-cirqueira-musica-verde)'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          )}

          {temTurnos && (
            <Box
              p={{ base: 4, sm: 5 }}
              borderRadius="8px"
              bg="cirqueira.musica.cartao"
              border="1px solid"
              borderColor="border.subtle"
              minW={0}
              display="flex"
              flexDirection="column"
              justifyContent="space-between"
            >
              <VStack align="stretch" gap={4}>
                <Flex justify="space-between" align="flex-start" gap={2}>
                  <VStack align="flex-start" gap={0.5}>
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      textTransform="uppercase"
                      letterSpacing="wider"
                      color="cirqueira.musica.textoSecundario"
                    >
                      Perfil por turno
                    </Text>
                    {perfilTurno && (
                      <HStack gap={1.5} color="cirqueira.musica.verde">
                        {iconeDoTurno(perfilTurno.chave)}
                        <Text
                          fontSize="md"
                          fontWeight="black"
                          color="cirqueira.musica.textoPrincipal"
                        >
                          {perfilTurno.titulo}
                        </Text>
                      </HStack>
                    )}
                    {perfilTurno && (
                      <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
                        {perfilTurno.subtitulo}
                      </Text>
                    )}
                  </VStack>
                </Flex>

                <VStack align="stretch" gap={3}>
                  {capsula.turnos.map((turno) => {
                    const corBarra = CORES_TURNO[turno.chave] ?? 'cirqueira.musica.verde'
                    const ehDominante = perfilTurno?.chave === turno.chave
                    return (
                      <VStack key={turno.chave} align="stretch" gap={1}>
                        <Flex justify="space-between" align="center" fontSize="xs">
                          <HStack
                            gap={1.5}
                            color={
                              ehDominante
                                ? 'cirqueira.musica.textoPrincipal'
                                : 'cirqueira.musica.textoSecundario'
                            }
                            fontWeight={ehDominante ? 'bold' : 'medium'}
                          >
                            <Box color={corBarra}>{iconeDoTurno(turno.chave)}</Box>
                            <Text as="span">{turno.rotulo}</Text>
                          </HStack>
                          <HStack gap={2}>
                            <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                              <MinutosMusica minutos={turno.minutos} />
                            </Text>
                            <Text
                              fontSize="xs"
                              fontWeight="bold"
                              color={ehDominante ? corBarra : 'cirqueira.musica.textoPrincipal'}
                              minW="38px"
                              textAlign="right"
                            >
                              {turno.percentual.toLocaleString('pt-BR')}%
                            </Text>
                          </HStack>
                        </Flex>
                        <Box
                          h="6px"
                          w="full"
                          borderRadius="full"
                          bg="cirqueira.musica.cartaoElevado"
                          overflow="hidden"
                        >
                          <Box
                            h="full"
                            w={`${Math.max(turno.minutos > 0 ? 3 : 0, Math.min(100, turno.percentual))}%`}
                            borderRadius="full"
                            bg={corBarra}
                            transition="width 0.35s ease"
                          />
                        </Box>
                      </VStack>
                    )
                  })}
                </VStack>
              </VStack>
            </Box>
          )}
        </Grid>
      )}
    </VStack>
  )
})

interface CartaoFatoCapsulaProps {
  icone: ReactNode
  cor: string
  rotulo: string
  valor: ReactNode
  detalhe?: ReactNode
}

function CartaoFatoCapsula({ icone, cor, rotulo, valor, detalhe }: CartaoFatoCapsulaProps) {
  return (
    <VStack
      align="flex-start"
      gap={1}
      p={{ base: 3.5, md: 4 }}
      borderRadius="8px"
      bg="cirqueira.musica.cartao"
      border="1px solid"
      borderColor="border.subtle"
      position="relative"
      overflow="hidden"
      minW={0}
    >
      <Box position="absolute" top={0} left={0} right={0} h="3px" bg={cor} />
      <HStack gap={1.5} color={cor}>
        {icone}
        <Text fontSize="2xs" fontWeight="bold" textTransform="uppercase" letterSpacing="wide">
          {rotulo}
        </Text>
      </HStack>
      <Text
        fontSize={{ base: 'sm', md: 'md' }}
        fontWeight="bold"
        color="cirqueira.musica.textoPrincipal"
        lineClamp={1}
        w="full"
      >
        {valor}
      </Text>
      {detalhe && (
        <Text fontSize="xs" color="cirqueira.musica.textoSecundario" lineClamp={2} w="full">
          {detalhe}
        </Text>
      )}
    </VStack>
  )
}
