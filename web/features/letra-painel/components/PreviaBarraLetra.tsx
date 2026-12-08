import { Box, Button, Flex, HStack, Text, VStack } from '@chakra-ui/react'
import { memo, useState } from 'react'
import type { PreferenciasLetraPainel } from '../types'
import { LARGURAS_PREVIA, montarPrevia } from '../utils/letraPainel'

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

  return (
    <VStack align="stretch" gap={2}>
      <HStack gap={1}>
        {IDIOMAS.map((opcao) => (
          <Button
            key={opcao.valor}
            size="2xs"
            borderRadius="full"
            variant={idioma === opcao.valor ? 'solid' : 'ghost'}
            bg={idioma === opcao.valor ? 'cirqueira.musica.cartaoElevado' : 'transparent'}
            color="cirqueira.musica.textoPrincipal"
            onClick={() => setIdioma(opcao.valor)}
          >
            {opcao.rotulo}
          </Button>
        ))}
      </HStack>
      <Flex
        h="40px"
        align="center"
        px={3}
        borderRadius="lg"
        bg="cirqueira.grey.800"
        overflow="auto"
      >
        <Flex
          w={LARGURAS_PREVIA[preferencias.larguraBarra]}
          flexShrink={0}
          align="center"
          gap="6px"
          overflow="hidden"
        >
          {preferencias.iconeEsquerda === 'player' && (
            <Flex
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
          )}
          {preferencias.iconeEsquerda === 'equalizador' && (
            <Flex h="11px" flexShrink={0} align="end" gap="2px">
              {['7px', '11px', '5px'].map((altura) => (
                <Box key={altura} w="2px" h={altura} bg="cirqueira.musica.verde" />
              ))}
            </Flex>
          )}
          <Box flexShrink={0} maxW="100%" minW={0} lineHeight="1.15">
            <Text
              fontSize={previa.embaixo ? '10px' : '11px'}
              fontWeight="bold"
              color="cirqueira.grey.50"
              truncate
            >
              <Text as="span" color="cirqueira.musica.verde">
                {palavras.slice(0, cantadas).join(' ')}
              </Text>{' '}
              {palavras.slice(cantadas).join(' ')}
            </Text>
            {previa.embaixo && (
              <Text fontSize="9px" color="cirqueira.musica.verde" truncate>
                {previa.embaixo}
              </Text>
            )}
          </Box>
          {preferencias.proximaLinha && (
            <Text flex={1} minW={0} fontSize="9px" color="cirqueira.grey.400" truncate>
              › {previa.proxima}
            </Text>
          )}
        </Flex>
      </Flex>
    </VStack>
  )
})
