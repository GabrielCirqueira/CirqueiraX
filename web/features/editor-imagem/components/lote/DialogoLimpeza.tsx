import { addToast } from '@/shared/components/ui/toaster'
import { useMountEffect } from '@/shared/hooks'
import { Box, Button, Dialog, HStack, Portal, Slider, Spinner, Text } from '@chakra-ui/react'
import { Crosshair, Undo2 } from 'lucide-react'
import { memo, useRef, useState } from 'react'
import type { FotoLote } from '../../types'
import { gravarDataExifJpeg } from '../../utils/exifData'
import { type Ponto, type RecorteSalvo, removerMancha } from '../../utils/limpezaManchas'

const QUALIDADE_LIMPEZA = 0.95
const DESFAZER_MAXIMO = 30

interface DialogoLimpezaProps {
  foto: FotoLote
  onFechar: () => void
  onSalvar: (arquivo: File) => void
}

export const DialogoLimpeza = memo(function DialogoLimpeza({
  foto,
  onFechar,
  onSalvar,
}: DialogoLimpezaProps) {
  const telaRef = useRef<HTMLCanvasElement | null>(null)
  const guiaRef = useRef<HTMLCanvasElement | null>(null)
  const tracoRef = useRef<Ponto[]>([])
  const historicoRef = useRef<RecorteSalvo[]>([])
  const bitmapRef = useRef<ImageBitmap | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [passos, setPassos] = useState(0)
  const [tamanho, setTamanho] = useState(12)
  const [escolhendo, setEscolhendo] = useState(false)
  const [origem, setOrigem] = useState<Ponto | null>(null)
  const deslocamentoRef = useRef<Ponto | null>(null)

  function desenharOriginal() {
    const tela = telaRef.current
    const guia = guiaRef.current
    const bitmap = bitmapRef.current
    if (!tela || !guia || !bitmap) return
    tela.width = guia.width = bitmap.width
    tela.height = guia.height = bitmap.height
    tela.getContext('2d', { willReadFrequently: true })?.drawImage(bitmap, 0, 0)
    setCarregando(false)
  }

  useMountEffect(() => {
    let ativo = true
    createImageBitmap(foto.arquivo, { imageOrientation: 'from-image' })
      .then((bitmap) => {
        if (!ativo) return bitmap.close()
        bitmapRef.current = bitmap
        desenharOriginal()
      })
      .catch(() => addToast({ title: 'Não foi possível abrir a foto', type: 'error' }))
    return () => {
      ativo = false
      bitmapRef.current?.close()
    }
  })

  function registrarTela(tela: HTMLCanvasElement | null) {
    telaRef.current = tela
    if (tela && bitmapRef.current && tela.width !== bitmapRef.current.width) desenharOriginal()
  }

  const raio = () => {
    const tela = telaRef.current
    return tela ? (Math.max(tela.width, tela.height) * tamanho) / 1000 : 0
  }

  function ponto(evento: React.PointerEvent<HTMLCanvasElement>): Ponto {
    const caixa = evento.currentTarget.getBoundingClientRect()
    return {
      x: ((evento.clientX - caixa.left) / caixa.width) * evento.currentTarget.width,
      y: ((evento.clientY - caixa.top) / caixa.height) * evento.currentTarget.height,
    }
  }

  function pintar(atual: Ponto) {
    const contexto = guiaRef.current?.getContext('2d')
    const anterior = tracoRef.current.at(-1) ?? atual
    tracoRef.current.push(atual)
    if (!contexto) return
    contexto.strokeStyle = 'rgb(0, 186, 156)'
    contexto.lineCap = 'round'
    contexto.lineWidth = raio() * 2
    contexto.beginPath()
    contexto.moveTo(anterior.x, anterior.y)
    contexto.lineTo(atual.x + 0.01, atual.y)
    contexto.stroke()
  }

  function limparGuia() {
    const guia = guiaRef.current
    guia?.getContext('2d')?.clearRect(0, 0, guia.width, guia.height)
  }

  function mostrarPincel(centro: Ponto) {
    const contexto = guiaRef.current?.getContext('2d')
    if (!contexto) return
    limparGuia()
    contexto.fillStyle = 'rgb(0, 186, 156)'
    contexto.beginPath()
    contexto.arc(centro.x, centro.y, raio(), 0, Math.PI * 2)
    contexto.fill()
  }

  function soltar() {
    const traco = tracoRef.current
    tracoRef.current = []
    limparGuia()
    const contexto = telaRef.current?.getContext('2d', { willReadFrequently: true })
    if (!contexto || traco.length === 0) return
    const inicio = traco[0] as Ponto
    if (origem && !deslocamentoRef.current) {
      deslocamentoRef.current = { x: origem.x - inicio.x, y: origem.y - inicio.y }
    }
    const recorte = removerMancha(contexto, traco, raio(), deslocamentoRef.current)
    if (!recorte) {
      addToast({
        title: 'Não achei de onde copiar',
        description: 'Use "Copiar daqui" e toque num pedaço limpo.',
        type: 'info',
      })
      return
    }
    historicoRef.current = [...historicoRef.current, recorte].slice(-DESFAZER_MAXIMO)
    setPassos(historicoRef.current.length)
  }

  function apertar(evento: React.PointerEvent<HTMLCanvasElement>) {
    const atual = ponto(evento)
    if (escolhendo || evento.altKey) {
      deslocamentoRef.current = null
      setOrigem(atual)
      setEscolhendo(false)
      return
    }
    evento.currentTarget.setPointerCapture(evento.pointerId)
    limparGuia()
    pintar(atual)
  }

  function voltarAoAutomatico() {
    deslocamentoRef.current = null
    setOrigem(null)
    setEscolhendo(false)
  }

  function desfazer() {
    const recorte = historicoRef.current.pop()
    if (!recorte) return
    telaRef.current?.getContext('2d')?.putImageData(recorte.dados, recorte.x, recorte.y)
    setPassos(historicoRef.current.length)
  }

  async function salvar() {
    const tela = telaRef.current
    if (!tela) return
    setSalvando(true)
    const tipo = foto.tipoMime === 'image/png' ? 'image/png' : 'image/jpeg'
    const gerado = await new Promise<Blob | null>((ok) => tela.toBlob(ok, tipo, QUALIDADE_LIMPEZA))
    if (!gerado) {
      setSalvando(false)
      addToast({ title: 'Não foi possível salvar a limpeza', type: 'error' })
      return
    }
    const final =
      tipo === 'image/jpeg' ? await gravarDataExifJpeg(gerado, foto.dataCaptura) : gerado
    onSalvar(new File([final], foto.nome, { type: tipo, lastModified: Date.now() }))
    onFechar()
  }

  return (
    <Dialog.Root open size="full" onOpenChange={(e) => !e.open && onFechar()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="bg.panel" h="100dvh">
            <HStack gap={3} p={3} flexWrap="wrap" borderBottomWidth="1px">
              <Dialog.Title fontSize="sm" flex="1" minW="200px" truncate>
                {origem ? 'Pinte a sujeira' : 'Cubra a sujeira e solte'}
              </Dialog.Title>
              <HStack gap={2}>
                <Text fontSize="xs" color="fg.muted">
                  Pincel
                </Text>
                <Slider.Root
                  w="140px"
                  min={4}
                  max={60}
                  value={[tamanho]}
                  onValueChange={(e) => setTamanho(e.value[0] ?? tamanho)}
                  aria-label={['Tamanho do pincel']}
                >
                  <Slider.Control>
                    <Slider.Track>
                      <Slider.Range />
                    </Slider.Track>
                    <Slider.Thumbs />
                  </Slider.Control>
                </Slider.Root>
              </HStack>
              <Button
                size="sm"
                variant={escolhendo ? 'solid' : 'outline'}
                onClick={() => setEscolhendo((atual) => !atual)}
              >
                <Crosshair size={15} />
                {escolhendo ? 'Toque num pedaço limpo' : 'Copiar daqui'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                visibility={origem ? 'visible' : 'hidden'}
                onClick={voltarAoAutomatico}
              >
                Voltar ao automático
              </Button>
              <Button size="sm" variant="ghost" disabled={passos === 0} onClick={desfazer}>
                <Undo2 size={15} />
                Desfazer
              </Button>
              <Button size="sm" variant="ghost" onClick={onFechar}>
                Cancelar
              </Button>
              <Button
                size="sm"
                colorPalette="brand"
                disabled={passos === 0}
                loading={salvando}
                onClick={salvar}
              >
                Salvar
              </Button>
            </HStack>
            <Box
              flex="1"
              minH={0}
              display="flex"
              alignItems="center"
              justifyContent="center"
              overflow="auto"
              p={3}
              bg="bg.canvas"
            >
              {carregando && <Spinner />}
              <Box position="relative" display={carregando ? 'none' : 'inline-block'} maxH="full">
                <canvas
                  ref={registrarTela}
                  style={{ display: 'block', maxWidth: '100%', maxHeight: 'calc(100dvh - 110px)' }}
                />
                <canvas
                  ref={guiaRef}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0.5,
                    cursor: 'crosshair',
                    touchAction: 'none',
                  }}
                  onPointerDown={apertar}
                  onPointerMove={(e) =>
                    tracoRef.current.length > 0 ? pintar(ponto(e)) : mostrarPincel(ponto(e))
                  }
                  onPointerLeave={() => tracoRef.current.length === 0 && limparGuia()}
                  onPointerUp={soltar}
                  onPointerCancel={soltar}
                />
              </Box>
            </Box>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
