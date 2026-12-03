import { Button, HStack, Slider, Switch, Text, VStack } from '@chakra-ui/react'

export interface ControleSliderProps {
  rotulo: string
  valor: number
  min: number
  max: number
  padrao: number
  sufixo?: string
  passo?: number
  desabilitado?: boolean
  onIniciarArraste: () => void
  onChange: (valor: number) => void
}

export function ControleSlider({
  rotulo,
  valor,
  min,
  max,
  padrao,
  sufixo = '',
  passo = 1,
  desabilitado = false,
  onIniciarArraste,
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
          onClick={() => {
            onIniciarArraste()
            onChange(padrao)
          }}
        >
          {textoValor}
        </Button>
      </HStack>

      <Slider.Root
        size="sm"
        min={min}
        max={max}
        step={passo}
        value={[valor]}
        disabled={desabilitado}
        colorPalette="brand"
        onPointerDown={onIniciarArraste}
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

export interface ControleSliderDecimalProps {
  rotulo: string
  valor: number
  max: number
  onIniciarArraste: () => void
  onChange: (valor: number) => void
}

export function ControleSliderDecimal({
  rotulo,
  valor,
  max,
  onIniciarArraste,
  onChange,
}: ControleSliderDecimalProps) {
  const alterado = valor > 0
  return (
    <VStack gap={1} align="stretch">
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
          onClick={() => {
            onIniciarArraste()
            onChange(0)
          }}
        >
          {valor.toFixed(1)}s
        </Button>
      </HStack>

      <Slider.Root
        size="sm"
        min={0}
        max={max}
        step={0.1}
        value={[valor]}
        colorPalette="brand"
        onPointerDown={onIniciarArraste}
        onValueChange={(detalhe) => {
          const proximo = detalhe.value[0]
          if (typeof proximo === 'number') onChange(Math.round(proximo * 10) / 10)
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

export interface ControleSwitchProps {
  rotulo: string
  detalhe?: string
  ligado: boolean
  cor?: string
  onAlternar: (ligado: boolean) => void
}

export function ControleSwitch({
  rotulo,
  detalhe,
  ligado,
  cor = 'brand',
  onAlternar,
}: ControleSwitchProps) {
  return (
    <HStack justify="space-between" align="start" gap={3}>
      <VStack align="start" gap={0} flex={1} minW={0}>
        <Text fontSize="xs" color="fg">
          {rotulo}
        </Text>
        {detalhe && (
          <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
            {detalhe}
          </Text>
        )}
      </VStack>
      <Switch.Root
        size="sm"
        checked={ligado}
        colorPalette={cor}
        onCheckedChange={(evento) => onAlternar(evento.checked)}
      >
        <Switch.HiddenInput />
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Root>
    </HStack>
  )
}

export function TituloSecaoVideo({ titulo, detalhe }: { titulo: string; detalhe?: string }) {
  return (
    <VStack gap={0.5} align="start">
      <Text fontSize="xs" fontWeight="semibold" color="fg">
        {titulo}
      </Text>
      {detalhe && (
        <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
          {detalhe}
        </Text>
      )}
    </VStack>
  )
}
