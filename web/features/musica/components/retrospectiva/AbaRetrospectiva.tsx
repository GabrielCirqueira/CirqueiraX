import {
  Box,
  Button,
  Grid,
  HStack,
  Link,
  SimpleGrid,
  Skeleton,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Disc3, Mic2, Music2, Play } from 'lucide-react'
import { type ReactNode, memo, useState } from 'react'
import {
  useHistoriaRetrospectivaMusica,
  useImagensItensMusica,
  useRetrospectivaMusica,
} from '../../hooks'
import type { HistoriaRetrospectiva, RetrospectivaAnual } from '../../types'
import {
  FUNDOS_SLIDE,
  INFO_PERFIL_OUVINTE,
  calcularEquivalencias,
  calcularPercentualDoAnoOuvindo,
  diasNoAno,
  formatarNumeroPtBr,
  formatarPercentualVariacao,
  gerarRotaArtista,
  gerarRotaMusica,
  listarItensComImagemRetrospectiva,
} from '../../utils'
import { CabecalhoSecaoMusica } from '../CabecalhoSecaoMusica'
import { CapaMusica } from '../CapaMusica'
import { DivisaoFontesMusica } from '../DivisaoFontesMusica'
import { GraficoMensalMusica } from '../GraficoMensalMusica'
import { LinkMusica } from '../LinkMusica'
import { MinutosMusica } from '../MinutosMusica'
import {
  BlocoArquivo,
  BlocoCorridaArtistas,
  BlocoDescobertas,
  BlocoHabitos,
  BlocoHorarios,
  BlocoMusicaDoMes,
  BlocoPerfilOuvinte,
  CartaoResumo,
} from './BlocosResumoRetrospectiva'
import { ContadorAnimado, FundoAnimado, Surgir } from './PecasRetrospectiva'
import { PlayerRetrospectiva } from './PlayerRetrospectiva'
import type { ImagemDeItem } from './SlidesDestaqueRetrospectiva'

export interface AbaRetrospectivaProps {
  habilitado: boolean
}

export const AbaRetrospectiva = memo(function AbaRetrospectiva({
  habilitado,
}: AbaRetrospectivaProps) {
  const [ano, setAno] = useState(() => new Date().getFullYear())
  const { data: dados, isLoading } = useRetrospectivaMusica(ano, habilitado)
  const { data: historia } = useHistoriaRetrospectivaMusica(ano, habilitado)

  return (
    <VStack align="stretch" gap={4} w="full">
      <CabecalhoSecaoMusica
        titulo="Retrospectiva do ano"
        cor="cirqueira.musica.rosa"
        descricao="Seu ano em música, em stories e com todos os detalhes"
        acoes={
          <HStack gap={1} flexWrap="wrap">
            {(dados?.anosDisponiveis ?? [ano]).map((opcao) => (
              <Button
                key={opcao}
                size="xs"
                h="28px"
                borderRadius="full"
                fontWeight="bold"
                bg={opcao === ano ? 'cirqueira.musica.rosa' : 'cirqueira.musica.cartao'}
                color={
                  opcao === ano ? 'cirqueira.musica.tinta' : 'cirqueira.musica.textoSecundario'
                }
                onClick={() => setAno(opcao)}
              >
                {opcao}
              </Button>
            ))}
          </HStack>
        }
      />
      {isLoading || !dados ? (
        <VStack align="stretch" gap={4}>
          <Skeleton h="340px" borderRadius="24px" />
          <Skeleton h="420px" borderRadius="16px" />
        </VStack>
      ) : (
        <ConteudoRetrospectiva key={dados.ano} dados={dados} historia={historia} />
      )}
    </VStack>
  )
})

function ConteudoRetrospectiva({
  dados,
  historia,
}: { dados: RetrospectivaAnual; historia?: HistoriaRetrospectiva }) {
  const [assistindo, setAssistindo] = useState(false)
  const imagemDe = useImagensItensMusica(listarItensComImagemRetrospectiva(dados, historia))

  if (dados.totalStreams === 0) {
    return (
      <Box p={8} borderRadius="16px" bg="cirqueira.musica.cartao" textAlign="center">
        <Text fontSize="sm" color="cirqueira.musica.textoSecundario">
          Nenhuma reprodução registrada em {dados.ano}.
        </Text>
      </Box>
    )
  }

  return (
    <VStack align="stretch" gap={4}>
      <CapaRetrospectiva
        dados={dados}
        historia={historia}
        imagemDe={imagemDe}
        onAssistir={() => setAssistindo(true)}
      />
      <NumerosRetrospectiva dados={dados} />
      <TopsRetrospectiva dados={dados} imagemDe={imagemDe} />
      {historia ? (
        <>
          <Grid
            templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1.4fr)' }}
            gap={4}
          >
            <BlocoPerfilOuvinte dados={dados} historia={historia} imagemDe={imagemDe} />
            <BlocoCorridaArtistas dados={dados} historia={historia} imagemDe={imagemDe} />
          </Grid>
          <BlocoMusicaDoMes dados={dados} historia={historia} imagemDe={imagemDe} />
          <BlocoHorarios dados={dados} historia={historia} imagemDe={imagemDe} />
          <BlocoHabitos dados={dados} historia={historia} imagemDe={imagemDe} />
          <Grid
            templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1fr)' }}
            gap={4}
          >
            <BlocoDescobertas dados={dados} historia={historia} imagemDe={imagemDe} />
            <BlocoArquivo dados={dados} historia={historia} imagemDe={imagemDe} />
          </Grid>
        </>
      ) : (
        <Skeleton h="380px" borderRadius="16px" />
      )}
      <CartaoResumo titulo={`Minutos por mês em ${dados.ano}`} cor="cirqueira.musica.verde">
        <GraficoMensalMusica
          pontos={dados.meses}
          destacarUltimo={false}
          altura="220px"
          mostrarMedia
        />
      </CartaoResumo>
      <PlayerRetrospectiva
        aberto={assistindo}
        onFechar={() => setAssistindo(false)}
        dados={dados}
        historia={historia}
        imagemDe={imagemDe}
      />
    </VStack>
  )
}

interface CapaRetrospectivaProps {
  dados: RetrospectivaAnual
  historia?: HistoriaRetrospectiva
  imagemDe: ImagemDeItem
  onAssistir: () => void
}

function CapaRetrospectiva({ dados, historia, imagemDe, onAssistir }: CapaRetrospectivaProps) {
  const perfil = historia ? INFO_PERFIL_OUVINTE[historia.perfil.codigo] : null
  const capas = dados.topMusicas.slice(0, 5)
  return (
    <Box
      position="relative"
      overflow="hidden"
      borderRadius="24px"
      minH={{ base: '360px', md: '340px' }}
      color="cirqueira.musica.textoPrincipal"
    >
      <FundoAnimado cores={FUNDOS_SLIDE.abertura} />
      <Grid
        position="relative"
        templateColumns={{ base: 'minmax(0, 1fr)', md: 'minmax(0, 1.2fr) minmax(0, 1fr)' }}
        gap={6}
        p={{ base: 6, md: 10 }}
        alignItems="center"
      >
        <VStack align="flex-start" gap={3}>
          <Surgir>
            <Text fontSize="xs" fontWeight="black" textTransform="uppercase" letterSpacing="0.25em">
              Seu {dados.ano} em música{dados.emAndamento ? ' · em andamento' : ''}
            </Text>
          </Surgir>
          <Surgir atraso={0.15}>
            <Text
              fontSize={{ base: '6xl', md: '8xl' }}
              fontWeight="black"
              lineHeight="0.9"
              letterSpacing="-0.04em"
            >
              <ContadorAnimado valor={dados.totalMinutos} />
            </Text>
            <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">
              minutos ouvidos
            </Text>
          </Surgir>
          {perfil && (
            <Surgir atraso={0.4}>
              <HStack
                px={3}
                py={1.5}
                borderRadius="full"
                bg={perfil.cor}
                color="cirqueira.musica.tinta"
              >
                <Text fontSize="xs" fontWeight="black" textTransform="uppercase">
                  Perfil: {perfil.nome}
                </Text>
              </HStack>
            </Surgir>
          )}
          <Surgir atraso={0.6}>
            <Button
              size="lg"
              borderRadius="full"
              bg="cirqueira.musica.creme"
              color="cirqueira.musica.tinta"
              fontWeight="black"
              px={7}
              mt={2}
              _hover={{ transform: 'scale(1.04)' }}
              transition="transform 0.2s ease"
              onClick={onAssistir}
            >
              <Play size={18} fill="currentColor" /> Assistir minha retrospectiva
            </Button>
          </Surgir>
        </VStack>
        <Box
          position="relative"
          h={{ base: '170px', md: '260px' }}
          display={{ base: 'none', sm: 'block' }}
        >
          {capas.map((musica, indice) => (
            <Surgir
              key={`${musica.nomeFaixa}-${musica.artista}`}
              atraso={0.2 + indice * 0.12}
              estourar
              position="absolute"
              top={`${[8, 0, 30, 4, 38][indice]}%`}
              left={`${indice * 17}%`}
              zIndex={5 - indice}
              transform={`rotate(${[-8, 4, -3, 7, -5][indice]}deg)`}
            >
              <CapaMusica
                url={imagemDe(musica)}
                alt={musica.album}
                boxSize={{ base: '110px', md: indice === 0 ? '180px' : '140px' }}
                borderRadius="14px"
                boxShadow="0 24px 50px rgba(0, 0, 0, 0.55)"
              />
            </Surgir>
          ))}
        </Box>
      </Grid>
    </Box>
  )
}

function NumeroDestaque({
  valor,
  rotulo,
  detalhe,
}: { valor: ReactNode; rotulo: string; detalhe?: ReactNode }) {
  return (
    <VStack
      align="flex-start"
      gap={0.5}
      p={4}
      borderRadius="14px"
      bg="cirqueira.musica.cartao"
      border="1px solid"
      borderColor="cirqueira.musica.cartaoElevado"
      minW={0}
    >
      <Text
        fontSize="2xl"
        fontWeight="black"
        color="cirqueira.musica.textoPrincipal"
        lineHeight="1.1"
      >
        {valor}
      </Text>
      <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoSecundario">
        {rotulo}
      </Text>
      {detalhe && (
        <Box fontSize="2xs" color="cirqueira.musica.textoDesabilitado">
          {detalhe}
        </Box>
      )}
    </VStack>
  )
}

function NumerosRetrospectiva({ dados }: { dados: RetrospectivaAnual }) {
  const equivalencias = calcularEquivalencias(dados.totalMinutos)
  return (
    <SimpleGrid columns={{ base: 2, md: 3, lg: 6 }} gap={3}>
      <NumeroDestaque
        valor={formatarNumeroPtBr(dados.totalStreams)}
        rotulo="streams"
        detalhe={<DivisaoFontesMusica porFonte={dados.porFonte} />}
      />
      <NumeroDestaque
        valor={formatarNumeroPtBr(dados.artistasDistintos)}
        rotulo="artistas diferentes"
      />
      <NumeroDestaque
        valor={formatarNumeroPtBr(dados.faixasDistintas)}
        rotulo="músicas diferentes"
      />
      <NumeroDestaque
        valor={`${dados.diasOuvindo}/${diasNoAno(dados.ano)}`}
        rotulo="dias com música"
      />
      <NumeroDestaque
        valor={`${calcularPercentualDoAnoOuvindo(dados, new Date()).toLocaleString('pt-BR')}%`}
        rotulo="do ano com música tocando"
        detalhe={`${formatarNumeroPtBr(equivalencias.dias)} dias inteiros`}
      />
      <NumeroDestaque
        valor={
          dados.variacaoMinutosAnoAnterior === null
            ? '—'
            : formatarPercentualVariacao(dados.variacaoMinutosAnoAnterior)
        }
        rotulo={`em minutos, comparado a ${dados.ano - 1}`}
      />
    </SimpleGrid>
  )
}

function TopsRetrospectiva({
  dados,
  imagemDe,
}: { dados: RetrospectivaAnual; imagemDe: ImagemDeItem }) {
  return (
    <SimpleGrid columns={{ base: 1, lg: 3 }} gap={4}>
      <CartaoResumo titulo="Top 10 artistas" cor="cirqueira.musica.azul">
        <ListaTopo icone={<Mic2 size={14} />}>
          {dados.topArtistas.map((artista, indice) => (
            <ItemTopo
              key={artista.nome}
              posicao={indice + 1}
              rota={gerarRotaArtista(artista.nome, artista.artistaUuid)}
              capa={
                <CapaMusica
                  url={imagemDe(artista)}
                  alt={artista.nome}
                  tipo="artista"
                  boxSize="44px"
                />
              }
              titulo={artista.nome}
              subtitulo={
                <>
                  {formatarNumeroPtBr(artista.streams)} streams ·{' '}
                  <MinutosMusica minutos={artista.minutos} porFonte={artista.porFonte} />
                </>
              }
            />
          ))}
        </ListaTopo>
      </CartaoResumo>
      <CartaoResumo titulo="Top 10 músicas" cor="cirqueira.musica.verde">
        <ListaTopo icone={<Music2 size={14} />}>
          {dados.topMusicas.map((musica, indice) => (
            <ItemTopo
              key={`${musica.nomeFaixa}-${musica.artista}`}
              posicao={indice + 1}
              rota={gerarRotaMusica(musica.nomeFaixa, musica.artista, musica.musicaUuid)}
              capa={<CapaMusica url={imagemDe(musica)} alt={musica.album} boxSize="44px" />}
              titulo={musica.nomeFaixa}
              subtitulo={
                <>
                  {musica.artista} · {formatarNumeroPtBr(musica.streams)} streams
                </>
              }
            />
          ))}
        </ListaTopo>
      </CartaoResumo>
      <CartaoResumo titulo="Top 10 álbuns" cor="cirqueira.musica.amarelo">
        <ListaTopo icone={<Disc3 size={14} />}>
          {dados.topAlbuns.map((album, indice) => (
            <ItemTopo
              key={`${album.album}-${album.artista}`}
              posicao={indice + 1}
              rota={gerarRotaArtista(album.artista)}
              capa={
                <CapaMusica url={imagemDe(album)} alt={album.album} tipo="album" boxSize="44px" />
              }
              titulo={album.album}
              subtitulo={
                <>
                  {album.artista} · {formatarNumeroPtBr(album.streams)} streams
                </>
              }
            />
          ))}
        </ListaTopo>
      </CartaoResumo>
    </SimpleGrid>
  )
}

function ListaTopo({ icone, children }: { icone: ReactNode; children: ReactNode }) {
  return (
    <VStack align="stretch" gap={1} position="relative">
      <Box position="absolute" top={-9} right={0} color="cirqueira.musica.textoDesabilitado">
        {icone}
      </Box>
      {children}
    </VStack>
  )
}

interface ItemTopoProps {
  posicao: number
  rota: string
  capa: ReactNode
  titulo: string
  subtitulo: ReactNode
}

function ItemTopo({ posicao, rota, capa, titulo, subtitulo }: ItemTopoProps) {
  return (
    <Link asChild _hover={{ textDecoration: 'none' }} display="block">
      <LinkMusica to={rota}>
        <HStack
          gap={3}
          p={1.5}
          borderRadius="10px"
          _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
          transition="background-color 0.2s ease"
        >
          <Text
            w="20px"
            fontSize={posicao <= 3 ? 'md' : 'sm'}
            fontWeight="black"
            textAlign="center"
            color={posicao === 1 ? 'cirqueira.musica.verde' : 'cirqueira.musica.textoDesabilitado'}
          >
            {posicao}
          </Text>
          {capa}
          <VStack align="flex-start" gap={0} minW={0} flex={1}>
            <Text
              fontSize="sm"
              fontWeight="semibold"
              color="cirqueira.musica.textoPrincipal"
              truncate
              maxW="full"
            >
              {titulo}
            </Text>
            <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" truncate maxW="full">
              {subtitulo}
            </Text>
          </VStack>
        </HStack>
      </LinkMusica>
    </Link>
  )
}
