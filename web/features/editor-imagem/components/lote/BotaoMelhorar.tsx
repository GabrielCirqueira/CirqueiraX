import { addToast } from '@/shared/components/ui/toaster'
import { Button, Text, VStack } from '@chakra-ui/react'
import { Sparkles } from 'lucide-react'
import { memo, useState } from 'react'
import type { AjustesImagem, FotoLote } from '../../types'
import { analisarMelhoria } from '../../utils/melhoriaAutomatica'

interface BotaoMelhorarProps {
  fotos: FotoLote[]
  onAplicar: (porFoto: Record<string, Partial<AjustesImagem>>) => void
}

export const BotaoMelhorar = memo(function BotaoMelhorar({ fotos, onAplicar }: BotaoMelhorarProps) {
  const [analisando, setAnalisando] = useState(false)
  const prontas = fotos.filter((foto) => foto.situacao === 'pronta' && foto.miniaturaBase)

  async function melhorar() {
    setAnalisando(true)
    const porFoto: Record<string, Partial<AjustesImagem>> = {}
    for (const foto of prontas) {
      try {
        porFoto[foto.id] = await analisarMelhoria(foto.miniaturaBase as Blob)
      } catch {
        // foto que o navegador não abre fica como está
      }
    }
    onAplicar(porFoto)
    setAnalisando(false)
    const total = Object.keys(porFoto).length
    addToast({
      title: total === 1 ? '1 foto melhorada' : `${total} fotos melhoradas`,
      description: 'Os controles abaixo continuam valendo para afinar. Ctrl+Z desfaz.',
      type: 'success',
    })
  }

  return (
    <VStack align="stretch" gap={1} mb={3}>
      <Button
        size="sm"
        colorPalette="brand"
        borderRadius="lg"
        loading={analisando}
        disabled={prontas.length === 0}
        onClick={melhorar}
      >
        <Sparkles size={15} />
        Melhorar {prontas.length > 1 ? `${prontas.length} fotos` : 'foto'}
      </Button>
      <Text fontSize="11px" color="fg.subtle">
        Corrige luz, cor, ruído e nitidez, calculados para cada foto.
      </Text>
    </VStack>
  )
})
