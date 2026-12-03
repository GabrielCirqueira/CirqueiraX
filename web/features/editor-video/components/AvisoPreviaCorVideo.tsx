import { Box, Button, HStack, Progress, Text, VStack } from '@chakra-ui/react'
import { CheckCircle2, Palette, TriangleAlert } from 'lucide-react'
import { memo } from 'react'
import type { EstadoPreviaCorVideo, ProgressoUploadVideo } from '../types'

export interface AvisoPreviaCorVideoProps {
  videoHdr: boolean
  previaCor: EstadoPreviaCorVideo | null
  arquivoLocal: boolean
  upload: ProgressoUploadVideo
  onPrepararPrevia: () => void
}

function porcentagemUpload(upload: ProgressoUploadVideo): number {
  if (upload.totalBytes <= 0) return 0
  return Math.round((upload.bytesEnviados / upload.totalBytes) * 100)
}

function LinhaAviso({
  tom,
  icone,
  children,
}: {
  tom: 'info' | 'sucesso' | 'alerta'
  icone: React.ReactNode
  children: React.ReactNode
}) {
  const cores = {
    info: { bg: 'cirqueira.blue.500/10', color: 'cirqueira.blue.400' },
    sucesso: { bg: 'cirqueira.green.500/10', color: 'cirqueira.green.400' },
    alerta: { bg: 'cirqueira.orange.500/10', color: 'cirqueira.orange.400' },
  }[tom]

  return (
    <HStack gap={2} align="start" px={3} py={2} borderRadius="lg" {...cores} mb={2}>
      <Box pt="2px" flexShrink={0}>
        {icone}
      </Box>
      <VStack align="stretch" gap={1.5} flex={1} minW={0}>
        {children}
      </VStack>
    </HStack>
  )
}

/**
 * Vídeo HDR aparece diferente em cada aparelho. Este aviso acompanha a prévia gerada no servidor
 * com a mesma conversão de cor da exportação, para a edição bater com o vídeo final.
 */
export const AvisoPreviaCorVideo = memo(function AvisoPreviaCorVideo({
  videoHdr,
  previaCor,
  arquivoLocal,
  upload,
  onPrepararPrevia,
}: AvisoPreviaCorVideoProps) {
  if (!videoHdr) return null

  if (previaCor?.status === 'pronta') {
    return (
      <LinhaAviso tom="sucesso" icone={<CheckCircle2 size={14} />}>
        <Text fontSize="xs" lineHeight="1.5">
          Vídeo HDR: a prévia já mostra as cores do vídeo final.
        </Text>
      </LinhaAviso>
    )
  }

  if (previaCor?.status === 'gerando') {
    return (
      <LinhaAviso tom="info" icone={<Palette size={14} />}>
        <Text fontSize="xs" lineHeight="1.5">
          Vídeo HDR: preparando a prévia com as cores do vídeo final ({previaCor.progresso}%). Pode
          seguir cortando; as cores da prévia mudam sozinhas quando terminar.
        </Text>
        <Progress.Root value={previaCor.progresso} size="xs" colorPalette="blue">
          <Progress.Track>
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
      </LinhaAviso>
    )
  }

  if (previaCor?.status === 'erro') {
    return (
      <LinhaAviso tom="alerta" icone={<TriangleAlert size={14} />}>
        <Text fontSize="xs" lineHeight="1.5">
          Vídeo HDR: não deu para preparar a prévia com as cores finais. O vídeo final pode sair com
          cores diferentes das que aparecem aqui.
        </Text>
      </LinhaAviso>
    )
  }

  if (!arquivoLocal) return null

  if (upload.status === 'enviando') {
    return (
      <LinhaAviso tom="info" icone={<Palette size={14} />}>
        <Text fontSize="xs" lineHeight="1.5">
          Enviando o vídeo para preparar a prévia com as cores finais ({porcentagemUpload(upload)}
          %).
        </Text>
      </LinhaAviso>
    )
  }

  return (
    <LinhaAviso tom="alerta" icone={<TriangleAlert size={14} />}>
      <Text fontSize="xs" lineHeight="1.5">
        Este vídeo é HDR. A prévia mostra as cores do jeito do seu aparelho, e o vídeo final pode
        sair mais claro ou com cores diferentes.
      </Text>
      <Button
        size="xs"
        variant="subtle"
        colorPalette="orange"
        alignSelf="start"
        onClick={onPrepararPrevia}
      >
        <Palette size={13} />
        Preparar prévia com as cores finais
      </Button>
    </LinhaAviso>
  )
})
