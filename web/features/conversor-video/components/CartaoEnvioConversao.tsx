import { formatarTamanhoArquivo } from '@/features/editor-video/utils/tempoVideo'
import { Box, Button, HStack, Progress, Text, VStack } from '@chakra-ui/react'
import { AlertTriangle, X } from 'lucide-react'
import { memo } from 'react'
import type { ArquivoEmEnvio } from '../types'

const PERCENTUAL_COMPLETO = 100

interface CartaoEnvioConversaoProps {
  envio: ArquivoEmEnvio
  onCancelar: (chaveLocal: string) => void
}

export const CartaoEnvioConversao = memo(function CartaoEnvioConversao({
  envio,
  onCancelar,
}: CartaoEnvioConversaoProps) {
  const percentual = Math.min(
    PERCENTUAL_COMPLETO,
    Math.floor((envio.bytesEnviados / Math.max(1, envio.tamanhoBytes)) * PERCENTUAL_COMPLETO)
  )
  const decorridoSegundos = (Date.now() - envio.inicioEm) / 1000
  const velocidade = decorridoSegundos > 1 ? envio.bytesEnviados / decorridoSegundos : 0

  return (
    <Box
      p={3}
      borderRadius="xl"
      borderWidth="1px"
      borderColor={envio.erro ? 'cirqueira.red.400' : 'border'}
      bg="bg.subtle"
    >
      <HStack justify="space-between" gap={3} align="start">
        <VStack align="stretch" gap={1} minW={0} flex={1}>
          <Text fontSize="sm" fontWeight="semibold" truncate>
            {envio.nome}
          </Text>
          {envio.erro ? (
            <HStack gap={1} color="cirqueira.red.400">
              <AlertTriangle size={13} />
              <Text fontSize="xs">{envio.erro}</Text>
            </HStack>
          ) : (
            <>
              <Progress.Root value={percentual} size="xs" colorPalette="brand">
                <Progress.Track borderRadius="full" bg="bg.muted">
                  <Progress.Range borderRadius="full" />
                </Progress.Track>
              </Progress.Root>
              <Text fontSize="11px" color="fg.muted">
                Enviando {percentual}% · {formatarTamanhoArquivo(envio.bytesEnviados)} de{' '}
                {formatarTamanhoArquivo(envio.tamanhoBytes)}
                {velocidade > 0 ? ` · ${formatarTamanhoArquivo(velocidade)}/s` : ''}
              </Text>
            </>
          )}
        </VStack>
        <Button
          size="xs"
          variant="ghost"
          borderRadius="lg"
          aria-label="Cancelar envio"
          onClick={() => onCancelar(envio.chaveLocal)}
        >
          <X size={14} />
        </Button>
      </HStack>
    </Box>
  )
})
