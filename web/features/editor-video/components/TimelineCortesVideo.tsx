import { Badge, Box, Button, HStack, IconButton, Text, VStack } from '@chakra-ui/react'
import { Plus, RotateCcw, Scissors, Trash2 } from 'lucide-react'
import { type PointerEvent, memo, useRef, useState } from 'react'
import type { ModoExportacaoVideo, TrechoVideo } from '../types'
import { formatarTempoCurto, formatarTempoPreciso } from '../utils/tempoVideo'

export interface TimelineCortesVideoProps {
  duracaoSegundos: number
  tempoAtual: number
  trechos: TrechoVideo[]
  trechoSelecionadoId: string | null
  modo: ModoExportacaoVideo
  onSelecionarTrecho: (id: string) => void
  onIrParaTempo: (segundos: number) => void
  onAlterarLimite: (
    trechoId: string,
    campo: 'inicioSegundos' | 'fimSegundos',
    valorSegundos: number
  ) => void
  onDividirNoCursor: () => void
  onAdicionarTrecho: () => void
  onRemoverTrecho: (id: string) => void
  onRestaurarTrechos: () => void
}

type ArrasteAtivo =
  | { tipo: 'cursor' }
  | { tipo: 'inicio'; trechoId: string }
  | { tipo: 'fim'; trechoId: string }

const CORES_TRECHOS = [
  'cirqueira.brand.500',
  'cirqueira.orange.400',
  'cirqueira.cyan.400',
  'cirqueira.purple.400',
  'cirqueira.emerald.400',
  'cirqueira.rose.400',
]

export const TimelineCortesVideo = memo(function TimelineCortesVideo({
  duracaoSegundos,
  tempoAtual,
  trechos,
  trechoSelecionadoId,
  modo,
  onSelecionarTrecho,
  onIrParaTempo,
  onAlterarLimite,
  onDividirNoCursor,
  onAdicionarTrecho,
  onRemoverTrecho,
  onRestaurarTrechos,
}: TimelineCortesVideoProps) {
  const trilhaRef = useRef<HTMLDivElement | null>(null)
  const [arraste, setArraste] = useState<ArrasteAtivo | null>(null)

  const duracaoSegura = duracaoSegundos > 0 ? duracaoSegundos : 1
  const porcentagemCursor = Math.min(100, Math.max(0, (tempoAtual / duracaoSegura) * 100))

  const marcacoesRegua = [0, 0.25, 0.5, 0.75, 1].map((fator) => ({
    porcentagem: fator * 100,
    rotulo: formatarTempoCurto(duracaoSegundos * fator),
  }))

  function calcularTempoDoPonteiro(clientX: number): number {
    const retangulo = trilhaRef.current?.getBoundingClientRect()
    if (!retangulo || retangulo.width <= 0) return 0
    const proporcao = Math.min(1, Math.max(0, (clientX - retangulo.left) / retangulo.width))
    return proporcao * duracaoSegundos
  }

  function iniciarArrasteTrilha(evento: PointerEvent<HTMLDivElement>) {
    evento.currentTarget.setPointerCapture(evento.pointerId)
    setArraste({ tipo: 'cursor' })
    onIrParaTempo(calcularTempoDoPonteiro(evento.clientX))
  }

  function iniciarArrasteAlca(
    evento: PointerEvent<HTMLDivElement>,
    trechoId: string,
    tipo: 'inicio' | 'fim'
  ) {
    evento.stopPropagation()
    evento.currentTarget.setPointerCapture(evento.pointerId)
    onSelecionarTrecho(trechoId)
    setArraste({ tipo, trechoId })
  }

  function moverPonteiro(evento: PointerEvent<HTMLDivElement>) {
    if (!arraste) return
    const tempo = calcularTempoDoPonteiro(evento.clientX)
    if (arraste.tipo === 'cursor') {
      onIrParaTempo(tempo)
      return
    }
    const campo = arraste.tipo === 'inicio' ? 'inicioSegundos' : 'fimSegundos'
    onAlterarLimite(arraste.trechoId, campo, tempo)
    onIrParaTempo(tempo)
  }

  function finalizarArraste(evento: PointerEvent<HTMLDivElement>) {
    if (!arraste) return
    if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }
    setArraste(null)
  }

  return (
    <VStack
      gap={2.5}
      align="stretch"
      px={4}
      py={3}
      bg="bg.panel"
      borderTopWidth="1px"
      borderColor="border.subtle"
      userSelect="none"
    >
      <HStack justify="space-between" gap={2} flexWrap="wrap">
        <HStack gap={2}>
          <Text
            fontSize="xs"
            fontWeight="semibold"
            color="fg"
            textTransform="uppercase"
            letterSpacing="wider"
          >
            Linha do tempo
          </Text>
          <Badge
            size="xs"
            variant="subtle"
            colorPalette={modo === 'unir' ? 'brand' : 'orange'}
            borderRadius="md"
          >
            {modo === 'unir' ? 'Unindo trechos em 1 vídeo' : 'Picotando em clipes separados'}
          </Badge>
        </HStack>

        <HStack gap={1.5}>
          <Button
            size="xs"
            variant="subtle"
            colorPalette="orange"
            borderRadius="lg"
            onClick={onDividirNoCursor}
          >
            <Scissors size={13} />
            Cortar no cursor
          </Button>
          <Button size="xs" variant="outline" borderRadius="lg" onClick={onAdicionarTrecho}>
            <Plus size={13} />
            Novo trecho
          </Button>
          {trechoSelecionadoId && trechos.length > 1 && (
            <IconButton
              aria-label="Remover trecho selecionado"
              size="xs"
              variant="ghost"
              colorPalette="red"
              borderRadius="lg"
              title="Remover trecho selecionado"
              onClick={() => onRemoverTrecho(trechoSelecionadoId)}
            >
              <Trash2 size={14} />
            </IconButton>
          )}
          <IconButton
            aria-label="Restaurar vídeo inteiro"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            title="Restaurar vídeo inteiro sem cortes"
            onClick={onRestaurarTrechos}
          >
            <RotateCcw size={14} />
          </IconButton>
        </HStack>
      </HStack>

      <Box position="relative" pb={1}>
        <HStack justify="space-between" mb={1.5} px={0.5}>
          {marcacoesRegua.map((marca) => (
            <Text key={marca.porcentagem} fontSize="10px" fontFamily="mono" color="fg.subtle">
              {marca.rotulo}
            </Text>
          ))}
        </HStack>

        <Box
          ref={trilhaRef}
          position="relative"
          h="56px"
          borderRadius="xl"
          bg="bg.muted"
          borderWidth="1px"
          borderColor="border.subtle"
          cursor="pointer"
          overflow="hidden"
          onPointerDown={iniciarArrasteTrilha}
          onPointerMove={moverPonteiro}
          onPointerUp={finalizarArraste}
          onPointerCancel={finalizarArraste}
        >
          {trechos.map((trecho, indice) => {
            const esquerda = (trecho.inicioSegundos / duracaoSegura) * 100
            const largura = Math.max(
              1.2,
              ((trecho.fimSegundos - trecho.inicioSegundos) / duracaoSegura) * 100
            )
            const selecionado = trecho.id === trechoSelecionadoId
            const corBase = CORES_TRECHOS[indice % CORES_TRECHOS.length]

            return (
              <Box
                key={trecho.id}
                position="absolute"
                top="6px"
                bottom="6px"
                left={`${esquerda}%`}
                w={`${largura}%`}
                borderRadius="lg"
                bg={`${corBase}/28`}
                borderWidth="2px"
                borderColor={selecionado ? corBase : `${corBase}/65`}
                transition={arraste ? 'none' : 'border-color 0.12s ease, background 0.12s ease'}
                onClick={(evento) => {
                  evento.stopPropagation()
                  onSelecionarTrecho(trecho.id)
                }}
              >
                <Box
                  position="absolute"
                  left="-1px"
                  top="-1px"
                  bottom="-1px"
                  w="10px"
                  bg={corBase}
                  borderLeftRadius="md"
                  cursor="ew-resize"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  title="Arraste para ajustar início"
                  onPointerDown={(evento) => iniciarArrasteAlca(evento, trecho.id, 'inicio')}
                  onPointerMove={moverPonteiro}
                  onPointerUp={finalizarArraste}
                  onPointerCancel={finalizarArraste}
                >
                  <Box w="2px" h="14px" borderRadius="full" bg="cirqueira.grey.0/90" />
                </Box>

                <HStack
                  h="full"
                  px={3.5}
                  justify="space-between"
                  align="center"
                  overflow="hidden"
                  pointerEvents="none"
                >
                  <Text fontSize="11px" fontWeight="bold" color="fg" truncate>
                    #{indice + 1}
                  </Text>
                  <Text fontSize="10px" fontFamily="mono" color="fg.muted" truncate>
                    {formatarTempoPreciso(trecho.fimSegundos - trecho.inicioSegundos)}
                  </Text>
                </HStack>

                <Box
                  position="absolute"
                  right="-1px"
                  top="-1px"
                  bottom="-1px"
                  w="10px"
                  bg={corBase}
                  borderRightRadius="md"
                  cursor="ew-resize"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  title="Arraste para ajustar fim"
                  onPointerDown={(evento) => iniciarArrasteAlca(evento, trecho.id, 'fim')}
                  onPointerMove={moverPonteiro}
                  onPointerUp={finalizarArraste}
                  onPointerCancel={finalizarArraste}
                >
                  <Box w="2px" h="14px" borderRadius="full" bg="cirqueira.grey.0/90" />
                </Box>
              </Box>
            )
          })}

          <Box
            position="absolute"
            top={0}
            bottom={0}
            left={`${porcentagemCursor}%`}
            w="2px"
            bg="cirqueira.red.400"
            pointerEvents="none"
            zIndex={5}
            transform="translateX(-1px)"
          >
            <Box
              position="absolute"
              top="-1px"
              left="50%"
              transform="translateX(-50%)"
              w="10px"
              h="10px"
              borderRadius="full"
              bg="cirqueira.red.400"
              borderWidth="2px"
              borderColor="cirqueira.grey.0"
            />
          </Box>
        </Box>
      </Box>
    </VStack>
  )
})
