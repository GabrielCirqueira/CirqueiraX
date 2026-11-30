import {
  Badge,
  Box,
  Button,
  Center,
  Field,
  HStack,
  IconButton,
  Image,
  Input,
  SimpleGrid,
  Slider,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FlipHorizontal,
  FlipVertical,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { memo, useState } from 'react'
import type { AbaFerramentaVideo, AjustesVideo, ModoExportacaoVideo, TrechoVideo } from '../types'
import {
  CORES_TEXTO_VIDEO,
  OPCOES_POSICAO_TEXTO_VIDEO,
  OPCOES_PROPORCAO_VIDEO,
  PRESETS_COR_VIDEO,
  VELOCIDADES_VIDEO,
  montarCssFilterVideo,
  presetAtivoAtual,
} from '../utils/filtrosVideo'
import { formatarTempoPreciso, interpretarTempoDigitado } from '../utils/tempoVideo'

export interface PainelAjustesVideoProps {
  abaAtiva: AbaFerramentaVideo
  ajustes: AjustesVideo
  modo: ModoExportacaoVideo
  trechos: TrechoVideo[]
  trechoSelecionadoId: string | null
  trechosMarcadosIds: string[]
  duracaoSegundos: number
  quadroReferencia: string | null
  onRegistrarHistorico: () => void
  onAtualizarAjuste: <K extends keyof AjustesVideo>(
    chave: K,
    valor: AjustesVideo[K],
    salvarNoHistorico?: boolean
  ) => void
  onAplicarPreset: (presetId: string) => void
  onGirar90: () => void
  onRestaurarAjustes: () => void
  onSelecionarTrecho: (id: string) => void
  onAlternarMarcacaoTrecho: (id: string) => void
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
  onMoverTrecho: (trechoId: string, direcao: -1 | 1) => void
  onRemoverTrecho: (trechoId: string) => void
  onRemoverSelecionados: () => void
}

const TITULOS_ABA: Record<AbaFerramentaVideo, string> = {
  cor: 'Cor & Filtros',
  cortes: 'Cortes & Trechos',
  quadro: 'Enquadramento & Zoom',
  audio: 'Áudio, Velocidade & Fade',
  texto: 'Texto & Legenda',
}

export const PainelAjustesVideo = memo(function PainelAjustesVideo({
  abaAtiva,
  ajustes,
  modo,
  trechos,
  trechoSelecionadoId,
  trechosMarcadosIds,
  duracaoSegundos,
  quadroReferencia,
  onRegistrarHistorico,
  onAtualizarAjuste,
  onAplicarPreset,
  onGirar90,
  onRestaurarAjustes,
  onSelecionarTrecho,
  onAlternarMarcacaoTrecho,
  onReproduzirTrecho,
  onAlterarLimiteTrecho,
  onAtualizarDadosTrecho,
  onAdicionarTrecho,
  onDuplicarTrecho,
  onMoverTrecho,
  onRemoverTrecho,
  onRemoverSelecionados,
}: PainelAjustesVideoProps) {
  const presetAtual = presetAtivoAtual(ajustes)

  return (
    <Box
      w={{ base: 'full', lg: '316px' }}
      flexShrink={0}
      bg="bg.panel"
      borderLeftWidth={{ base: '0', lg: '1px' }}
      borderTopWidth={{ base: '1px', lg: '0' }}
      borderColor="border.subtle"
      display="flex"
      flexDirection="column"
      minH={0}
    >
      <HStack
        px={4}
        py={3}
        justify="space-between"
        borderBottomWidth="1px"
        borderColor="border.subtle"
        flexShrink={0}
      >
        <Text
          fontSize="xs"
          fontWeight="semibold"
          textTransform="uppercase"
          letterSpacing="wider"
          color="fg"
        >
          {TITULOS_ABA[abaAtiva]}
        </Text>
        {abaAtiva !== 'cortes' && (
          <Button size="xs" variant="ghost" borderRadius="lg" onClick={onRestaurarAjustes}>
            <RotateCcw size={12} />
            Resetar
          </Button>
        )}
        {abaAtiva === 'cortes' && (
          <Button
            size="xs"
            variant="subtle"
            colorPalette="brand"
            borderRadius="lg"
            onClick={onAdicionarTrecho}
          >
            <Plus size={12} />
            Trecho
          </Button>
        )}
      </HStack>

      <Box flex={1} overflowY="auto" p={4}>
        {abaAtiva === 'cor' && (
          <VStack gap={5} align="stretch">
            <VStack gap={2} align="stretch">
              <HStack gap={1.5}>
                <Sparkles size={13} />
                <Text fontSize="xs" fontWeight="semibold" color="fg">
                  Estilos prontos
                </Text>
              </HStack>

              <SimpleGrid columns={2} gap={2}>
                {PRESETS_COR_VIDEO.map((preset) => {
                  const ativo = presetAtual === preset.id
                  const filtroPreset = montarCssFilterVideo(preset.ajustes)
                  return (
                    <Box
                      key={preset.id}
                      as="button"
                      borderRadius="xl"
                      overflow="hidden"
                      borderWidth="1.5px"
                      borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
                      bg="bg.canvas"
                      cursor="pointer"
                      textAlign="left"
                      transition="all 0.14s ease"
                      _hover={{ borderColor: ativo ? 'cirqueira.brand.500' : 'border' }}
                      onClick={() => onAplicarPreset(preset.id)}
                    >
                      <Box h="44px" bg="cirqueira.grey.900" overflow="hidden" position="relative">
                        {quadroReferencia ? (
                          <Image
                            src={quadroReferencia}
                            alt={preset.rotulo}
                            w="full"
                            h="full"
                            objectFit="cover"
                            style={{ filter: filtroPreset }}
                          />
                        ) : (
                          <Box
                            w="full"
                            h="full"
                            bgGradient="to-r"
                            gradientFrom="cirqueira.brand.700"
                            gradientTo="cirqueira.orange.500"
                            style={{ filter: filtroPreset }}
                          />
                        )}
                      </Box>
                      <HStack px={2.5} py={1.5} justify="space-between">
                        <Text
                          fontSize="11px"
                          fontWeight={ativo ? 'semibold' : 'medium'}
                          color={ativo ? 'cirqueira.brand.400' : 'fg'}
                        >
                          {preset.rotulo}
                        </Text>
                        {ativo && (
                          <Box boxSize={1.5} borderRadius="full" bg="cirqueira.brand.400" />
                        )}
                      </HStack>
                    </Box>
                  )
                })}
              </SimpleGrid>
            </VStack>

            <VStack gap={3.5} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Ajuste fino
              </Text>

              <ControleSlider
                rotulo="Brilho"
                valor={ajustes.brilho}
                min={-100}
                max={100}
                padrao={0}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('brilho', valor)}
              />
              <ControleSlider
                rotulo="Contraste"
                valor={ajustes.contraste}
                min={-100}
                max={100}
                padrao={0}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('contraste', valor)}
              />
              <ControleSlider
                rotulo="Saturação"
                valor={ajustes.saturacao}
                min={-100}
                max={100}
                padrao={0}
                desabilitado={ajustes.pretoEBranco}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('saturacao', valor)}
              />
              <ControleSlider
                rotulo="Exposição"
                valor={ajustes.exposicao}
                min={-100}
                max={100}
                padrao={0}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('exposicao', valor)}
              />
              <ControleSlider
                rotulo="Matiz (Temperatura)"
                valor={ajustes.matiz}
                min={-180}
                max={180}
                padrao={0}
                sufixo="°"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('matiz', valor)}
              />
              <ControleSlider
                rotulo="Nitidez"
                valor={ajustes.nitidez}
                min={0}
                max={100}
                padrao={0}
                sufixo="%"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('nitidez', valor)}
              />
              <ControleSlider
                rotulo="Desfoque"
                valor={ajustes.desfoque}
                min={0}
                max={100}
                padrao={0}
                sufixo="%"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('desfoque', valor)}
              />
              <ControleSlider
                rotulo="Vinheta"
                valor={ajustes.vinheta}
                min={0}
                max={100}
                padrao={0}
                sufixo="%"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('vinheta', valor)}
              />
            </VStack>

            <HStack justify="space-between" pt={2} borderTopWidth="1px" borderColor="border.subtle">
              <Switch.Root
                size="sm"
                checked={ajustes.pretoEBranco}
                colorPalette="brand"
                onCheckedChange={(detalhe) =>
                  onAtualizarAjuste('pretoEBranco', detalhe.checked, true)
                }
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
                onCheckedChange={(detalhe) => onAtualizarAjuste('sepia', detalhe.checked, true)}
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
          </VStack>
        )}

        {abaAtiva === 'quadro' && (
          <VStack gap={5} align="stretch">
            <VStack gap={2.5} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Proporção (Recorte central)
              </Text>
              <SimpleGrid columns={2} gap={2}>
                {OPCOES_PROPORCAO_VIDEO.map((opcao) => {
                  const ativa = ajustes.proporcao === opcao.valor
                  return (
                    <Box
                      key={opcao.valor}
                      as="button"
                      p={3}
                      borderRadius="xl"
                      borderWidth="1.5px"
                      textAlign="left"
                      cursor="pointer"
                      borderColor={ativa ? 'cirqueira.brand.500' : 'border.subtle'}
                      bg={ativa ? 'cirqueira.brand.500/10' : 'bg.canvas'}
                      transition="all 0.14s ease"
                      _hover={{ borderColor: ativa ? 'cirqueira.brand.500' : 'border' }}
                      onClick={() => onAtualizarAjuste('proporcao', opcao.valor, true)}
                    >
                      <HStack justify="space-between" mb={1}>
                        <Text
                          fontSize="xs"
                          fontWeight="bold"
                          color={ativa ? 'cirqueira.brand.400' : 'fg'}
                        >
                          {opcao.rotulo}
                        </Text>
                        <Center boxSize={5}>
                          <Box
                            borderWidth="1.5px"
                            borderColor={ativa ? 'cirqueira.brand.400' : 'fg.subtle'}
                            borderRadius="xs"
                            w={
                              opcao.valor === '9:16'
                                ? '10px'
                                : opcao.valor === '4:5'
                                  ? '12px'
                                  : opcao.valor === '1:1'
                                    ? '14px'
                                    : '18px'
                            }
                            h={
                              opcao.valor === '16:9'
                                ? '10px'
                                : opcao.valor === '9:16'
                                  ? '18px'
                                  : opcao.valor === '4:5'
                                    ? '15px'
                                    : '14px'
                            }
                          />
                        </Center>
                      </HStack>
                      <Text fontSize="11px" color="fg.subtle">
                        {opcao.detalhe}
                      </Text>
                    </Box>
                  )
                })}
              </SimpleGrid>
            </VStack>

            <VStack
              gap={2.5}
              align="stretch"
              pt={2}
              borderTopWidth="1px"
              borderColor="border.subtle"
            >
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Rotação e espelhamento
              </Text>
              <Button size="sm" variant="outline" borderRadius="lg" onClick={onGirar90}>
                <RotateCw size={14} />
                Girar 90° (Atual: {ajustes.rotacao}°)
              </Button>
              <SimpleGrid columns={2} gap={2}>
                <Button
                  size="sm"
                  variant={ajustes.espelharHorizontal ? 'solid' : 'outline'}
                  colorPalette={ajustes.espelharHorizontal ? 'brand' : undefined}
                  borderRadius="lg"
                  onClick={() =>
                    onAtualizarAjuste('espelharHorizontal', !ajustes.espelharHorizontal, true)
                  }
                >
                  <FlipHorizontal size={14} />
                  Espelhar H
                </Button>
                <Button
                  size="sm"
                  variant={ajustes.espelharVertical ? 'solid' : 'outline'}
                  colorPalette={ajustes.espelharVertical ? 'brand' : undefined}
                  borderRadius="lg"
                  onClick={() =>
                    onAtualizarAjuste('espelharVertical', !ajustes.espelharVertical, true)
                  }
                >
                  <FlipVertical size={14} />
                  Espelhar V
                </Button>
              </SimpleGrid>
            </VStack>

            <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Zoom centralizado
              </Text>
              <ControleSlider
                rotulo="Aproximação"
                valor={ajustes.zoom}
                min={100}
                max={200}
                padrao={100}
                sufixo="%"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('zoom', valor)}
              />
            </VStack>
          </VStack>
        )}

        {abaAtiva === 'audio' && (
          <VStack gap={5} align="stretch">
            <VStack gap={3} align="stretch">
              <HStack justify="space-between">
                <Text fontSize="xs" fontWeight="semibold" color="fg">
                  Volume do vídeo
                </Text>
                <Switch.Root
                  size="sm"
                  checked={ajustes.mudo}
                  colorPalette="red"
                  onCheckedChange={(detalhe) => onAtualizarAjuste('mudo', detalhe.checked, true)}
                >
                  <Switch.HiddenInput />
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Switch.Label fontSize="xs" color="fg.muted">
                    Mudo
                  </Switch.Label>
                </Switch.Root>
              </HStack>

              <ControleSlider
                rotulo="Ganho"
                valor={ajustes.mudo ? 0 : ajustes.volume}
                min={0}
                max={200}
                padrao={100}
                sufixo="%"
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => {
                  if (ajustes.mudo && valor > 0) onAtualizarAjuste('mudo', false)
                  onAtualizarAjuste('volume', valor)
                }}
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
                Velocidade
              </Text>
              <SimpleGrid columns={3} gap={1.5}>
                {VELOCIDADES_VIDEO.map((vel) => (
                  <Button
                    key={vel}
                    size="xs"
                    variant={ajustes.velocidade === vel ? 'solid' : 'outline'}
                    colorPalette={ajustes.velocidade === vel ? 'brand' : undefined}
                    borderRadius="lg"
                    fontFamily="mono"
                    onClick={() => onAtualizarAjuste('velocidade', vel, true)}
                  >
                    {vel}×
                  </Button>
                ))}
              </SimpleGrid>
            </VStack>

            <VStack
              gap={3.5}
              align="stretch"
              pt={2}
              borderTopWidth="1px"
              borderColor="border.subtle"
            >
              <VStack gap={0.5} align="start">
                <Text fontSize="xs" fontWeight="semibold" color="fg">
                  Transições suaves (Fade)
                </Text>
                <Text fontSize="11px" color="fg.subtle">
                  Aplica entrada e saída suaves na imagem e no áudio ao exportar.
                </Text>
              </VStack>

              <ControleSliderDecimal
                rotulo="Fade In (Início)"
                valor={ajustes.fadeInSegundos}
                max={3}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('fadeInSegundos', valor)}
              />
              <ControleSliderDecimal
                rotulo="Fade Out (Final)"
                valor={ajustes.fadeOutSegundos}
                max={3}
                onIniciarArraste={onRegistrarHistorico}
                onChange={(valor) => onAtualizarAjuste('fadeOutSegundos', valor)}
              />
            </VStack>
          </VStack>
        )}

        {abaAtiva === 'cortes' && (
          <VStack gap={3} align="stretch">
            <Box
              p={3}
              borderRadius="xl"
              bg="bg.canvas"
              borderWidth="1px"
              borderColor="border.subtle"
            >
              <Text fontSize="xs" color="fg.muted" lineHeight="1.5">
                {modo === 'unir'
                  ? 'Clique em um trecho ou marque vários com a caixinha para apagar partes indesejadas. Os trechos restantes serão unidos em 1 vídeo.'
                  : 'Cada trecho abaixo será exportado como um arquivo MP4 separado, podendo ter nome e horário próprios.'}
              </Text>
            </Box>

            {trechosMarcadosIds.length > 0 && trechos.length > 1 && (
              <Button
                size="xs"
                colorPalette="red"
                borderRadius="lg"
                onClick={onRemoverSelecionados}
              >
                <Trash2 size={13} />
                Apagar {trechosMarcadosIds.length}{' '}
                {trechosMarcadosIds.length === 1 ? 'parte marcada' : 'partes marcadas'}
              </Button>
            )}

            {trechos.map((trecho, indice) => (
              <CardTrechoEditavel
                key={trecho.id}
                indice={indice}
                trecho={trecho}
                selecionado={trecho.id === trechoSelecionadoId}
                marcado={trechosMarcadosIds.includes(trecho.id)}
                modoSeparar={modo === 'separar'}
                podeRemover={trechos.length > 1}
                duracaoTotal={duracaoSegundos}
                onSelecionar={() => onSelecionarTrecho(trecho.id)}
                onAlternarMarcacao={() => onAlternarMarcacaoTrecho(trecho.id)}
                onReproduzir={() => onReproduzirTrecho(trecho)}
                onAlterarLimite={(campo, valor) => {
                  onRegistrarHistorico()
                  onAlterarLimiteTrecho(trecho.id, campo, valor)
                }}
                onAtualizarDados={(alteracao) => onAtualizarDadosTrecho(trecho.id, alteracao)}
                onDuplicar={() => onDuplicarTrecho(trecho.id)}
                podeSubir={indice > 0}
                podeDescer={indice < trechos.length - 1}
                onSubir={() => onMoverTrecho(trecho.id, -1)}
                onDescer={() => onMoverTrecho(trecho.id, 1)}
                onRemover={() => onRemoverTrecho(trecho.id)}
              />
            ))}
          </VStack>
        )}

        {abaAtiva === 'texto' && (
          <VStack gap={5} align="stretch">
            <Field.Root>
              <HStack justify="space-between" w="full" mb={1}>
                <Field.Label fontSize="xs" color="fg.muted" mb={0}>
                  Texto ou marca d'água
                </Field.Label>
                {ajustes.textoSobreposicao.length > 0 && (
                  <Button
                    size="xs"
                    variant="ghost"
                    h="20px"
                    px={1.5}
                    onClick={() => onAtualizarAjuste('textoSobreposicao', '', true)}
                  >
                    <X size={11} />
                    Limpar
                  </Button>
                )}
              </HStack>
              <Input
                size="sm"
                borderRadius="lg"
                maxLength={120}
                placeholder="Digite uma legenda ou @usuario..."
                value={ajustes.textoSobreposicao}
                onChange={(evento) => onAtualizarAjuste('textoSobreposicao', evento.target.value)}
              />
            </Field.Root>

            <VStack gap={2} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Posição no vídeo
              </Text>
              <SimpleGrid columns={3} gap={1.5}>
                {OPCOES_POSICAO_TEXTO_VIDEO.map((opcao) => (
                  <Button
                    key={opcao.valor}
                    size="xs"
                    variant={ajustes.posicaoTexto === opcao.valor ? 'solid' : 'outline'}
                    colorPalette={ajustes.posicaoTexto === opcao.valor ? 'brand' : undefined}
                    borderRadius="lg"
                    onClick={() => onAtualizarAjuste('posicaoTexto', opcao.valor, true)}
                  >
                    {opcao.rotulo}
                  </Button>
                ))}
              </SimpleGrid>
            </VStack>

            <ControleSlider
              rotulo="Tamanho da fonte"
              valor={ajustes.tamanhoTexto}
              min={18}
              max={72}
              padrao={36}
              sufixo="px"
              onIniciarArraste={onRegistrarHistorico}
              onChange={(valor) => onAtualizarAjuste('tamanhoTexto', valor)}
            />

            <VStack gap={2} align="stretch">
              <Text fontSize="xs" fontWeight="semibold" color="fg">
                Cor do texto
              </Text>
              <SimpleGrid columns={6} gap={2}>
                {CORES_TEXTO_VIDEO.map((cor) => {
                  const ativa = ajustes.corTexto.toUpperCase() === cor.hex
                  return (
                    <Box
                      key={cor.hex}
                      as="button"
                      h="28px"
                      borderRadius="lg"
                      borderWidth="2px"
                      borderColor={ativa ? 'cirqueira.brand.400' : 'border.subtle'}
                      cursor="pointer"
                      title={cor.rotulo}
                      style={{ backgroundColor: cor.hex }}
                      onClick={() => onAtualizarAjuste('corTexto', cor.hex, true)}
                    />
                  )
                })}
              </SimpleGrid>
            </VStack>

            <Switch.Root
              size="sm"
              checked={ajustes.fundoTexto}
              colorPalette="brand"
              onCheckedChange={(detalhe) => onAtualizarAjuste('fundoTexto', detalhe.checked, true)}
            >
              <Switch.HiddenInput />
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Switch.Label fontSize="xs" color="fg.muted">
                Fundo escuro atrás do texto
              </Switch.Label>
            </Switch.Root>
          </VStack>
        )}
      </Box>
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
  onIniciarArraste: () => void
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
        step={1}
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

interface ControleSliderDecimalProps {
  rotulo: string
  valor: number
  max: number
  onIniciarArraste: () => void
  onChange: (valor: number) => void
}

function ControleSliderDecimal({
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

interface CardTrechoEditavelProps {
  indice: number
  trecho: TrechoVideo
  selecionado: boolean
  marcado: boolean
  modoSeparar: boolean
  podeRemover: boolean
  duracaoTotal: number
  onSelecionar: () => void
  onAlternarMarcacao: () => void
  onReproduzir: () => void
  onAlterarLimite: (campo: 'inicioSegundos' | 'fimSegundos', valor: number) => void
  onAtualizarDados: (alteracao: Partial<Pick<TrechoVideo, 'nomeArquivo' | 'dataCaptura'>>) => void
  onDuplicar: () => void
  podeSubir: boolean
  podeDescer: boolean
  onSubir: () => void
  onDescer: () => void
  onRemover: () => void
}

function CardTrechoEditavel({
  indice,
  trecho,
  selecionado,
  marcado,
  modoSeparar,
  podeRemover,
  duracaoTotal,
  onSelecionar,
  onAlternarMarcacao,
  onReproduzir,
  onAlterarLimite,
  onAtualizarDados,
  onDuplicar,
  podeSubir,
  podeDescer,
  onSubir,
  onDescer,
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
      borderColor={
        marcado ? 'cirqueira.red.500' : selecionado ? 'cirqueira.brand.500' : 'border.subtle'
      }
      bg={marcado ? 'cirqueira.red.500/8' : selecionado ? 'cirqueira.brand.500/8' : 'bg.canvas'}
      transition="border-color 0.15s ease"
      onClick={onSelecionar}
    >
      <VStack gap={2.5} align="stretch">
        <HStack justify="space-between">
          <HStack gap={2}>
            {podeRemover && (
              <Box
                as="button"
                w="18px"
                h="18px"
                borderRadius="md"
                borderWidth="1.5px"
                borderColor={marcado ? 'cirqueira.red.500' : 'border'}
                bg={marcado ? 'cirqueira.red.500' : 'transparent'}
                color="cirqueira.grey.0"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                title={marcado ? 'Desmarcar parte' : 'Marcar parte para apagar'}
                onClick={(evento) => {
                  evento.stopPropagation()
                  onAlternarMarcacao()
                }}
              >
                {marcado && <Check size={11} strokeWidth={3} />}
              </Box>
            )}
            <Badge
              size="xs"
              colorPalette={marcado ? 'red' : selecionado ? 'brand' : 'orange'}
              borderRadius="md"
            >
              Clipe #{indice + 1}
            </Badge>
            <Text fontSize="11px" fontFamily="mono" color="fg.subtle">
              {formatarTempoPreciso(duracaoTrecho)}
            </Text>
          </HStack>

          <HStack gap={0.5}>
            {podeSubir && (
              <IconButton
                aria-label="Mover trecho para cima"
                size="xs"
                variant="ghost"
                borderRadius="lg"
                title="Mover para cima"
                onClick={(evento) => {
                  evento.stopPropagation()
                  onSubir()
                }}
              >
                <ArrowUp size={12} />
              </IconButton>
            )}
            {podeDescer && (
              <IconButton
                aria-label="Mover trecho para baixo"
                size="xs"
                variant="ghost"
                borderRadius="lg"
                title="Mover para baixo"
                onClick={(evento) => {
                  evento.stopPropagation()
                  onDescer()
                }}
              >
                <ArrowDown size={12} />
              </IconButton>
            )}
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
