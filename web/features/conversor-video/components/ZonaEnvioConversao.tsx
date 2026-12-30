import { Box, Button, Text, VStack } from '@chakra-ui/react'
import { FileVideo, Upload } from 'lucide-react'
import { type ChangeEvent, type DragEvent, memo, useRef, useState } from 'react'
import { ACEITE_SELETOR, LIMITE_ARQUIVO_ROTULO } from '../utils/opcoes'

interface ZonaEnvioConversaoProps {
  compacta: boolean
  onArquivos: (arquivos: File[]) => void
}

export const ZonaEnvioConversao = memo(function ZonaEnvioConversao({
  compacta,
  onArquivos,
}: ZonaEnvioConversaoProps) {
  const seletorRef = useRef<HTMLInputElement>(null)
  const [arrastando, setArrastando] = useState(false)

  function aoSoltar(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault()
    setArrastando(false)
    onArquivos(Array.from(evento.dataTransfer.files))
  }

  function aoArrastarSobre(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault()
    if (!arrastando) setArrastando(true)
  }

  function aoEscolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(evento.target.files ?? [])
    evento.target.value = ''
    onArquivos(arquivos)
  }

  return (
    <Box
      role="button"
      tabIndex={0}
      aria-label="Escolher vídeos para converter"
      p={compacta ? 4 : 10}
      borderRadius="xl"
      borderWidth="2px"
      borderStyle="dashed"
      borderColor={arrastando ? 'cirqueira.brand.400' : 'border'}
      bg={arrastando ? 'cirqueira.brand.500/8' : 'bg.subtle'}
      cursor="pointer"
      transition="all 0.15s"
      _hover={{ borderColor: 'cirqueira.brand.400' }}
      onClick={() => seletorRef.current?.click()}
      onKeyDown={(evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') seletorRef.current?.click()
      }}
      onDragOver={aoArrastarSobre}
      onDragLeave={() => setArrastando(false)}
      onDrop={aoSoltar}
    >
      <input
        ref={seletorRef}
        type="file"
        multiple
        accept={ACEITE_SELETOR}
        onChange={aoEscolher}
        style={{ display: 'none' }}
      />
      <VStack gap={compacta ? 1 : 3}>
        {!compacta && <FileVideo size={40} />}
        <Text fontWeight="semibold" fontSize={compacta ? 'sm' : 'md'} textAlign="center">
          {compacta ? 'Adicionar mais vídeos' : 'Arraste vídeos aqui ou clique para escolher'}
        </Text>
        <Text fontSize="xs" color="fg.muted" textAlign="center">
          Até {LIMITE_ARQUIVO_ROTULO} por vídeo. MP4, MOV, MKV, WebM, AVI e outros.
        </Text>
        {!compacta && (
          <Button size="sm" borderRadius="lg" colorPalette="brand" tabIndex={-1}>
            <Upload size={14} />
            Escolher vídeos
          </Button>
        )}
      </VStack>
    </Box>
  )
})
