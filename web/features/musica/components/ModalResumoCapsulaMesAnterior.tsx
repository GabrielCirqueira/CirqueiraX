import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Drawer,
  Flex,
  HStack,
  Heading,
  Portal,
  SimpleGrid,
  Skeleton,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ArrowRight, Clock3, Flame, Mic2, Music2, Sparkles, Trophy, X } from 'lucide-react'
import { memo, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDetalheCapsulaMusica, useImagensMusica } from '../hooks'
import type { CapsulaMensal, RespostaConsultaImagens } from '../types'
import {
  NOMES_DIAS_SEMANA_EXTENSO,
  descreverPerfilTurno,
  formatarDataExtensa,
  formatarMinutosEmHorasExtenso,
  formatarNomeMes,
  formatarNumeroPtBr,
  formatarPercentualVariacao,
  gerarChaveArtista,
  gerarChaveFaixa,
} from '../utils'
import { CapaMusica } from './CapaMusica'
import { DivisaoFontesMusica } from './DivisaoFontesMusica'
import { MinutosMusica } from './MinutosMusica'

export interface ModalResumoCapsulaMesAnteriorProps {
  aberto: boolean
  ano: number
  mes: number
  onFechar: () => void
}

export const ModalResumoCapsulaMesAnterior = memo(function ModalResumoCapsulaMesAnterior({
  aberto,
  ano,
  mes,
  onFechar,
}: ModalResumoCapsulaMesAnteriorProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [, setSearchParams] = useSearchParams()
  const { data: capsula, isLoading } = useDetalheCapsulaMusica(ano, mes, aberto)

  const chavesFaltantes = useMemo(() => {
    if (!capsula) return []
    const chaves: string[] = []
    capsula.topMusicas.slice(0, 3).forEach((musica) => {
      if (!musica.imagemUrl) {
        chaves.push(gerarChaveFaixa(musica.codigoFaixa, musica.artistaPrincipal, musica.nomeFaixa))
      }
    })
    capsula.topArtistas.slice(0, 3).forEach((artista) => {
      if (!artista.imagemUrl) {
        chaves.push(gerarChaveArtista(artista.codigoArtista, artista.nomeArtista))
      }
    })
    return chaves
  }, [capsula])

  const { data: mapaImagens } = useImagensMusica(chavesFaltantes)

  const nomeMes = formatarNomeMes(mes)

  function irParaRetrospectiva() {
    const mesFormatado = `${ano}-${String(mes).padStart(2, '0')}`
    setSearchParams((anteriores) => {
      const proximos = new URLSearchParams(anteriores)
      proximos.set('aba', 'retrospectiva')
      proximos.set('mes', mesFormatado)
      proximos.delete('pagina')
      return proximos
    })
    onFechar()
  }

  const corpo =
    isLoading || !capsula ? (
      <VStack gap={4} align="stretch">
        <Skeleton h="140px" borderRadius="12px" />
        <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
          <Skeleton h="108px" borderRadius="10px" />
          <Skeleton h="108px" borderRadius="10px" />
        </SimpleGrid>
        <SimpleGrid columns={2} gap={2.5}>
          <Skeleton h="76px" borderRadius="8px" />
          <Skeleton h="76px" borderRadius="8px" />
          <Skeleton h="76px" borderRadius="8px" />
          <Skeleton h="76px" borderRadius="8px" />
        </SimpleGrid>
      </VStack>
    ) : (
      <ConteudoResumoModal capsula={capsula} mapaImagens={mapaImagens} />
    )

  const rodape = (
    <Flex
      justify="space-between"
      align="center"
      gap={3}
      pt={4}
      mt={2}
      borderTop="1px solid"
      borderColor="border.subtle"
      direction={{ base: 'column-reverse', sm: 'row' }}
      w="full"
    >
      <Button
        size="sm"
        variant="ghost"
        borderRadius="full"
        color="cirqueira.musica.textoSecundario"
        _hover={{ bg: 'cirqueira.musica.cartaoElevado', color: 'cirqueira.musica.textoPrincipal' }}
        onClick={onFechar}
        w={{ base: 'full', sm: 'auto' }}
      >
        Fechar
      </Button>

      <Button
        size="sm"
        borderRadius="full"
        bg="cirqueira.musica.verde"
        color="cirqueira.musica.fundo"
        fontWeight="bold"
        px={5}
        _hover={{ opacity: 0.9 }}
        onClick={irParaRetrospectiva}
        w={{ base: 'full', sm: 'auto' }}
      >
        <HStack gap={1.5} justify="center">
          <Text as="span">Ver Cápsula completa</Text>
          <ArrowRight size={15} />
        </HStack>
      </Button>
    </Flex>
  )

  if (!isDesktop) {
    return (
      <Drawer.Root
        open={aberto}
        onOpenChange={(detalhes) => !detalhes.open && onFechar()}
        placement="bottom"
      >
        <Portal>
          <Drawer.Backdrop bg="rgba(0, 0, 0, 0.85)" backdropFilter="blur(4px)" />
          <Drawer.Positioner>
            <Drawer.Content
              bg="cirqueira.musica.cartao"
              borderTop="1px solid"
              borderColor="cirqueira.musica.cartaoElevado"
              borderTopRadius="16px"
              p={4}
              maxH="92vh"
              display="flex"
              flexDirection="column"
              color="cirqueira.musica.textoPrincipal"
            >
              <Drawer.Header
                p={0}
                mb={3}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <HStack gap={2}>
                  <Box color="cirqueira.musica.verde">
                    <Sparkles size={16} />
                  </Box>
                  <VStack align="flex-start" gap={0}>
                    <Drawer.Title fontSize="sm" fontWeight="bold">
                      Cápsula de {nomeMes} {ano}
                    </Drawer.Title>
                    <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                      Resumo dos seus destaques do mês passado
                    </Text>
                  </VStack>
                </HStack>
                <Drawer.CloseTrigger asChild>
                  <Button
                    size="xs"
                    variant="ghost"
                    borderRadius="full"
                    color="cirqueira.musica.textoSecundario"
                    onClick={onFechar}
                  >
                    <X size={16} />
                  </Button>
                </Drawer.CloseTrigger>
              </Drawer.Header>

              <Drawer.Body p={0} overflowY="auto" flex={1}>
                {corpo}
              </Drawer.Body>

              <Drawer.Footer p={0}>{rodape}</Drawer.Footer>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    )
  }

  return (
    <Dialog.Root
      open={aberto}
      onOpenChange={(detalhes) => !detalhes.open && onFechar()}
      placement="center"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(0, 0, 0, 0.85)" backdropFilter="blur(4px)" />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="cirqueira.musica.cartao"
            border="1px solid"
            borderColor="cirqueira.musica.cartaoElevado"
            borderRadius="14px"
            p={6}
            maxW="2xl"
            w="full"
            maxH="90dvh"
            color="cirqueira.musica.textoPrincipal"
            boxShadow="0 24px 48px rgba(0, 0, 0, 0.72)"
          >
            <Dialog.Header
              p={0}
              mb={4}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <HStack gap={2.5}>
                <Box
                  p={2}
                  borderRadius="10px"
                  bg="cirqueira.musica.cartaoElevado"
                  color="cirqueira.musica.verde"
                >
                  <Sparkles size={18} />
                </Box>
                <VStack align="flex-start" gap={0}>
                  <Dialog.Title fontSize="lg" fontWeight="black">
                    Sua Cápsula de {nomeMes} {ano}
                  </Dialog.Title>
                  <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
                    Os principais destaques do que você ouviu no mês passado
                  </Text>
                </VStack>
              </HStack>

              <Dialog.CloseTrigger asChild>
                <Button
                  size="xs"
                  variant="ghost"
                  borderRadius="full"
                  color="cirqueira.musica.textoSecundario"
                  _hover={{
                    color: 'cirqueira.musica.textoPrincipal',
                    bg: 'cirqueira.musica.cartaoElevado',
                  }}
                  onClick={onFechar}
                >
                  <X size={16} />
                </Button>
              </Dialog.CloseTrigger>
            </Dialog.Header>

            <Dialog.Body p={0} overflowY="auto">
              {corpo}
            </Dialog.Body>

            <Dialog.Footer p={0}>{rodape}</Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

function ConteudoResumoModal({
  capsula,
  mapaImagens,
}: {
  capsula: CapsulaMensal
  mapaImagens?: RespostaConsultaImagens
}) {
  const perfilTurno = descreverPerfilTurno(capsula.turnos)

  const capaMusicaTop = capsula.musicaMaisOuvida
    ? (capsula.musicaMaisOuvida.imagemUrl ??
      mapaImagens?.[
        gerarChaveFaixa(
          capsula.musicaMaisOuvida.codigoFaixa,
          capsula.musicaMaisOuvida.artistaPrincipal,
          capsula.musicaMaisOuvida.nomeFaixa
        )
      ]?.imagemUrl ??
      null)
    : null

  const fotoArtistaTop = capsula.artistaMaisOuvido
    ? (capsula.artistaMaisOuvido.imagemUrl ??
      mapaImagens?.[
        gerarChaveArtista(
          capsula.artistaMaisOuvido.codigoArtista,
          capsula.artistaMaisOuvido.nomeArtista
        )
      ]?.imagemUrl ??
      null)
    : null

  return (
    <VStack gap={4} align="stretch">
      <Box
        p={{ base: 4, sm: 5 }}
        borderRadius="12px"
        bgGradient="to-br"
        gradientFrom="cirqueira.musica.verde"
        gradientVia="cirqueira.musica.azul"
        gradientTo="cirqueira.musica.fundo"
        color="cirqueira.musica.fundo"
      >
        <VStack align="flex-start" gap={2}>
          <HStack gap={2} wrap="wrap">
            <Badge
              size="xs"
              borderRadius="full"
              bg="cirqueira.musica.fundo"
              color="cirqueira.musica.verde"
              fontWeight="bold"
              px={2.5}
            >
              {capsula.rotulo}
            </Badge>
            {perfilTurno && (
              <Badge
                size="xs"
                borderRadius="full"
                bg="rgba(0, 0, 0, 0.35)"
                color="cirqueira.musica.textoPrincipal"
                px={2.5}
              >
                {perfilTurno.titulo}
              </Badge>
            )}
          </HStack>

          <Flex align="baseline" gap={2.5} wrap="wrap">
            <Heading
              as="h3"
              fontSize={{ base: '3xl', sm: '4xl' }}
              fontWeight="black"
              lineHeight="1"
            >
              {formatarNumeroPtBr(capsula.totalMinutos)} min
            </Heading>
            {capsula.variacaoMinutosPercentual !== null && (
              <Badge
                size="sm"
                borderRadius="full"
                bg="cirqueira.musica.fundo"
                color={
                  capsula.variacaoMinutosPercentual >= 0 ? 'cirqueira.musica.verde' : 'red.400'
                }
                fontWeight="bold"
              >
                {formatarPercentualVariacao(capsula.variacaoMinutosPercentual)} vs mês anterior
              </Badge>
            )}
          </Flex>

          <Text fontSize="xs" fontWeight="semibold" opacity={0.9}>
            {formatarMinutosEmHorasExtenso(capsula.totalMinutos)} de música ao longo do mês
          </Text>

          <DivisaoFontesMusica
            porFonte={capsula.porFonte}
            destaque
            cor="cirqueira.musica.textoPrincipal"
          />

          <Flex gap={{ base: 4, sm: 6 }} pt={1} wrap="wrap">
            <MetricasCompactas valor={formatarNumeroPtBr(capsula.totalStreams)} rotulo="streams" />
            <MetricasCompactas
              valor={formatarNumeroPtBr(capsula.faixasDistintas)}
              rotulo="músicas"
            />
            <MetricasCompactas
              valor={formatarNumeroPtBr(capsula.artistasDistintos)}
              rotulo="artistas"
            />
            <MetricasCompactas
              valor={`${capsula.diasOuvindo}/${capsula.totalDiasNoMes}`}
              rotulo="dias ativos"
            />
          </Flex>
        </VStack>
      </Box>

      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
        {capsula.musicaMaisOuvida && (
          <Box
            p={3.5}
            borderRadius="10px"
            bg="cirqueira.musica.cartaoElevado"
            border="1px solid"
            borderColor="border.subtle"
            minW={0}
            overflow="hidden"
          >
            <HStack gap={1.5} color="cirqueira.musica.amarelo" mb={2.5}>
              <Music2 size={14} />
              <Text
                fontSize="2xs"
                fontWeight="bold"
                textTransform="uppercase"
                letterSpacing="wider"
              >
                Música #1 do mês
              </Text>
            </HStack>
            <HStack gap={3} align="center" minW={0}>
              <CapaMusica
                url={capaMusicaTop}
                alt={capsula.musicaMaisOuvida.nomeFaixa}
                boxSize="52px"
              />
              <VStack align="flex-start" gap={0.5} minW={0} flex={1}>
                <Text
                  fontSize="sm"
                  fontWeight="bold"
                  color="cirqueira.musica.textoPrincipal"
                  lineClamp={2}
                  wordBreak="break-word"
                  w="full"
                >
                  {capsula.musicaMaisOuvida.nomeFaixa}
                </Text>
                <Text fontSize="xs" color="cirqueira.musica.textoSecundario" truncate w="full">
                  {capsula.musicaMaisOuvida.artistaPrincipal}
                </Text>
                <Text fontSize="2xs" color="cirqueira.musica.verde" fontWeight="bold">
                  {formatarNumeroPtBr(capsula.musicaMaisOuvida.totalStreams)} streams ·{' '}
                  <MinutosMusica minutos={capsula.musicaMaisOuvida.totalMinutos} />
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}

        {capsula.artistaMaisOuvido && (
          <Box
            p={3.5}
            borderRadius="10px"
            bg="cirqueira.musica.cartaoElevado"
            border="1px solid"
            borderColor="border.subtle"
            minW={0}
            overflow="hidden"
          >
            <HStack gap={1.5} color="cirqueira.musica.azul" mb={2.5}>
              <Mic2 size={14} />
              <Text
                fontSize="2xs"
                fontWeight="bold"
                textTransform="uppercase"
                letterSpacing="wider"
              >
                Artista #1 do mês
              </Text>
            </HStack>
            <HStack gap={3} align="center" minW={0}>
              <CapaMusica
                url={fotoArtistaTop}
                alt={capsula.artistaMaisOuvido.nomeArtista}
                tipo="artista"
                boxSize="52px"
              />
              <VStack align="flex-start" gap={0.5} minW={0} flex={1}>
                <Text
                  fontSize="sm"
                  fontWeight="bold"
                  color="cirqueira.musica.textoPrincipal"
                  lineClamp={2}
                  wordBreak="break-word"
                  w="full"
                >
                  {capsula.artistaMaisOuvido.nomeArtista}
                </Text>
                <Text fontSize="2xs" color="cirqueira.musica.verde" fontWeight="bold">
                  {formatarNumeroPtBr(capsula.artistaMaisOuvido.totalStreams)} streams ·{' '}
                  <MinutosMusica minutos={capsula.artistaMaisOuvido.totalMinutos} />
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}
      </SimpleGrid>

      <SimpleGrid columns={{ base: 2, sm: 4 }} gap={2.5}>
        <CartaoResumoRapido
          icone={<Trophy size={13} />}
          cor="cirqueira.musica.verde"
          rotulo="Dia recorde"
          valor={capsula.diaRecorde ? <MinutosMusica minutos={capsula.diaRecorde.minutos} /> : '—'}
          detalhe={capsula.diaRecorde ? formatarDataExtensa(capsula.diaRecorde.data) : undefined}
        />
        <CartaoResumoRapido
          icone={<Clock3 size={13} />}
          cor="cirqueira.musica.azul"
          rotulo="Momento pico"
          valor={
            capsula.momentoFavorito
              ? `${NOMES_DIAS_SEMANA_EXTENSO[capsula.momentoFavorito.diaSemana]?.slice(0, 3)}, ${capsula.momentoFavorito.hora}h`
              : '—'
          }
          detalhe={perfilTurno?.titulo}
        />
        <CartaoResumoRapido
          icone={<Flame size={13} />}
          cor="cirqueira.musica.amarelo"
          rotulo="Sequência"
          valor={capsula.maiorSequencia > 0 ? `${capsula.maiorSequencia} dias` : '—'}
          detalhe="seguidos no mês"
        />
        <CartaoResumoRapido
          icone={<Sparkles size={13} />}
          cor="cirqueira.musica.verde"
          rotulo="Descobertas"
          valor={`${formatarNumeroPtBr(capsula.artistasNovos)} artistas`}
          detalhe={`${formatarNumeroPtBr(capsula.musicasNovas)} músicas novas`}
        />
      </SimpleGrid>

      {capsula.topMusicas.length > 1 && (
        <Box
          p={3.5}
          borderRadius="10px"
          bg="cirqueira.musica.cartaoElevado"
          border="1px solid"
          borderColor="border.subtle"
        >
          <Text
            fontSize="2xs"
            fontWeight="bold"
            textTransform="uppercase"
            letterSpacing="wider"
            color="cirqueira.musica.textoSecundario"
            mb={2.5}
          >
            Pódio de músicas em {formatarNomeMes(capsula.mes)}
          </Text>
          <VStack gap={2} align="stretch">
            {capsula.topMusicas.slice(0, 3).map((musica) => {
              const foto =
                musica.imagemUrl ??
                mapaImagens?.[
                  gerarChaveFaixa(musica.codigoFaixa, musica.artistaPrincipal, musica.nomeFaixa)
                ]?.imagemUrl ??
                null
              return (
                <HStack key={`${musica.posicao}-${musica.nomeFaixa}`} gap={2.5} minW={0}>
                  <Text
                    w="18px"
                    fontSize="xs"
                    fontWeight="black"
                    color={
                      musica.posicao === 1
                        ? 'cirqueira.musica.verde'
                        : 'cirqueira.musica.textoDesabilitado'
                    }
                    textAlign="center"
                    flexShrink={0}
                  >
                    #{musica.posicao}
                  </Text>
                  <CapaMusica url={foto} alt={musica.nomeFaixa} boxSize="34px" />
                  <VStack align="flex-start" gap={0} minW={0} flex={1}>
                    <Text
                      fontSize="xs"
                      fontWeight="semibold"
                      color="cirqueira.musica.textoPrincipal"
                      truncate
                      w="full"
                    >
                      {musica.nomeFaixa}
                    </Text>
                    <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" truncate w="full">
                      {musica.artistaPrincipal}
                    </Text>
                  </VStack>
                  <Text
                    fontSize="2xs"
                    fontWeight="bold"
                    color="cirqueira.musica.amarelo"
                    flexShrink={0}
                  >
                    {formatarNumeroPtBr(musica.totalStreams)}x
                  </Text>
                </HStack>
              )
            })}
          </VStack>
        </Box>
      )}
    </VStack>
  )
}

function MetricasCompactas({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <VStack align="flex-start" gap={0}>
      <Text fontSize="md" fontWeight="black" lineHeight="1.1">
        {valor}
      </Text>
      <Text fontSize="2xs" fontWeight="semibold" opacity={0.85}>
        {rotulo}
      </Text>
    </VStack>
  )
}

function CartaoResumoRapido({
  icone,
  cor,
  rotulo,
  valor,
  detalhe,
}: {
  icone: React.ReactNode
  cor: string
  rotulo: string
  valor: React.ReactNode
  detalhe?: string
}) {
  return (
    <VStack
      align="flex-start"
      gap={0.5}
      p={3}
      borderRadius="8px"
      bg="cirqueira.musica.cartaoElevado"
      border="1px solid"
      borderColor="border.subtle"
      minW={0}
    >
      <HStack gap={1} color={cor}>
        {icone}
        <Text fontSize="2xs" fontWeight="bold" textTransform="uppercase" letterSpacing="wide">
          {rotulo}
        </Text>
      </HStack>
      <Text
        fontSize="sm"
        fontWeight="bold"
        color="cirqueira.musica.textoPrincipal"
        truncate
        w="full"
      >
        {valor}
      </Text>
      {detalhe && (
        <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" truncate w="full">
          {detalhe}
        </Text>
      )}
    </VStack>
  )
}
