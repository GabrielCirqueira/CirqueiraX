import {
  Badge,
  Box,
  Button,
  Field,
  HStack,
  IconButton,
  Input,
  SimpleGrid,
  Slider,
  Switch,
  Tabs,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Copy,
  FlipHorizontal,
  FlipVertical,
  Layers,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { memo, useState } from 'react'
import type { AjustesVideo, ModoExportacaoVideo, TrechoVideo, VelocidadeVideo } from '../types'
import {
  PRESETS_COR_VIDEO,
  contarAjustesCorAtivos,
  possuiAjustesAtivos,
  presetAtivoAtual,
} from '../utils/filtrosVideo'
import { formatarTempoPreciso, interpretarTempoDigitado } from '../utils/tempoVideo'

export interface PainelAjustesVideoProps {
  ajustes: AjustesVideo
  modo: ModoExportacaoVideo
  trechos: TrechoVideo[]
  trechoSelecionadoId: string | null
  duracaoSegundos: number
  onAtualizarAjuste: <K extends keyof AjustesVideo>(chave: K, valor: AjustesVideo[K]) => void
  onAplicarPreset: (presetId: string) => void
  onGirar90: () => void
  onRestaurarAjustes: () => void
  onAlterarModo: (modo: ModoExportacaoVideo) => void
  onSelecionarTrecho: (id: string) => void
  onReproduzirTrecho: (trecho: TrechoVideo) => void
  onAlterarLimiteTrecho: (
    trechoId: string,
    campo: 'inicioSegundos' | 'fimSegundos',
    valorSegundos: number
  ) => void
  onAtualizarDadosTrecho: (
    trechoId: string,
    alteracao: Partial<Pick<TrechoVideo, 'nomeArquivo' | 'dataCaptura'>>
  ) => void
  onAdicionarTrecho: () => void
  onDuplicarTrecho: (trechoId: string) => void
  onRemoverTrecho: (trechoId: string) => void
}

const VELOCIDADES: VelocidadeVideo[] = [0.5, 0.75, 1, 1.25, 1.5, 2]

export const PainelAjustesVideo = memo(function PainelAjustesVideo({
  ajustes,
  modo,
  trechos,
  trechoSelecionadoId,
  duracaoSegundos,
  onAtualizarAjuste,
  onAplicarPreset,
  onGirar90,
  onRestaurarAjustes,
  onAlterarModo,
  onSelecionarTrecho,
  onReproduzirTrecho,
  onAlterarLimiteTrecho,
  onAtualizarDadosTrecho,
  onAdicionarTrecho,
  onDuplicarTrecho,
  onRemoverTrecho,
}: PainelAjustesVideoProps) {
  const [aba, setAba] = useState<'cor' | 'trechos'>('cor')
  const presetAtual = presetAtivoAtual(ajustes)
  const ajustesCorAtivos = contarAjustesCorAtivos(ajustes)
  const temAjustes = possuiAjustesAtivos(ajustes)

  return (
    <Box
      w={{ base: 'full', lg: '340px' }}
      flexShrink={0}
      bg="bg.panel"
      borderLeftWidth={{ base: '0', lg: '1px' }}
      borderTopWidth={{ base: '1px', lg: '0' }}
      borderColor="border.subtle"
      display="flex"
      flexDirection="column"
      minH={0}
    >
      <Tabs.Root
        value={aba}
        onValueChange={(detalhe) => setAba(detalhe.value as 'cor' | 'trechos')}
        variant="line"
        colorPalette="brand"
        display="flex"
        flexDirection="column"
        flex={1}
        minH={0}
      >
        <Tabs.List px={3} pt={2} borderBottomWidth="1px" borderColor="border.subtle">
          <Tabs.Trigger value="cor" fontSize="xs" fontWeight="semibold" gap={1.5} flex={1}>
            <SlidersHorizontal size={14} />
            Cor & Efeitos
            {ajustesCorAtivos > 0 && (
              <Badge size="xs" colorPalette="brand" borderRadius="full">
                {ajustesCorAtivos}
              </Badge>
            )}
          </Tabs.Trigger>
          <Tabs.Trigger value="trechos" fontSize="xs" fontWeight="semibold" gap={1.5} flex={1}>
            <Scissors size={14} />
            Trechos
            <Badge size="xs" colorPalette="orange" borderRadius="full">
              {trechos.length}
            </Badge>
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="cor" flex={1} overflowY="auto" p={4}>
          <VStack gap={5} align="stretch">
            <VStack gap={2} align="stretch">
              <HStack justify="space-between">
                <HStack gap={1.5}>
                  <Sparkles size={13} />
                  <Text fontSize="xs" fontWeight="semibold" color="fg">
                    Predefinições rápidas
                  </Text>
                </HStack>
                {temAjustes && (
                  <Button size="xs" variant="ghost" borderRadius="lg" onClick={onRestaurarAjustes}>
                    <RotateCcw size={12} />
                    Resetar
                  </Button>
                )}
              </HStack>

              <SimpleGrid columns={4} gap={1.5}>
                {PRESETS_COR_VIDEO.map((preset) => {
                  const ativo = presetAtual === preset.id
                  return (
                    <Button
                      key={preset.id}
                      size="xs"
                      variant={ativo ? 'solid' : 'outline'}
                      colorPalette={ativo ? 'brand' : undefined}
                      borderRadius="lg"
                      fontSize="11px"
                      px={2}
                      onClick={() => onAplicarPreset(preset.id)}
                    >
                      {preset.rotulo}
                    </Button>
                  )
                })}
              </SimpleGrid>
            </VStack>

            <VStack gap={3.5} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Ajustes de imagem
              </Text>

              <ControleSlider
                rotulo="Brilho"
                valor={ajustes.brilho}
                min={-100}
                max={100}
                padrao={0}
                onChange={(valor) => onAtualizarAjuste('brilho', valor)}
              />
              <ControleSlider
                rotulo="Contraste"
                valor={ajustes.contraste}
                min={-100}
                max={100}
                padrao={0}
                onChange={(valor) => onAtualizarAjuste('contraste', valor)}
              />
              <ControleSlider
                rotulo="Saturação"
                valor={ajustes.saturacao}
                min={-100}
                max={100}
                padrao={0}
                desabilitado={ajustes.pretoEBranco}
                onChange={(valor) => onAtualizarAjuste('saturacao', valor)}
              />
              <ControleSlider
                rotulo="Exposição"
                valor={ajustes.exposicao}
                min={-100}
                max={100}
                padrao={0}
                onChange={(valor) => onAtualizarAjuste('exposicao', valor)}
              />
              <ControleSlider
                rotulo="Matiz (Tom)"
                valor={ajustes.matiz}
                min={-180}
                max={180}
                padrao={0}
                sufixo="°"
                onChange={(valor) => onAtualizarAjuste('matiz', valor)}
              />
              <ControleSlider
                rotulo="Nitidez"
                valor={ajustes.nitidez}
                min={0}
                max={100}
                padrao={0}
                sufixo="%"
                onChange={(valor) => onAtualizarAjuste('nitidez', valor)}
              />
            </VStack>

            <VStack
              gap={2.5}
              align="stretch"
              pt={2}
              borderTopWidth="1px"
              borderColor="border.subtle"
            >
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Efeitos & Transformação
              </Text>

              <HStack justify="space-between">
                <Switch.Root
                  size="sm"
                  checked={ajustes.pretoEBranco}
                  colorPalette="brand"
                  onCheckedChange={(detalhe) => onAtualizarAjuste('pretoEBranco', detalhe.checked)}
                >
                  <Switch.HiddenInput />
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Switch.Label fontSize="xs" color="fg.muted">
                    Preto e branco
                  </Switch.Label>
                </Switch.Root>

                <Switch.Root
                  size="sm"
                  checked={ajustes.sepia}
                  colorPalette="orange"
                  onCheckedChange={(detalhe) => onAtualizarAjuste('sepia', detalhe.checked)}
                >
                  <Switch.HiddenInput />
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Switch.Label fontSize="xs" color="fg.muted">
                    Sépia
                  </Switch.Label>
                </Switch.Root>
              </HStack>

              <HStack gap={2}>
                <Button size="xs" variant="outline" borderRadius="lg" flex={1} onClick={onGirar90}>
                  <RotateCw size={13} />
                  Girar ({ajustes.rotacao}°)
                </Button>
                <IconButton
                  aria-label="Espelhar horizontal"
                  size="xs"
                  variant={ajustes.espelharHorizontal ? 'solid' : 'outline'}
                  colorPalette={ajustes.espelharHorizontal ? 'brand' : undefined}
                  borderRadius="lg"
                  title="Espelhar horizontal"
                  onClick={() =>
                    onAtualizarAjuste('espelharHorizontal', !ajustes.espelharHorizontal)
                  }
                >
                  <FlipHorizontal size={14} />
                </IconButton>
                <IconButton
                  aria-label="Espelhar vertical"
                  size="xs"
                  variant={ajustes.espelharVertical ? 'solid' : 'outline'}
                  colorPalette={ajustes.espelharVertical ? 'brand' : undefined}
                  borderRadius="lg"
                  title="Espelhar vertical"
                  onClick={() => onAtualizarAjuste('espelharVertical', !ajustes.espelharVertical)}
                >
                  <FlipVertical size={14} />
                </IconButton>
              </HStack>
            </VStack>

            <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Áudio & Velocidade
              </Text>

              <ControleSlider
                rotulo="Volume"
                valor={ajustes.mudo ? 0 : ajustes.volume}
                min={0}
                max={200}
                padrao={100}
                sufixo="%"
                onChange={(valor) => {
                  if (ajustes.mudo && valor > 0) onAtualizarAjuste('mudo', false)
                  onAtualizarAjuste('volume', valor)
                }}
              />

              <HStack gap={1} flexWrap="wrap">
                {VELOCIDADES.map((vel) => (
                  <Button
                    key={vel}
                    size="xs"
                    variant={ajustes.velocidade === vel ? 'solid' : 'outline'}
                    colorPalette={ajustes.velocidade === vel ? 'brand' : undefined}
                    borderRadius="lg"
                    fontFamily="mono"
                    flex={1}
                    minW="44px"
                    onClick={() => onAtualizarAjuste('velocidade', vel)}
                  >
                    {vel}×
                  </Button>
                ))}
              </HStack>
            </VStack>
          </VStack>
        </Tabs.Content>

        <Tabs.Content value="trechos" flex={1} overflowY="auto" p={4}>
          <VStack gap={4} align="stretch">
            <VStack gap={2} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Modo de corte
              </Text>
              <SimpleGrid columns={2} gap={2}>
                <Box
                  as="button"
                  p={2.5}
                  borderRadius="xl"
                  borderWidth="1.5px"
                  textAlign="left"
                  cursor="pointer"
                  borderColor={modo === 'unir' ? 'cirqueira.brand.500' : 'border.subtle'}
                  bg={modo === 'unir' ? 'cirqueira.brand.500/10' : 'bg.canvas'}
                  onClick={() => onAlterarModo('unir')}
                >
                  <HStack gap={1.5} mb={0.5}>
                    <Layers size={14} />
                    <Text fontSize="xs" fontWeight="semibold" color="fg">
                      Unir em 1 vídeo
                    </Text>
                  </HStack>
                  <Text fontSize="11px" color="fg.subtle">
                    Junta os trechos e remove o resto.
                  </Text>
                </Box>

                <Box
                  as="button"
                  p={2.5}
                  borderRadius="xl"
                  borderWidth="1.5px"
                  textAlign="left"
                  cursor="pointer"
                  borderColor={modo === 'separar' ? 'cirqueira.orange.400' : 'border.subtle'}
                  bg={modo === 'separar' ? 'cirqueira.orange.500/10' : 'bg.canvas'}
                  onClick={() => onAlterarModo('separar')}
                >
                  <HStack gap={1.5} mb={0.5}>
                    <Scissors size={14} />
                    <Text fontSize="xs" fontWeight="semibold" color="fg">
                      Picotar clipes
                    </Text>
                  </HStack>
                  <Text fontSize="11px" color="fg.subtle">
                    Gera 1 arquivo MP4 para cada trecho.
                  </Text>
                </Box>
              </SimpleGrid>
            </VStack>

            <HStack justify="space-between">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Trechos mantidos ({trechos.length})
              </Text>
              <Button
                size="xs"
                variant="subtle"
                colorPalette="brand"
                borderRadius="lg"
                onClick={onAdicionarTrecho}
              >
                <Plus size={13} />
                Adicionar
              </Button>
            </HStack>

            <VStack gap={2.5} align="stretch">
              {trechos.map((trecho, indice) => (
                <CardTrechoEditavel
                  key={trecho.id}
                  indice={indice}
                  trecho={trecho}
                  selecionado={trecho.id === trechoSelecionadoId}
                  modoSeparar={modo === 'separar'}
                  podeRemover={trechos.length > 1}
                  duracaoTotal={duracaoSegundos}
                  onSelecionar={() => onSelecionarTrecho(trecho.id)}
                  onReproduzir={() => onReproduzirTrecho(trecho)}
                  onAlterarLimite={(campo, valor) => onAlterarLimiteTrecho(trecho.id, campo, valor)}
                  onAtualizarDados={(alteracao) => onAtualizarDadosTrecho(trecho.id, alteracao)}
                  onDuplicar={() => onDuplicarTrecho(trecho.id)}
                  onRemover={() => onRemoverTrecho(trecho.id)}
                />
              ))}
            </VStack>
          </VStack>
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  )
})

interface ControleSliderProps {
  rotulo: string
  valor: number
  min: number
  max: number
  padrao: number
  sufixo?: string
  desabilitado?: boolean
  onChange: (valor: number) => void
}

function ControleSlider({
  rotulo,
  valor,
  min,
  max,
  padrao,
  sufixo = '',
  desabilitado = false,
  onChange,
}: ControleSliderProps) {
  const alterado = valor !== padrao
  const textoValor = `${valor > 0 && min < 0 ? '+' : ''}${valor}${sufixo}`

  return (
    <VStack gap={1} align="stretch" opacity={desabilitado ? 0.45 : 1}>
      <HStack justify="space-between">
        <Text fontSize="xs" color="fg.muted">
          {rotulo}
        </Text>
        <Button
          size="xs"
          variant="ghost"
          h="20px"
          px={1.5}
          fontSize="11px"
          fontFamily="mono"
          color={alterado ? 'cirqueira.brand.400' : 'fg.subtle'}
          disabled={desabilitado}
          title="Clique para restaurar padrão"
          onClick={() => onChange(padrao)}
        >
          {textoValor}
        </Button>
      </HStack>

      <Slider.Root
        size="sm"
        min={min}
        max={max}
        step={1}
        value={[valor]}
        disabled={desabilitado}
        colorPalette="brand"
        onValueChange={(detalhe) => {
          const proximo = detalhe.value[0]
          if (typeof proximo === 'number') onChange(proximo)
        }}
      >
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumbs />
        </Slider.Control>
      </Slider.Root>
    </VStack>
  )
}

interface CardTrechoEditavelProps {
  indice: number
  trecho: TrechoVideo
  selecionado: boolean
  modoSeparar: boolean
  podeRemover: boolean
  duracaoTotal: number
  onSelecionar: () => void
  onReproduzir: () => void
  onAlterarLimite: (campo: 'inicioSegundos' | 'fimSegundos', valor: number) => void
  onAtualizarDados: (alteracao: Partial<Pick<TrechoVideo, 'nomeArquivo' | 'dataCaptura'>>) => void
  onDuplicar: () => void
  onRemover: () => void
}

function CardTrechoEditavel({
  indice,
  trecho,
  selecionado,
  modoSeparar,
  podeRemover,
  duracaoTotal,
  onSelecionar,
  onReproduzir,
  onAlterarLimite,
  onAtualizarDados,
  onDuplicar,
  onRemover,
}: CardTrechoEditavelProps) {
  const [inicioTexto, setInicioTexto] = useState<string | null>(null)
  const [fimTexto, setFimTexto] = useState<string | null>(null)

  const duracaoTrecho = Math.max(0, trecho.fimSegundos - trecho.inicioSegundos)

  function confirmarTempo(campo: 'inicioSegundos' | 'fimSegundos', texto: string | null) {
    if (texto !== null) {
      const interpretado = interpretarTempoDigitado(texto)
      if (interpretado !== null && interpretado <= duracaoTotal + 0.1) {
        onAlterarLimite(campo, interpretado)
      }
    }
    if (campo === 'inicioSegundos') setInicioTexto(null)
    if (campo === 'fimSegundos') setFimTexto(null)
  }

  return (
    <Box
      p={3}
      borderRadius="xl"
      borderWidth="1px"
      borderColor={selecionado ? 'cirqueira.brand.500' : 'border.subtle'}
      bg={selecionado ? 'cirqueira.brand.500/8' : 'bg.canvas'}
      transition="border-color 0.15s ease"
      onClick={onSelecionar}
    >
      <VStack gap={2.5} align="stretch">
        <HStack justify="space-between">
          <HStack gap={2}>
            <Badge size="xs" colorPalette={selecionado ? 'brand' : 'orange'} borderRadius="md">
              Clipe #{indice + 1}
            </Badge>
            <Text fontSize="11px" fontFamily="mono" color="fg.subtle">
              {formatarTempoPreciso(duracaoTrecho)}
            </Text>
          </HStack>

          <HStack gap={1}>
            <IconButton
              aria-label="Reproduzir trecho"
              size="xs"
              variant="ghost"
              borderRadius="lg"
              onClick={(evento) => {
                evento.stopPropagation()
                onReproduzir()
              }}
            >
              <Play size={13} />
            </IconButton>
            <IconButton
              aria-label="Duplicar trecho"
              size="xs"
              variant="ghost"
              borderRadius="lg"
              onClick={(evento) => {
                evento.stopPropagation()
                onDuplicar()
              }}
            >
              <Copy size={13} />
            </IconButton>
            {podeRemover && (
              <IconButton
                aria-label="Remover trecho"
                size="xs"
                variant="ghost"
                colorPalette="red"
                borderRadius="lg"
                onClick={(evento) => {
                  evento.stopPropagation()
                  onRemover()
                }}
              >
                <Trash2 size={13} />
              </IconButton>
            )}
          </HStack>
        </HStack>

        <SimpleGrid columns={2} gap={2}>
          <Field.Root>
            <Field.Label fontSize="10px" color="fg.subtle">
              Início
            </Field.Label>
            <Input
              size="xs"
              borderRadius="lg"
              fontFamily="mono"
              value={inicioTexto ?? formatarTempoPreciso(trecho.inicioSegundos)}
              onChange={(evento) => setInicioTexto(evento.target.value)}
              onBlur={() => confirmarTempo('inicioSegundos', inicioTexto)}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') confirmarTempo('inicioSegundos', inicioTexto)
              }}
            />
          </Field.Root>
          <Field.Root>
            <Field.Label fontSize="10px" color="fg.subtle">
              Fim
            </Field.Label>
            <Input
              size="xs"
              borderRadius="lg"
              fontFamily="mono"
              value={fimTexto ?? formatarTempoPreciso(trecho.fimSegundos)}
              onChange={(evento) => setFimTexto(evento.target.value)}
              onBlur={() => confirmarTempo('fimSegundos', fimTexto)}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') confirmarTempo('fimSegundos', fimTexto)
              }}
            />
          </Field.Root>
        </SimpleGrid>

        {modoSeparar && (
          <VStack gap={2} align="stretch" pt={1} borderTopWidth="1px" borderColor="border.subtle">
            <Input
              size="xs"
              borderRadius="lg"
              placeholder={`Nome opcional (padrão: clipe ${String(indice + 1).padStart(2, '0')})`}
              value={trecho.nomeArquivo}
              onChange={(evento) => onAtualizarDados({ nomeArquivo: evento.target.value })}
            />
            <Input
              size="xs"
              type="datetime-local"
              borderRadius="lg"
              value={trecho.dataCaptura}
              onChange={(evento) => onAtualizarDados({ dataCaptura: evento.target.value })}
            />
          </VStack>
        )}
      </VStack>
    </Box>
  )
}
