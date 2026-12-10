import { Box, Button, Code, Flex, HStack, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { ChevronDown, ChevronUp, Copy } from 'lucide-react'
import { memo, useState } from 'react'
import { useCopiarTextoLetraPainel } from '../hooks/useTokensLetraPainel'
import { AMBIENTES_LINUX, PASSOS_INSTALACAO, comandoDeInstalacao } from '../utils/letraPainel'
import { PreferenciasLetraPainelForm } from './PreferenciasLetraPainelForm'
import { TokensLetraPainel } from './TokensLetraPainel'

function TituloBloco({ children }: { children: string }) {
  return (
    <Text fontSize="sm" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
      {children}
    </Text>
  )
}

export const SecaoLetraPainel = memo(function SecaoLetraPainel({
  abertaDeInicio = false,
}: { abertaDeInicio?: boolean }) {
  const [aberta, setAberta] = useState(abertaDeInicio)
  const copiar = useCopiarTextoLetraPainel()
  const comando = comandoDeInstalacao(window.location.origin)

  return (
    <VStack align="stretch" gap={5} p={4} borderRadius="xl" bg="cirqueira.musica.cartao">
      <HStack justify="space-between" gap={3} flexWrap="wrap">
        <Text fontSize="sm" color="cirqueira.musica.textoSecundario" flex="1" minW="220px">
          O Lyrix mostra a linha atual da música na barra de tarefas do Linux, com pronúncia e
          tradução, lendo direto do player do computador.
        </Text>
        <Button
          size="sm"
          borderRadius="full"
          variant="outline"
          borderColor="cirqueira.musica.verde"
          color="cirqueira.musica.textoPrincipal"
          _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
          _expanded={{ bg: 'transparent' }}
          aria-expanded={aberta}
          onClick={() => setAberta(!aberta)}
        >
          {aberta ? 'Fechar' : 'Instalar e configurar'}
          {aberta ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </Button>
      </HStack>

      {aberta && (
        <>
          <VStack align="stretch" gap={3}>
            <TituloBloco>Como instalar</TituloBloco>
            <SimpleGrid as="ol" columns={{ base: 1, sm: 2, lg: 4 }} gap={2} listStyleType="none">
              {PASSOS_INSTALACAO.map((passo, indice) => (
                <VStack
                  as="li"
                  key={passo.titulo}
                  align="start"
                  gap={2}
                  p={3}
                  borderRadius="xl"
                  bg="cirqueira.musica.fundo"
                >
                  <Flex
                    w={7}
                    h={7}
                    align="center"
                    justify="center"
                    borderRadius="full"
                    bg="cirqueira.musica.verde"
                    color="cirqueira.grey.950"
                    fontSize="xs"
                    fontWeight="black"
                  >
                    {indice + 1}
                  </Flex>
                  <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
                    {passo.titulo}
                  </Text>
                  <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
                    {passo.texto}
                  </Text>
                </VStack>
              ))}
            </SimpleGrid>
            <HStack gap={2} align="stretch">
              <Box
                flex="1"
                minW={0}
                px={3}
                py={2}
                borderRadius="lg"
                bg="cirqueira.musica.fundo"
                overflowX="auto"
              >
                <Code
                  bg="transparent"
                  color="cirqueira.musica.textoPrincipal"
                  fontSize="xs"
                  whiteSpace="nowrap"
                >
                  {comando}
                </Code>
              </Box>
              <Button
                size="sm"
                h="auto"
                borderRadius="lg"
                variant="outline"
                borderColor="cirqueira.musica.cartaoElevado"
                color="cirqueira.musica.textoPrincipal"
                _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
                aria-label="Copiar o comando de instalação"
                onClick={() => copiar.mutate(comando)}
              >
                <Copy size={14} />
              </Button>
            </HStack>
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={2}>
              {AMBIENTES_LINUX.map((ambiente) => (
                <VStack
                  key={ambiente.nome}
                  align="start"
                  gap={0.5}
                  p={3}
                  borderRadius="lg"
                  bg="cirqueira.musica.fundo"
                >
                  <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
                    {ambiente.nome}
                  </Text>
                  <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
                    {ambiente.passo}
                  </Text>
                </VStack>
              ))}
            </SimpleGrid>
          </VStack>

          <VStack align="stretch" gap={3}>
            <TituloBloco>Computadores conectados</TituloBloco>
            <TokensLetraPainel />
          </VStack>

          <VStack align="stretch" gap={3}>
            <TituloBloco>Configurações</TituloBloco>
            <PreferenciasLetraPainelForm />
          </VStack>
        </>
      )}
    </VStack>
  )
})
