import { Box, Button, Flex, Grid, HStack, Text, VStack } from '@chakra-ui/react'
import {
  Check,
  Compass,
  Flame,
  Heart,
  type LucideIcon,
  Moon,
  Pickaxe,
  Repeat,
  RotateCcw,
  Shuffle,
  Timer,
  X,
} from 'lucide-react'
import { type ReactNode, memo, useState } from 'react'
import type {
  HistoriaRetrospectiva,
  ItemComImagemMusica,
  PerfilOuvinte,
  RetrospectivaAnual,
} from '../../types'
import {
  INFO_PERFIL_OUVINTE,
  ROTULOS_TRACO_OUVINTE,
  calcularEquivalencias,
  calcularPercentualDoAnoOuvindo,
  corOpcaoQuiz,
  descreverPosicaoFa,
  diasNoAno,
  formatarNumeroPtBr,
  formatarPercentualVariacao,
  montarOpcoesQuiz,
  percentualDe,
  topParaSlide,
} from '../../utils'
import { CapaMusica } from '../CapaMusica'
import {
  ContadorAnimado,
  DiscoGirando,
  RotuloSlide,
  SEM_MOVIMENTO,
  Surgir,
  TituloSlide,
  animacaoCrescerLargura,
} from './PecasRetrospectiva'

export type ImagemDeItem = (item: ItemComImagemMusica) => string | null

export interface SlideBaseProps {
  dados: RetrospectivaAnual
  historia?: HistoriaRetrospectiva
  imagemDe: ImagemDeItem
}

export const ICONES_PERFIL_OUVINTE: Record<PerfilOuvinte, LucideIcon> = {
  fiel: Heart,
  explorador: Compass,
  repetidor: Repeat,
  coruja: Moon,
  maratonista: Timer,
  garimpeiro: Pickaxe,
  ecletico: Shuffle,
}

export const SlideAbertura = memo(function SlideAbertura({ dados, imagemDe }: SlideBaseProps) {
  const capas = [...dados.topMusicas.slice(0, 3), ...dados.topArtistas.slice(0, 3)]
  return (
    <VStack h="full" justify="center" gap={8} textAlign="center" px={6}>
      <Grid templateColumns="repeat(3, 1fr)" gap={3} w="min(78%, 300px)">
        {capas.map((item, indice) => (
          <Surgir
            key={'nomeFaixa' in item ? `m-${item.nomeFaixa}` : `a-${item.nome}`}
            atraso={0.15 + indice * 0.12}
            estourar
            transform={`rotate(${indice % 2 === 0 ? -4 : 5}deg)`}
          >
            <CapaMusica
              url={imagemDe(item)}
              alt={'nomeFaixa' in item ? item.nomeFaixa : item.nome}
              tipo={'nomeFaixa' in item ? 'faixa' : 'artista'}
              w="full"
              aspectRatio="1"
              h="auto"
              borderRadius={'nomeFaixa' in item ? '10px' : 'full'}
              boxShadow="0 18px 40px rgba(0, 0, 0, 0.5)"
            />
          </Surgir>
        ))}
      </Grid>
      <Surgir atraso={0.9}>
        <RotuloSlide>Sua retrospectiva</RotuloSlide>
      </Surgir>
      <Surgir atraso={1.1} estourar>
        <Text
          fontSize={{ base: '7xl', md: '8xl' }}
          fontWeight="black"
          lineHeight="0.9"
          letterSpacing="-0.04em"
        >
          {dados.ano}
        </Text>
      </Surgir>
      <Surgir atraso={1.5}>
        <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="semibold" maxW="320px">
          {dados.emAndamento
            ? 'O ano ainda não acabou, mas já dá para contar muita história.'
            : 'Bora relembrar tudo o que tocou no seu ano?'}
        </Text>
      </Surgir>
    </VStack>
  )
})

export const SlideMinutos = memo(function SlideMinutos({ dados }: SlideBaseProps) {
  const equivalencias = calcularEquivalencias(dados.totalMinutos)
  const percentualAno = calcularPercentualDoAnoOuvindo(dados, new Date())
  return (
    <VStack h="full" justify="center" align="flex-start" gap={5} px={{ base: 6, md: 10 }}>
      <Surgir>
        <RotuloSlide>Em {dados.ano} você ouviu</RotuloSlide>
      </Surgir>
      <Surgir atraso={0.2} estourar>
        <Text
          fontSize={{ base: '6xl', md: '7xl' }}
          fontWeight="black"
          lineHeight="0.95"
          letterSpacing="-0.04em"
        >
          <ContadorAnimado valor={dados.totalMinutos} duracaoMs={2400} />
        </Text>
        <Text fontSize={{ base: '2xl', md: '3xl' }} fontWeight="black">
          minutos de música
        </Text>
      </Surgir>
      <VStack align="stretch" gap={2} w="full">
        <LinhaEquivalencia atraso={1.6} destaque={formatarNumeroPtBr(equivalencias.dias)}>
          dias inteiros com fone, sem parar
        </LinhaEquivalencia>
        {equivalencias.filmes > 0 && (
          <LinhaEquivalencia atraso={1.9} destaque={formatarNumeroPtBr(equivalencias.filmes)}>
            filmes de 2 horas, se fossem filmes
          </LinhaEquivalencia>
        )}
        <LinhaEquivalencia atraso={2.2} destaque={`${percentualAno.toLocaleString('pt-BR')}%`}>
          de todo o {dados.emAndamento ? 'ano até agora' : 'ano'} com música tocando
        </LinhaEquivalencia>
        <LinhaEquivalencia atraso={2.5} destaque={`${dados.diasOuvindo}/${diasNoAno(dados.ano)}`}>
          dias com pelo menos uma música
        </LinhaEquivalencia>
      </VStack>
      {dados.variacaoMinutosAnoAnterior !== null && (
        <Surgir atraso={2.9}>
          <Box
            px={4}
            py={2}
            borderRadius="full"
            bg="cirqueira.musica.tinta"
            color="cirqueira.musica.creme"
          >
            <Text fontSize="sm" fontWeight="bold">
              {formatarPercentualVariacao(dados.variacaoMinutosAnoAnterior)} em relação a{' '}
              {dados.ano - 1}
            </Text>
          </Box>
        </Surgir>
      )}
    </VStack>
  )
})

function LinhaEquivalencia({
  atraso,
  destaque,
  children,
}: {
  atraso: number
  destaque: string
  children: ReactNode
}) {
  return (
    <Surgir atraso={atraso}>
      <HStack gap={3} align="baseline">
        <Text fontSize={{ base: '2xl', md: '3xl' }} fontWeight="black" minW="fit-content">
          {destaque}
        </Text>
        <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="semibold" opacity={0.85}>
          {children}
        </Text>
      </HStack>
    </Surgir>
  )
}

export const SlideQuiz = memo(function SlideQuiz({ dados, imagemDe }: SlideBaseProps) {
  const [escolhida, setEscolhida] = useState<number | null>(null)
  const opcoes = montarOpcoesQuiz(dados.topMusicas, dados.ano)
  const acertou = escolhida !== null && opcoes[escolhida]?.correta
  const correta = opcoes.find((opcao) => opcao.correta)

  return (
    <VStack h="full" justify="center" gap={6} px={{ base: 5, md: 8 }}>
      <Surgir textAlign="center">
        <RotuloSlide>Quiz rápido</RotuloSlide>
        <TituloSlide mt={2}>Qual foi a sua música mais ouvida em {dados.ano}?</TituloSlide>
      </Surgir>
      <VStack w="full" gap={3}>
        {opcoes.map((opcao, indice) => {
          const revelada = escolhida !== null
          const ehEscolhida = escolhida === indice
          return (
            <Surgir
              key={opcao.musica.nomeFaixa + opcao.musica.artista}
              atraso={0.3 + indice * 0.12}
              w="full"
            >
              <Button
                w="full"
                h="auto"
                py={2.5}
                px={3}
                justifyContent="flex-start"
                borderRadius="14px"
                bg={corOpcaoQuiz(revelada, opcao.correta, ehEscolhida)}
                color={revelada && opcao.correta ? 'cirqueira.musica.tinta' : 'inherit'}
                opacity={revelada && !opcao.correta && !ehEscolhida ? 0.45 : 1}
                transform={revelada && opcao.correta ? 'scale(1.03)' : 'scale(1)'}
                transition="all 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
                _hover={{ bg: revelada ? undefined : 'cirqueira.musica.vidroForte' }}
                onClick={(evento) => {
                  evento.stopPropagation()
                  if (escolhida === null) setEscolhida(indice)
                }}
                onPointerDown={(evento) => evento.stopPropagation()}
                onPointerUp={(evento) => evento.stopPropagation()}
              >
                <HStack gap={3} w="full" minW={0}>
                  <CapaMusica
                    url={imagemDe(opcao.musica)}
                    alt={opcao.musica.album}
                    boxSize="44px"
                    borderRadius="8px"
                  />
                  <VStack align="flex-start" gap={0} minW={0} flex={1}>
                    <Text fontSize="sm" fontWeight="bold" truncate maxW="full">
                      {opcao.musica.nomeFaixa}
                    </Text>
                    <Text fontSize="xs" opacity={0.75} truncate maxW="full">
                      {opcao.musica.artista}
                    </Text>
                  </VStack>
                  {revelada && opcao.correta && <Check size={20} />}
                  {revelada && ehEscolhida && !opcao.correta && <X size={20} />}
                </HStack>
              </Button>
            </Surgir>
          )
        })}
      </VStack>
      <Box minH="48px" textAlign="center">
        {escolhida !== null && (
          <Surgir estourar>
            <Text fontSize="xl" fontWeight="black">
              {acertou ? 'Acertou em cheio!' : 'Quase!'}
            </Text>
            {!acertou && correta && (
              <Text fontSize="sm" opacity={0.85}>
                Era {correta.musica.nomeFaixa}, com {formatarNumeroPtBr(correta.musica.streams)}{' '}
                streams.
              </Text>
            )}
          </Surgir>
        )}
        {escolhida === null && (
          <Text fontSize="xs" opacity={0.7}>
            Toque numa opção para responder
          </Text>
        )}
      </Box>
    </VStack>
  )
})

export const SlideMusicaDoAno = memo(function SlideMusicaDoAno({
  dados,
  imagemDe,
}: SlideBaseProps) {
  const musica = dados.topMusicas[0]
  if (!musica) return null
  const semanas = dados.emAndamento ? Math.max(1, Math.ceil(dados.diasOuvindo / 7)) : 52
  return (
    <VStack h="full" justify="center" gap={6} px={6} textAlign="center">
      <Surgir>
        <RotuloSlide>Sua música do ano</RotuloSlide>
      </Surgir>
      <Surgir atraso={0.2} estourar>
        <DiscoGirando tamanho={{ base: '220px', md: '260px' }}>
          <CapaMusica
            url={imagemDe(musica)}
            alt={musica.album}
            w="full"
            h="full"
            tamanhoIcone={64}
          />
        </DiscoGirando>
      </Surgir>
      <Surgir atraso={0.8}>
        <TituloSlide lineClamp={2}>{musica.nomeFaixa}</TituloSlide>
        <Text fontSize="lg" fontWeight="semibold" opacity={0.9} mt={1}>
          {musica.artista}
        </Text>
      </Surgir>
      <Surgir atraso={1.3}>
        <HStack gap={6} justify="center">
          <VStack gap={0}>
            <Text fontSize="3xl" fontWeight="black">
              <ContadorAnimado valor={musica.streams} />
            </Text>
            <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" opacity={0.8}>
              vezes
            </Text>
          </VStack>
          <VStack gap={0}>
            <Text fontSize="3xl" fontWeight="black">
              <ContadorAnimado valor={musica.minutos} />
            </Text>
            <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" opacity={0.8}>
              minutos
            </Text>
          </VStack>
        </HStack>
      </Surgir>
      <Surgir atraso={1.8}>
        <Text fontSize="sm" fontWeight="semibold" opacity={0.9}>
          Mais ou menos {formatarNumeroPtBr(Math.max(1, Math.round(musica.streams / semanas)))}{' '}
          vezes por semana. Ela merecia o título.
        </Text>
      </Surgir>
    </VStack>
  )
})

export const SlideArtistaDoAno = memo(function SlideArtistaDoAno({
  dados,
  historia,
  imagemDe,
}: SlideBaseProps) {
  const artista = dados.topArtistas[0]
  if (!artista) return null
  const musicaFavorita = dados.topMusicas.find((musica) =>
    [musica.artista, ...(musica.artistas ?? [])].some((nome) => nome.includes(artista.nome))
  )
  const textoFa = descreverPosicaoFa(historia?.posicaoFa ?? null)
  return (
    <VStack h="full" justify="center" gap={6} px={6} textAlign="center">
      <Surgir>
        <RotuloSlide>Seu artista do ano</RotuloSlide>
      </Surgir>
      <Surgir atraso={0.2} estourar position="relative">
        <Box
          position="absolute"
          inset="-14px"
          borderRadius="full"
          border="3px solid"
          borderColor="cirqueira.musica.amarelo"
          opacity={0.7}
        />
        <CapaMusica
          url={imagemDe(artista)}
          alt={artista.nome}
          tipo="artista"
          boxSize={{ base: '210px', md: '250px' }}
          tamanhoIcone={64}
          boxShadow="0 30px 70px rgba(0, 0, 0, 0.55)"
        />
      </Surgir>
      <Surgir atraso={0.8}>
        <Text
          fontSize={{ base: '4xl', md: '5xl' }}
          fontWeight="black"
          lineHeight="1"
          letterSpacing="-0.03em"
        >
          {artista.nome}
        </Text>
      </Surgir>
      <Surgir atraso={1.2}>
        <Text fontSize="md" fontWeight="semibold">
          <ContadorAnimado valor={artista.minutos} /> minutos ·{' '}
          {formatarNumeroPtBr(artista.streams)} streams
        </Text>
        <Text fontSize="sm" opacity={0.85} mt={1}>
          {percentualDe(artista.minutos, dados.totalMinutos).toLocaleString('pt-BR')}% de todo o seu
          tempo ouvindo música
        </Text>
      </Surgir>
      {textoFa && (
        <Surgir atraso={1.7}>
          <HStack
            px={4}
            py={2}
            borderRadius="full"
            bg="cirqueira.musica.amarelo"
            color="cirqueira.musica.tinta"
            gap={2}
          >
            <Flame size={16} />
            <Text fontSize="sm" fontWeight="bold">
              Você foi {textoFa}
            </Text>
          </HStack>
        </Surgir>
      )}
      {musicaFavorita && (
        <Surgir atraso={2.1}>
          <Text fontSize="xs" opacity={0.8}>
            Sua favorita de {artista.nome}:{' '}
            <Text as="span" fontWeight="bold">
              {musicaFavorita.nomeFaixa}
            </Text>
          </Text>
        </Surgir>
      )}
    </VStack>
  )
})

export const SlidePerfil = memo(function SlidePerfil({ historia }: SlideBaseProps) {
  if (!historia) return null
  const info = INFO_PERFIL_OUVINTE[historia.perfil.codigo]
  const Icone = ICONES_PERFIL_OUVINTE[historia.perfil.codigo]
  const tracos = [...historia.perfil.tracos].sort((a, b) => b.valor - a.valor)
  return (
    <VStack h="full" justify="center" gap={6} px={{ base: 6, md: 10 }}>
      <Surgir textAlign="center">
        <RotuloSlide>Seu perfil de ouvinte</RotuloSlide>
      </Surgir>
      <Surgir atraso={0.3} estourar>
        <Flex
          boxSize="120px"
          borderRadius="32px"
          bg={info.cor}
          color="cirqueira.musica.tinta"
          align="center"
          justify="center"
          transform="rotate(-6deg)"
          boxShadow="0 24px 60px rgba(0, 0, 0, 0.5)"
        >
          <Icone size={60} strokeWidth={2.4} />
        </Flex>
      </Surgir>
      <Surgir atraso={0.8} textAlign="center">
        <TituloSlide color={info.cor}>{info.nome}</TituloSlide>
        <Text fontSize="lg" fontWeight="semibold" mt={2}>
          {info.frase}
        </Text>
        <Text fontSize="sm" opacity={0.8} mt={1}>
          {info.descricao}
        </Text>
      </Surgir>
      <VStack w="full" maxW="360px" gap={2.5}>
        {tracos.map((traco, indice) => (
          <Surgir key={traco.codigo} atraso={1.3 + indice * 0.12} w="full">
            <HStack justify="space-between" mb={1}>
              <Text fontSize="xs" fontWeight="bold">
                {ROTULOS_TRACO_OUVINTE[traco.codigo]}
              </Text>
              <Text fontSize="xs" fontWeight="bold" opacity={0.8}>
                {traco.valor}
              </Text>
            </HStack>
            <Box h="6px" borderRadius="full" bg="cirqueira.musica.vidro" overflow="hidden">
              <Box
                h="full"
                w={`${traco.valor}%`}
                borderRadius="full"
                bg={INFO_PERFIL_OUVINTE[traco.codigo].cor}
                transformOrigin="left"
                animation={`${animacaoCrescerLargura} 1s cubic-bezier(0.22, 1, 0.36, 1) ${1.4 + indice * 0.12}s both`}
                css={SEM_MOVIMENTO}
              />
            </Box>
          </Surgir>
        ))}
      </VStack>
    </VStack>
  )
})

export interface SlideFinalProps extends SlideBaseProps {
  onRever: () => void
  onFechar: () => void
}

export const SlideFinal = memo(function SlideFinal({
  dados,
  historia,
  imagemDe,
  onRever,
  onFechar,
}: SlideFinalProps) {
  const perfil = historia ? INFO_PERFIL_OUVINTE[historia.perfil.codigo] : null
  const artista = dados.topArtistas[0]
  return (
    <VStack h="full" justify="center" gap={5} px={{ base: 4, md: 6 }}>
      <Surgir estourar w="full">
        <Box
          w="full"
          borderRadius="24px"
          bg="cirqueira.musica.creme"
          color="cirqueira.musica.tinta"
          p={{ base: 5, md: 6 }}
          boxShadow="0 30px 80px rgba(0, 0, 0, 0.55)"
        >
          <HStack gap={4} mb={5}>
            {artista && (
              <CapaMusica
                url={imagemDe(artista)}
                alt={artista.nome}
                tipo="artista"
                boxSize="84px"
                tamanhoIcone={32}
              />
            )}
            <VStack align="flex-start" gap={0}>
              <Text
                fontSize="xs"
                fontWeight="black"
                textTransform="uppercase"
                letterSpacing="0.2em"
              >
                Retrospectiva {dados.ano}
              </Text>
              <Text fontSize="3xl" fontWeight="black" lineHeight="1">
                {formatarNumeroPtBr(Math.round(dados.totalMinutos))}
              </Text>
              <Text fontSize="xs" fontWeight="bold">
                minutos ouvidos
              </Text>
            </VStack>
          </HStack>
          <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap={4}>
            <ListaFinal
              titulo="Top artistas"
              itens={topParaSlide(dados.topArtistas).map((item) => item.nome)}
            />
            <ListaFinal
              titulo="Top músicas"
              itens={topParaSlide(dados.topMusicas).map((item) => item.nomeFaixa)}
            />
          </Grid>
          {perfil && (
            <HStack
              mt={5}
              px={3}
              py={2}
              borderRadius="12px"
              bg={perfil.cor}
              justify="space-between"
            >
              <Text fontSize="xs" fontWeight="black" textTransform="uppercase">
                Perfil
              </Text>
              <Text fontSize="sm" fontWeight="black">
                {perfil.nome}
              </Text>
            </HStack>
          )}
        </Box>
      </Surgir>
      <Surgir atraso={0.6} w="full">
        <HStack gap={3} w="full">
          <Button
            flex={1}
            borderRadius="full"
            bg="cirqueira.musica.vidro"
            color="inherit"
            onClick={(evento) => {
              evento.stopPropagation()
              onRever()
            }}
            onPointerDown={(evento) => evento.stopPropagation()}
            onPointerUp={(evento) => evento.stopPropagation()}
          >
            <RotateCcw size={16} /> Rever
          </Button>
          <Button
            flex={1}
            borderRadius="full"
            bg="cirqueira.musica.verde"
            color="cirqueira.musica.tinta"
            fontWeight="black"
            onClick={(evento) => {
              evento.stopPropagation()
              onFechar()
            }}
            onPointerDown={(evento) => evento.stopPropagation()}
            onPointerUp={(evento) => evento.stopPropagation()}
          >
            Ver todos os detalhes
          </Button>
        </HStack>
      </Surgir>
    </VStack>
  )
})

function ListaFinal({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <VStack align="stretch" gap={1} minW={0}>
      <Text
        fontSize="2xs"
        fontWeight="black"
        textTransform="uppercase"
        letterSpacing="0.15em"
        opacity={0.7}
      >
        {titulo}
      </Text>
      {itens.map((item, indice) => (
        <HStack key={item} gap={2} minW={0}>
          <Text fontSize="sm" fontWeight="black" w="14px">
            {indice + 1}
          </Text>
          <Text fontSize="sm" fontWeight="semibold" truncate>
            {item}
          </Text>
        </HStack>
      ))}
    </VStack>
  )
}
