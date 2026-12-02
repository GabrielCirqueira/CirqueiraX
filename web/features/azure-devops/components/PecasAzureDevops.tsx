import { Badge, Box, HStack, Text } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { memo } from 'react'
import { ESCALA_CATEGORIA, categoriaDoEstado, estiloDoTipo } from '../utils'

export const animacaoEntrar = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`

export const SeloTipo = memo(function SeloTipo({
  tipo,
  compacto = false,
}: {
  tipo: string
  compacto?: boolean
}) {
  const estilo = estiloDoTipo(tipo)
  return (
    <HStack
      gap={1.5}
      px={compacto ? 1.5 : 2}
      py={0.5}
      borderRadius="6px"
      bg={`cirqueira.${estilo.escala}.500/15`}
      color={`cirqueira.${estilo.escala}.400`}
      flexShrink={0}
    >
      <Box w="6px" h="6px" borderRadius="full" bg={`cirqueira.${estilo.escala}.400`} />
      <Text fontSize="2xs" fontWeight="bold" whiteSpace="nowrap">
        {compacto ? estilo.sigla : tipo}
      </Text>
    </HStack>
  )
})

export const SeloEstado = memo(function SeloEstado({ estado }: { estado: string }) {
  const escala = ESCALA_CATEGORIA[categoriaDoEstado(estado)]
  return (
    <Badge
      size="sm"
      variant="subtle"
      bg={`cirqueira.${escala}.500/15`}
      color={`cirqueira.${escala}.400`}
      borderRadius="full"
      px={2}
      flexShrink={0}
      whiteSpace="nowrap"
    >
      {estado}
    </Badge>
  )
})
