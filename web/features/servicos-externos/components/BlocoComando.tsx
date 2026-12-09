import { Box, Button, Code, HStack } from '@chakra-ui/react'
import { Copy } from 'lucide-react'
import { memo } from 'react'
import { useCopiarComando } from '../hooks/useCopiarComando'

interface BlocoComandoProps {
  comando: string
}

export const BlocoComando = memo(function BlocoComando({ comando }: BlocoComandoProps) {
  const copiar = useCopiarComando()

  return (
    <HStack gap={2} align="stretch" w="full">
      <Box
        flex="1"
        minW={0}
        px={3}
        py={2}
        borderRadius="lg"
        bg="bg.canvas"
        border="1px solid"
        borderColor="border.subtle"
        overflowX="auto"
      >
        <Code bg="transparent" color="fg" fontSize="xs" whiteSpace="nowrap">
          {comando}
        </Code>
      </Box>
      <Button
        size="sm"
        h="auto"
        borderRadius="lg"
        variant="outline"
        borderColor="border.subtle"
        color="fg"
        aria-label="Copiar o comando"
        loading={copiar.isPending}
        onClick={() => copiar.mutate(comando)}
      >
        <Copy size={14} />
      </Button>
    </HStack>
  )
})
