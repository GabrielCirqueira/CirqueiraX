import { Center, HStack, Text, VStack } from '@chakra-ui/react'
import { memo } from 'react'
import type { RoteiroInstalacao } from '../types'
import { BlocoComando } from './BlocoComando'

interface PassosInstalacaoProps {
  roteiro: RoteiroInstalacao
}

export const PassosInstalacao = memo(function PassosInstalacao({ roteiro }: PassosInstalacaoProps) {
  return (
    <VStack align="stretch" gap={3}>
      <Text fontSize="sm" fontWeight="bold" color="cirqueira.brand.400">
        {roteiro.titulo}
      </Text>
      <VStack as="ol" align="stretch" gap={3} listStyleType="none">
        {roteiro.passos.map((passo, indice) => (
          <HStack as="li" key={passo.texto} align="flex-start" gap={3}>
            <Center
              boxSize={6}
              borderRadius="full"
              bg="cirqueira.brand.500"
              color="cirqueira.grey.0"
              fontSize="xs"
              fontWeight="black"
              flexShrink={0}
            >
              {indice + 1}
            </Center>
            <VStack align="stretch" gap={2} flex="1" minW={0}>
              <Text fontSize="sm" color="fg">
                {passo.texto}
              </Text>
              {passo.comando && <BlocoComando comando={passo.comando} />}
            </VStack>
          </HStack>
        ))}
      </VStack>
    </VStack>
  )
})
