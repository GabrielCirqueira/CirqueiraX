import { useMountEffect } from '@/shared/hooks'
import {
  Badge,
  Box,
  Button,
  HStack,
  IconButton,
  Image,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Check,
  CornerDownLeft,
  CornerDownRight,
  Layers,
  Plus,
  RotateCcw,
  Scissors,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { type PointerEvent, memo, useRef, useState } from 'react'
import type { ModoExportacaoVideo, RelogioVideoControlador, TrechoVideo } from '../types'
import { formatarTempoCurto, formatarTempoPreciso } from '../utils/tempoVideo'

export interface TimelineCortesVideoProps {
  relogio: RelogioVideoControlador
  duracaoSegundos: number
  trechos: TrechoVideo[]
  trechoSelecionadoId: string | null
  trechosMarcadosIds: string[]
  modo: ModoExportacaoVideo
  pularCortes: boolean
  quadrosFilmstrip: string[]
  onAlterarModo: (modo: ModoExportacaoVideo) => void
  onAlterarPularCortes: (ativo: boolean) => void
  onSelecionarTrecho: (id: string) => void
  onAlternarMarcacaoTrecho: (id: string) => void
  onLimparMarcacoes: () => void
  onIrParaTempo: (segundos: number) => void
  onIniciarAlteracaoLimite: () => void
  onAlterarLimite: (
    trechoId: string,
    campo: 'inicioSegundos' | 'fimSegundos',
    valorSegundos: number
  ) => void
  onMarcarInicio: () => void
  onDividirNoCursor: () => void
  onMarcarFim: () => void
  onAdicionarTrecho: () => void
  onRemoverTrecho: (id: string) => void
  onRemoverSelecionados: () => void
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

const NIVEIS_ZOOM = [1, 1.5, 2, 3, 4, 6, 8]
const FUNDO_AREA_CORTADA =
  'repeating-linear-gradient(-45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 6px, rgba(0,0,0,0.45) 6px, rgba(0,0,0,0.45) 12px)'

export const TimelineCortesVideo = memo(function TimelineCortesVideo({
  relogio,
  duracaoSegundos,
  trechos,
  trechoSelecionadoId,
  trechosMarcadosIds,
  modo,
  pularCortes,
  quadrosFilmstrip,
  onAlterarModo,
  onAlterarPularCortes,
  onSelecionarTrecho,
  onAlternarMarcacaoTrecho,
  onLimparMarcacoes,
  onIrParaTempo,
  onIniciarAlteracaoLimite,
  onAlterarLimite,
  onMarcarInicio,
  onDividirNoCursor,
  onMarcarFim,
  onAdicionarTrecho,
  onRemoverTrecho,
  onRemoverSelecionados,
  onRestaurarTrechos,
}: TimelineCortesVideoProps) {
  const trilhaRef = useRef<HTMLDivElement | null>(null)
  const agulhaRef = useRef<HTMLDivElement | null>(null)
  const duracaoRef = useRef(duracaoSegundos)
  duracaoRef.current = duracaoSegundos

  const [arraste, setArraste] = useState<ArrasteAtivo | null>(null)
  const [tempoArrastado, setTempoArrastado] = useState<number | null>(null)
  const [indiceZoom, setIndiceZoom] = useState(0)

  const fatorZoom = NIVEIS_ZOOM[indiceZoom] ?? 1
  const duracaoSegura = duracaoSegundos > 0 ? duracaoSegundos : 1

  useMountEffect(() => {
    const moverAgulha = (tempo: number) => {
      if (!agulhaRef.current) return
      const duracao = duracaoRef.current > 0 ? duracaoRef.current : 1
      const porcentagem = Math.min(100, Math.max(0, (tempo / duracao) * 100))
      agulhaRef.current.style.left = `${porcentagem}%`
    }
    moverAgulha(relogio.obterTempo())
    return relogio.assinar(moverAgulha)
  })

  const quantidadeMarcacoes = Math.max(5, Math.min(21, Math.round(5 * fatorZoom)))
  const marcacoesRegua = Array.from({ length: quantidadeMarcacoes }, (_, idx) => {
    const fator = idx / (quantidadeMarcacoes - 1)
    return {
      chave: idx,
      rotulo: formatarTempoCurto(duracaoSegundos * fator),
    }
  })

  const indiceSelecionado = trechos.findIndex((item) => item.id === trechoSelecionadoId)
  const quantidadeMarcados = trechosMarcadosIds.length
  const rotuloBotaoApagar =
    quantidadeMarcados > 0
      ? `Apagar ${quantidadeMarcados} ${quantidadeMarcados === 1 ? 'parte' : 'partes'}`
      : indiceSelecionado >= 0
        ? `Apagar #${indiceSelecionado + 1}`
        : 'Apagar'

  function calcularTempoDoPonteiro(clientX: number): number {
    const retangulo = trilhaRef.current?.getBoundingClientRect()
    if (!retangulo || retangulo.width <= 0) return 0
    const proporcao = Math.min(1, Math.max(0, (clientX - retangulo.left) / retangulo.width))
    return proporcao * duracaoSegundos
  }

  function iniciarArrasteTrilha(evento: PointerEvent<HTMLDivElement>) {
    evento.currentTarget.setPointerCapture(evento.pointerId)
    const tempo = calcularTempoDoPonteiro(evento.clientX)
    setArraste({ tipo: 'cursor' })
    setTempoArrastado(tempo)
    onIrParaTempo(tempo)
  }

  function clicarNoBlocoTrecho(evento: PointerEvent<HTMLDivElement>, trechoId: string) {
    evento.stopPropagation()
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
      onAlternarMarcacaoTrecho(trechoId)
      return
    }
    onSelecionarTrecho(trechoId)
    const tempo = calcularTempoDoPonteiro(evento.clientX)
    onIrParaTempo(tempo)
  }

  function iniciarArrasteAlca(
    evento: PointerEvent<HTMLDivElement>,
    trechoId: string,
    tipo: 'inicio' | 'fim'
  ) {
    evento.stopPropagation()
    evento.currentTarget.setPointerCapture(evento.pointerId)
    onIniciarAlteracaoLimite()
    onSelecionarTrecho(trechoId)
    const tempo = calcularTempoDoPonteiro(evento.clientX)
    setArraste({ tipo, trechoId })
    setTempoArrastado(tempo)
  }

  function moverPonteiro(evento: PointerEvent<HTMLDivElement>) {
    if (!arraste) return
    const tempo = calcularTempoDoPonteiro(evento.clientX)
    setTempoArrastado(tempo)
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
    setTempoArrastado(null)
  }

  const porcentagemInicial = Math.min(
    100,
    Math.max(0, (relogio.obterTempo() / duracaoSegura) * 100)
  )

  return (
    <VStack
      gap={2.5}
      align="stretch"
      px={{ base: 3, md: 4 }}
      py={3}
      bg="bg.panel"
      borderTopWidth="1px"
      borderColor="border.subtle"
      userSelect="none"
    >
      <HStack justify="space-between" gap={2} flexWrap="wrap">
        <HStack gap={1.5} flexWrap="wrap">
          <Button
            size="xs"
            variant="subtle"
            colorPalette="orange"
            borderRadius="lg"
            title="Dividir trecho no cursor (Tecla S)"
            onClick={onDividirNoCursor}
          >
            <Scissors size={13} />
            Dividir
          </Button>
          <Button
            size="xs"
            variant="outline"
            borderRadius="lg"
            title="Marcar início do trecho atual no cursor (Tecla I)"
            onClick={onMarcarInicio}
          >
            <CornerDownRight size={13} />
            Início
          </Button>
          <Button
            size="xs"
            variant="outline"
            borderRadius="lg"
            title="Marcar fim do trecho atual no cursor (Tecla O)"
            onClick={onMarcarFim}
          >
            <CornerDownLeft size={13} />
            Fim
          </Button>
          <Button
            size="xs"
            variant="outline"
            borderRadius="lg"
            title="Adicionar novo trecho"
            onClick={onAdicionarTrecho}
          >
            <Plus size={13} />
            Trecho
          </Button>

          {trechos.length > 1 && (trechoSelecionadoId || quantidadeMarcados > 0) && (
            <Button
              size="xs"
              variant={quantidadeMarcados > 0 ? 'solid' : 'subtle'}
              colorPalette="red"
              borderRadius="lg"
              title="Apagar parte(s) selecionada(s) (Delete)"
              onClick={onRemoverSelecionados}
            >
              <Trash2 size={13} />
              {rotuloBotaoApagar}
            </Button>
          )}

          {quantidadeMarcados > 0 && (
            <Button size="xs" variant="ghost" borderRadius="lg" onClick={onLimparMarcacoes}>
              Limpar seleção
            </Button>
          )}

          <IconButton
            aria-label="Restaurar vídeo inteiro"
            size="xs"
            variant="ghost"
            borderRadius="lg"
            color="fg.muted"
            title="Restaurar vídeo inteiro sem cortes"
            onClick={onRestaurarTrechos}
          >
            <RotateCcw size={14} />
          </IconButton>
        </HStack>

        <HStack
          p={0.5}
          borderRadius="lg"
          bg="bg.muted"
          borderWidth="1px"
          borderColor="border.subtle"
          gap={0.5}
        >
          <Button
            size="xs"
            variant={modo === 'unir' ? 'solid' : 'ghost'}
            colorPalette={modo === 'unir' ? 'brand' : undefined}
            borderRadius="md"
            h="24px"
            px={2.5}
            onClick={() => onAlterarModo('unir')}
          >
            <Layers size={12} />
            Unir em 1 vídeo
          </Button>
          <Button
            size="xs"
            variant={modo === 'separar' ? 'solid' : 'ghost'}
            colorPalette={modo === 'separar' ? 'orange' : undefined}
            borderRadius="md"
            h="24px"
            px={2.5}
            onClick={() => onAlterarModo('separar')}
          >
            <Scissors size={12} />
            Picotar ({trechos.length})
          </Button>
        </HStack>

        <HStack gap={2.5}>
          <Switch.Root
            size="sm"
            checked={pularCortes}
            colorPalette="brand"
            onCheckedChange={(detalhe) => onAlterarPularCortes(detalhe.checked)}
          >
            <Switch.HiddenInput />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label fontSize="xs" color="fg.muted">
              Pular cortes
            </Switch.Label>
          </Switch.Root>

          <HStack gap={0.5}>
            <IconButton
              aria-label="Diminuir zoom da timeline"
              size="xs"
              variant="ghost"
              borderRadius="lg"
              color="fg.muted"
              disabled={indiceZoom <= 0}
              onClick={() => setIndiceZoom((z) => Math.max(0, z - 1))}
            >
              <ZoomOut size={14} />
            </IconButton>
            <Text
              fontSize="11px"
              fontFamily="mono"
              color="fg.subtle"
              minW="26px"
              textAlign="center"
            >
              {fatorZoom}×
            </Text>
            <IconButton
              aria-label="Aumentar zoom da timeline"
              size="xs"
              variant="ghost"
              borderRadius="lg"
              color="fg.muted"
              disabled={indiceZoom >= NIVEIS_ZOOM.length - 1}
              onClick={() => setIndiceZoom((z) => Math.min(NIVEIS_ZOOM.length - 1, z + 1))}
            >
              <ZoomIn size={14} />
            </IconButton>
          </HStack>
        </HStack>
      </HStack>

      <Box overflowX="auto" pb={1}>
        <Box minW={`${fatorZoom * 100}%`} position="relative">
          <HStack justify="space-between" mb={1.5} px={0.5}>
            {marcacoesRegua.map((marca) => (
              <Text key={marca.chave} fontSize="10px" fontFamily="mono" color="fg.subtle">
                {marca.rotulo}
              </Text>
            ))}
          </HStack>

          <Box
            ref={trilhaRef}
            position="relative"
            h="82px"
            borderRadius="xl"
            bg="cirqueira.grey.950"
            borderWidth="1px"
            borderColor="border.subtle"
            cursor="pointer"
            overflow="hidden"
            onPointerDown={iniciarArrasteTrilha}
            onPointerMove={moverPonteiro}
            onPointerUp={finalizarArraste}
            onPointerCancel={finalizarArraste}
          >
            {quadrosFilmstrip.length > 0 && (
              <HStack position="absolute" inset={0} gap={0} pointerEvents="none" opacity={0.28}>
                {quadrosFilmstrip.map((quadro, indice) => (
                  <Image
                    key={`${indice}_${quadro.length}`}
                    src={quadro}
                    alt=""
                    flex={1}
                    h="full"
                    minW={0}
                    objectFit="cover"
                  />
                ))}
              </HStack>
            )}

            <Box
              position="absolute"
              inset={0}
              pointerEvents="none"
              style={{ background: FUNDO_AREA_CORTADA }}
            />

            {trechos.map((trecho, indice) => {
              const esquerda = (trecho.inicioSegundos / duracaoSegura) * 100
              const largura = Math.max(
                2,
                ((trecho.fimSegundos - trecho.inicioSegundos) / duracaoSegura) * 100
              )
              const selecionado = trecho.id === trechoSelecionadoId
              const marcado = trechosMarcadosIds.includes(trecho.id)
              const corBase = marcado
                ? 'cirqueira.red.500'
                : CORES_TRECHOS[indice % CORES_TRECHOS.length]

              return (
                <Box
                  key={trecho.id}
                  position="absolute"
                  top="5px"
                  bottom="5px"
                  left={`${esquerda}%`}
                  w={`${largura}%`}
                  borderRadius="lg"
                  bg={marcado ? 'cirqueira.red.500/32' : `${corBase}/26`}
                  borderWidth="2px"
                  borderColor={selecionado || marcado ? corBase : `${corBase}/70`}
                  shadow={selecionado || marcado ? 'md' : 'none'}
                  zIndex={selecionado || marcado ? 3 : 2}
                  onPointerDown={(evento) => clicarNoBlocoTrecho(evento, trecho.id)}
                >
                  <Box
                    position="absolute"
                    left="-2px"
                    top="-2px"
                    bottom="-2px"
                    w="11px"
                    bg={corBase}
                    borderLeftRadius="lg"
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
                    <Box w="2px" h="18px" borderRadius="full" bg="cirqueira.grey.0/90" />
                  </Box>

                  <VStack
                    h="full"
                    px={3.5}
                    py={1.5}
                    justify="space-between"
                    align="stretch"
                    gap={0}
                    overflow="hidden"
                  >
                    <HStack justify="space-between" align="center" gap={1}>
                      {trechos.length > 1 ? (
                        <Box
                          as="button"
                          w="18px"
                          h="18px"
                          borderRadius="md"
                          borderWidth="1.5px"
                          borderColor={marcado ? 'cirqueira.red.400' : 'cirqueira.grey.300'}
                          bg={marcado ? 'cirqueira.red.500' : 'cirqueira.grey.950/75'}
                          color="cirqueira.grey.0"
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          cursor="pointer"
                          flexShrink={0}
                          title={
                            marcado
                              ? 'Desmarcar esta parte'
                              : 'Marcar esta parte para apagar (ou Ctrl+clique)'
                          }
                          onPointerDown={(evento) => {
                            evento.stopPropagation()
                            onAlternarMarcacaoTrecho(trecho.id)
                          }}
                        >
                          {marcado && <Check size={11} strokeWidth={3} />}
                        </Box>
                      ) : (
                        <Box />
                      )}

                      {trechos.length > 1 && (
                        <Box
                          as="button"
                          w="18px"
                          h="18px"
                          borderRadius="md"
                          bg="cirqueira.grey.950/75"
                          color="cirqueira.grey.200"
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          cursor="pointer"
                          flexShrink={0}
                          _hover={{ bg: 'cirqueira.red.500', color: 'cirqueira.grey.0' }}
                          title={`Apagar parte #${indice + 1}`}
                          onPointerDown={(evento) => {
                            evento.stopPropagation()
                            onRemoverTrecho(trecho.id)
                          }}
                        >
                          <X size={11} strokeWidth={2.5} />
                        </Box>
                      )}
                    </HStack>

                    <HStack gap={1} overflow="hidden" pointerEvents="none">
                      <Badge
                        size="xs"
                        bg="cirqueira.grey.950/85"
                        color="cirqueira.grey.50"
                        borderRadius="md"
                        px={1.5}
                      >
                        #{indice + 1} ·{' '}
                        {formatarTempoPreciso(trecho.fimSegundos - trecho.inicioSegundos)}
                      </Badge>
                    </HStack>
                  </VStack>

                  <Box
                    position="absolute"
                    right="-2px"
                    top="-2px"
                    bottom="-2px"
                    w="11px"
                    bg={corBase}
                    borderRightRadius="lg"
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
                    <Box w="2px" h="18px" borderRadius="full" bg="cirqueira.grey.0/90" />
                  </Box>
                </Box>
              )
            })}

            <Box
              ref={agulhaRef}
              position="absolute"
              top={0}
              bottom={0}
              left={`${porcentagemInicial}%`}
              w="2px"
              bg="cirqueira.red.400"
              pointerEvents="none"
              zIndex={6}
              transform="translateX(-1px)"
            >
              <Box
                position="absolute"
                top="0px"
                left="50%"
                transform="translateX(-50%)"
                w="10px"
                h="10px"
                borderRadius="full"
                bg="cirqueira.red.400"
                borderWidth="2px"
                borderColor="cirqueira.grey.0"
              />
              {tempoArrastado !== null && (
                <Badge
                  position="absolute"
                  top="12px"
                  left="6px"
                  size="xs"
                  bg="cirqueira.red.500"
                  color="cirqueira.grey.0"
                  fontFamily="mono"
                  borderRadius="md"
                >
                  {formatarTempoPreciso(tempoArrastado)}
                </Badge>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </VStack>
  )
})
