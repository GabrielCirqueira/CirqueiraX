import { Box, Button, Flex, HStack, Text, VStack } from '@chakra-ui/react'
import { Pause, SkipBack, SkipForward } from 'lucide-react'
import type { ReactNode } from 'react'
import { memo, useState } from 'react'
import type { PreferenciasLetraPainel } from '../types'
import {
  ALINHAMENTOS_PREVIA,
  CORES_PREVIA,
  LARGURAS_PREVIA,
  RAIOS_PREVIA,
  corDaLinhaDeBaixoPrevia,
  montarPrevia,
} from '../utils/letraPainel'

const IDIOMAS = [
  { valor: 'en', rotulo: 'Música em inglês' },
  { valor: 'pt', rotulo: 'Música em português' },
] as const

interface PreviaBarraLetraProps {
  preferencias: PreferenciasLetraPainel
}

export const PreviaBarraLetra = memo(function PreviaBarraLetra({
  preferencias,
}: PreviaBarraLetraProps) {
  const [idioma, setIdioma] = useState<'en' | 'pt'>('en')
  const previa = montarPrevia(preferencias, idioma)
  const palavras = previa.principal.split(' ')
  const cantadas = preferencias.pintarLinha ? Math.ceil(palavras.length / 2) : 0
  const cor = CORES_PREVIA[preferencias.corDestaque]
  const largura = preferencias.larguraPx || LARGURAS_PREVIA[preferencias.larguraBarra]
  const tamanho = `${preferencias.tamanhoFonte || (previa.embaixo ? 10 : 11)}px`
  const tamanhoProxima = `${preferencias.tamanhoProxima || 9}px`

  const pecas = { esquerda: [] as ReactNode[], direita: [] as ReactNode[] }
  const colocar = (lado: 'esquerda' | 'direita', peca: ReactNode) => pecas[lado].push(peca)
  if (preferencias.controlesNaBarra)
    colocar(
      preferencias.posicaoControles,
      <HStack key="controles" gap="4px" flexShrink={0} color="cirqueira.grey.50">
        <SkipBack size={11} />
        <Pause size={11} />
        <SkipForward size={11} />
      </HStack>
    )
  if (preferencias.botaoPausa)
    colocar(
      preferencias.posicaoPausa,
      <Flex key="pausa" flexShrink={0} color="cirqueira.grey.50">
        <Pause size={13} />
      </Flex>
    )
  if (preferencias.mostrarCapa)
    colocar(
      preferencias.posicaoCapa,
      <Box
        key="capa"
        w="28px"
        h="28px"
        flexShrink={0}
        bgGradient="to-b"
        gradientFrom="yellow.400"
        gradientTo="red.500"
      />
    )
  if (preferencias.mostrarIcone)
    colocar(
      preferencias.posicaoIcone,
      <Flex
        key="icone"
        w="17px"
        h="17px"
        flexShrink={0}
        align="center"
        justify="center"
        borderRadius="full"
        bg="cirqueira.musica.verde"
        color="cirqueira.grey.950"
        fontSize="9px"
      >
        ♪
      </Flex>
    )
  if (preferencias.mostrarEqualizador)
    colocar(
      preferencias.posicaoEqualizador,
      <Flex key="equalizador" h="11px" flexShrink={0} align="end" gap="2px">
        {['7px', '11px', '5px'].map((altura) => (
          <Box key={altura} w="2px" h={altura} bg={cor} />
        ))}
      </Flex>
    )
  if (preferencias.mostrarTempo)
    colocar(
      preferencias.posicaoTempo,
      <Text key="tempo" flexShrink={0} fontSize={tamanhoProxima} color="cirqueira.grey.400">
        1:23
      </Text>
    )

  return (
    <VStack align="stretch" gap={2}>
      <HStack gap={1}>
        {IDIOMAS.map((opcao) => (
          <Button
            key={opcao.valor}
            size="2xs"
            borderRadius="full"
            variant="ghost"
            bg={idioma === opcao.valor ? 'cirqueira.musica.cartaoElevado' : 'transparent'}
            color="cirqueira.musica.textoPrincipal"
            onClick={() => setIdioma(opcao.valor)}
          >
            {opcao.rotulo}
          </Button>
        ))}
      </HStack>
      <Flex
        h="44px"
        align="center"
        px={3}
        borderRadius="lg"
        bg="cirqueira.grey.800"
        overflow="auto"
      >
        <VStack
          w={`${largura}px`}
          flexShrink={0}
          align={ALINHAMENTOS_PREVIA[preferencias.alinhamento]}
          gap="2px"
          px={preferencias.fundo ? '10px' : '4px'}
          py="1px"
          borderRadius={RAIOS_PREVIA[preferencias.arredondamento]}
          bg={preferencias.fundo ? 'whiteAlpha.200' : 'transparent'}
        >
          <Flex maxW="100%" align="center" gap="6px" overflow="hidden">
            {pecas.esquerda}
            {preferencias.mostrarNome && (
              <Text
                flexShrink={0}
                maxW="120px"
                px="5px"
                borderRadius="md"
                bg="whiteAlpha.100"
                fontSize={tamanhoProxima}
                color="cirqueira.grey.200"
                truncate
              >
                {idioma === 'en' ? 'Morning Light' : 'Café Esfriou'}
              </Text>
            )}
            <Box flexShrink={0} maxW="100%" minW={0} lineHeight="1.15">
              <Text
                fontSize={tamanho}
                fontWeight={preferencias.negrito ? 'bold' : 'normal'}
                color="cirqueira.grey.50"
                truncate
              >
                <Text as="span" color={cor}>
                  {palavras.slice(0, cantadas).join(' ')}
                </Text>{' '}
                {palavras.slice(cantadas).join(' ')}
              </Text>
              {previa.embaixo && (
                <Text
                  fontSize={`${preferencias.tamanhoEmbaixo || 9}px`}
                  color={corDaLinhaDeBaixoPrevia(preferencias)}
                  truncate
                >
                  {previa.embaixo}
                </Text>
              )}
              {preferencias.progressoLinha && <Box w="50%" h="2px" bg={cor} />}
            </Box>
            {preferencias.proximaLinha && (
              <Text minW={0} fontSize={tamanhoProxima} color="cirqueira.grey.400" truncate>
                › {previa.proxima}
              </Text>
            )}
            {pecas.direita}
          </Flex>
          {preferencias.progressoMusica && <Box alignSelf="start" w="35%" h="2px" bg={cor} />}
        </VStack>
      </Flex>
    </VStack>
  )
})
