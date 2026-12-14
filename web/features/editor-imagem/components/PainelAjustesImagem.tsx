import {
  Box,
  Button,
  HStack,
  Image,
  SimpleGrid,
  Slider,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Eye, Palette, RotateCcw } from 'lucide-react'
import { type ReactNode, memo, useMemo, useState } from 'react'
import type {
  AjustesImagem,
  ChaveAjusteBooleano,
  ChaveAjusteNumerico,
  FonteMiniaturaAjustes,
} from '../types'
import {
  AJUSTES_PADRAO_IMAGEM,
  CORES_MOLDURA_IMAGEM,
  ESTILOS_IMAGEM,
  INTENSIDADE_ESTILO_MAXIMA,
  INTENSIDADE_ESTILO_MINIMA,
  LIMITES_AJUSTE,
  PASSO_INTENSIDADE_ESTILO,
  ajustesDoEstilo,
  estiloAtivoAtual,
  normalizarAjustesImagem,
  temAjustesAtivos,
} from '../utils/ajustesImagem'
import { gerarAmostraAjustes, obterAmostraPadrao } from '../utils/processamentoImagem'
import { SecaoMeusAjustes } from './SecaoMeusAjustes'
import { AmostraCor, SeletorCor } from './SeletorCor'

const ID_ESTILO_ORIGINAL = 'original'
const LADO_MINIATURA_ESTILO = 160
const LIMITE_MOLDURA_INICIAL = 4
const COMPRIMENTO_HEX = 7

interface ControleAjusteProps {
  rotulo: string
  valor: number
  minimo: number
  maximo: number
  padrao: number
  passo?: number
  sufixo?: string
  onPrevisualizar: (valor: number) => void
  onConfirmar: (valor: number) => void
}

function formatarValor(valor: number, minimo: number, sufixo: string): string {
  const sinal = minimo < 0 && valor > 0 ? '+' : ''
  return `${sinal}${valor}${sufixo}`
}

function ControleAjuste({
  rotulo,
  valor,
  minimo,
  maximo,
  padrao,
  passo = 1,
  sufixo = '',
  onPrevisualizar,
  onConfirmar,
}: ControleAjusteProps) {
  const [arrastando, setArrastando] = useState<number | null>(null)
  const exibido = arrastando ?? valor
  const alterado = exibido !== padrao

  return (
    <VStack gap={1} alignItems="stretch">
      <HStack justify="space-between">
        <Text
          fontSize="xs"
          color="fg.muted"
          cursor={alterado ? 'pointer' : 'default'}
          title={alterado ? 'Clique duas vezes para zerar' : undefined}
          onDoubleClick={() => {
            if (alterado) onConfirmar(padrao)
          }}
        >
          {rotulo}
        </Text>
        <Text
          fontSize="xs"
          fontFamily="mono"
          color={alterado ? 'cirqueira.brand.400' : 'fg.subtle'}
          fontWeight={alterado ? 'semibold' : 'normal'}
        >
          {formatarValor(exibido, minimo, sufixo)}
        </Text>
      </HStack>
      <Slider.Root
        size="sm"
        colorPalette="brand"
        min={minimo}
        max={maximo}
        step={passo}
        value={[exibido]}
        aria-label={[rotulo]}
        onValueChange={({ value }) => {
          const [proximo = exibido] = value
          setArrastando(proximo)
          onPrevisualizar(proximo)
        }}
        onValueChangeEnd={({ value }) => {
          const [final = exibido] = value
          setArrastando(null)
          onConfirmar(final)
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

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <VStack gap={3} alignItems="stretch">
      <Text fontSize="2xs" fontWeight="semibold" color="fg.subtle" textTransform="uppercase">
        {titulo}
      </Text>
      {children}
    </VStack>
  )
}

interface ItemSlider {
  chave: ChaveAjusteNumerico
  rotulo: string
  sufixo?: string
}

const SLIDERS_LUZ: ItemSlider[] = [
  { chave: 'exposicao', rotulo: 'Exposição' },
  { chave: 'brilho', rotulo: 'Brilho' },
  { chave: 'contraste', rotulo: 'Contraste' },
  { chave: 'realces', rotulo: 'Realces' },
  { chave: 'sombras', rotulo: 'Sombras' },
]

const SLIDERS_COR: ItemSlider[] = [
  { chave: 'saturacao', rotulo: 'Saturação' },
  { chave: 'temperatura', rotulo: 'Temperatura' },
  { chave: 'tonalidade', rotulo: 'Tonalidade' },
  { chave: 'matiz', rotulo: 'Matiz', sufixo: '°' },
]

const SLIDERS_DETALHES: ItemSlider[] = [
  { chave: 'nitidez', rotulo: 'Nitidez' },
  { chave: 'suavizarRuido', rotulo: 'Suavizar ruído' },
  { chave: 'desfoque', rotulo: 'Desfoque' },
]

const SLIDERS_EFEITOS: ItemSlider[] = [
  { chave: 'vinheta', rotulo: 'Vinheta' },
  { chave: 'desbotar', rotulo: 'Desbotar' },
  { chave: 'granulacao', rotulo: 'Granulação' },
]

const SWITCHES_EFEITOS: Array<{ chave: ChaveAjusteBooleano; rotulo: string }> = [
  { chave: 'pretoEBranco', rotulo: 'Preto e branco' },
  { chave: 'sepia', rotulo: 'Sépia' },
  { chave: 'inverterCores', rotulo: 'Negativo' },
]

export interface PainelAjustesImagemProps {
  ajustes: AjustesImagem
  fonteMiniatura: FonteMiniaturaAjustes | null
  modoTela: boolean
  coresRecentes: string[]
  onPrevisualizar: (parcial: Partial<AjustesImagem>) => void
  onAplicar: (parcial: Partial<AjustesImagem>) => void
  onRestaurar: () => void
  onComparar: (ativo: boolean) => void
  aviso?: ReactNode
}

export const PainelAjustesImagem = memo(function PainelAjustesImagem({
  ajustes,
  fonteMiniatura,
  modoTela,
  coresRecentes,
  onPrevisualizar,
  onAplicar,
  onRestaurar,
  onComparar,
  aviso,
}: PainelAjustesImagemProps) {
  const miniaturas = useMemo(() => {
    const fonte = fonteMiniatura ?? obterAmostraPadrao()
    return new Map(
      ESTILOS_IMAGEM.map((estilo) => [
        estilo.id,
        gerarAmostraAjustes(
          fonte,
          normalizarAjustesImagem(ajustesDoEstilo(estilo)),
          LADO_MINIATURA_ESTILO
        ),
      ])
    )
  }, [fonteMiniatura])

  const estiloAtual = estiloAtivoAtual(ajustes)
  const estiloComIntensidade =
    estiloAtual !== null && estiloAtual.id !== ID_ESTILO_ORIGINAL ? estiloAtual : null
  const estiloSelecionado = ESTILOS_IMAGEM.find((estilo) => estilo.id === estiloComIntensidade?.id)
  const algumAjuste = temAjustesAtivos(ajustes)

  function renderizarSlider({ chave, rotulo, sufixo }: ItemSlider) {
    const limite = LIMITES_AJUSTE[chave]
    return (
      <ControleAjuste
        key={chave}
        rotulo={rotulo}
        valor={ajustes[chave]}
        minimo={limite.minimo}
        maximo={limite.maximo}
        padrao={AJUSTES_PADRAO_IMAGEM[chave]}
        sufixo={sufixo}
        onPrevisualizar={(valor) => onPrevisualizar({ [chave]: valor })}
        onConfirmar={(valor) => onAplicar({ [chave]: valor })}
      />
    )
  }

  return (
    <VStack gap={5} alignItems="stretch">
      <HStack
        gap={2}
        position="sticky"
        top={0}
        zIndex={1}
        mx={-4}
        mt={-4}
        px={4}
        py={3}
        bg="bg.panel"
        borderBottomWidth="1px"
        borderColor="border.subtle"
      >
        <Button
          flex="1"
          size="xs"
          variant="outline"
          borderRadius="lg"
          disabled={!algumAjuste}
          title="Segure para ver a imagem sem os ajustes"
          onPointerDown={() => onComparar(true)}
          onPointerUp={() => onComparar(false)}
          onPointerLeave={() => onComparar(false)}
          onPointerCancel={() => onComparar(false)}
        >
          <Eye size={14} />
          Segure p/ comparar
        </Button>
        <Button
          size="xs"
          variant="ghost"
          borderRadius="lg"
          disabled={!algumAjuste}
          onClick={onRestaurar}
        >
          <RotateCcw size={14} />
          Restaurar
        </Button>
      </HStack>

      {aviso}

      <SecaoMeusAjustes ajustes={ajustes} fonteMiniatura={fonteMiniatura} onAplicar={onAplicar} />

      {modoTela && (
        <Text fontSize="xs" color="fg.subtle" lineHeight="1.5">
          Na tela em branco, cor e detalhes valem para as imagens coladas. Vinheta, granulação,
          opacidade e moldura valem para a tela toda.
        </Text>
      )}

      <Secao titulo="Estilos prontos">
        {estiloComIntensidade && (
          <Box
            p={3}
            borderRadius="xl"
            bg="cirqueira.brand.500/8"
            borderWidth="1px"
            borderColor="cirqueira.brand.500/30"
          >
            <ControleAjuste
              rotulo={`Intensidade · ${estiloSelecionado?.rotulo ?? ''}`}
              valor={estiloComIntensidade.intensidade}
              minimo={INTENSIDADE_ESTILO_MINIMA}
              maximo={INTENSIDADE_ESTILO_MAXIMA}
              padrao={INTENSIDADE_ESTILO_MAXIMA}
              passo={PASSO_INTENSIDADE_ESTILO}
              sufixo="%"
              onPrevisualizar={(valor) => {
                if (estiloSelecionado) onPrevisualizar(ajustesDoEstilo(estiloSelecionado, valor))
              }}
              onConfirmar={(valor) => {
                if (estiloSelecionado) onAplicar(ajustesDoEstilo(estiloSelecionado, valor))
              }}
            />
          </Box>
        )}

        {estiloAtual === null && (
          <HStack
            gap={2}
            p={2.5}
            borderRadius="lg"
            bg="bg.canvas"
            borderWidth="1px"
            borderColor="border.subtle"
          >
            <Palette size={13} />
            <Text fontSize="11px" color="fg.muted" lineHeight="1.4">
              Ajuste personalizado. Escolha um estilo para recomeçar a partir dele.
            </Text>
          </HStack>
        )}

        <SimpleGrid columns={3} gap={2}>
          {ESTILOS_IMAGEM.map((estilo) => {
            const ativo = estiloAtual?.id === estilo.id
            const miniatura = miniaturas.get(estilo.id)
            return (
              <Box
                key={estilo.id}
                as="button"
                borderRadius="lg"
                overflow="hidden"
                borderWidth="1.5px"
                borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
                bg="bg.canvas"
                cursor="pointer"
                transition="border-color 0.14s ease"
                _hover={{ borderColor: ativo ? 'cirqueira.brand.500' : 'border' }}
                aria-pressed={ativo}
                onClick={() => onAplicar(ajustesDoEstilo(estilo))}
              >
                <Box h="52px" bg="bg.muted" overflow="hidden">
                  {miniatura && (
                    <Image src={miniatura} alt="" w="full" h="full" objectFit="cover" />
                  )}
                </Box>
                <HStack px={1.5} py={1} justify="space-between" gap={1}>
                  <Text
                    fontSize="10px"
                    truncate
                    fontWeight={ativo ? 'semibold' : 'medium'}
                    color={ativo ? 'cirqueira.brand.400' : 'fg'}
                  >
                    {estilo.rotulo}
                  </Text>
                  {ativo && estiloAtual && estiloAtual.intensidade < INTENSIDADE_ESTILO_MAXIMA && (
                    <Text fontSize="9px" fontFamily="mono" color="cirqueira.brand.400">
                      {estiloAtual.intensidade}%
                    </Text>
                  )}
                </HStack>
              </Box>
            )
          })}
        </SimpleGrid>
      </Secao>

      <Secao titulo="Luz">{SLIDERS_LUZ.map(renderizarSlider)}</Secao>
      <Secao titulo="Cor">{SLIDERS_COR.map(renderizarSlider)}</Secao>
      <Secao titulo="Detalhes">{SLIDERS_DETALHES.map(renderizarSlider)}</Secao>

      <Secao titulo="Efeitos">
        {SLIDERS_EFEITOS.map(renderizarSlider)}
        <VStack gap={2} alignItems="stretch">
          {SWITCHES_EFEITOS.map(({ chave, rotulo }) => (
            <Switch.Root
              key={chave}
              size="sm"
              colorPalette="brand"
              checked={ajustes[chave]}
              onCheckedChange={({ checked }) => onAplicar({ [chave]: checked })}
            >
              <Switch.HiddenInput />
              <Switch.Control />
              <Switch.Label fontSize="xs" color="fg.muted">
                {rotulo}
              </Switch.Label>
            </Switch.Root>
          ))}
        </VStack>
      </Secao>

      <Secao titulo="Imagem">
        {renderizarSlider({ chave: 'opacidade', rotulo: 'Opacidade', sufixo: '%' })}
      </Secao>

      <Secao titulo="Moldura">
        {renderizarSlider({ chave: 'molduraEspessura', rotulo: 'Espessura' })}
        <HStack gap={2} flexWrap="wrap">
          {CORES_MOLDURA_IMAGEM.map((cor) => (
            <AmostraCor
              key={cor.hex}
              cor={cor.hex}
              ativa={ajustes.molduraCor === cor.hex}
              onClick={() =>
                onAplicar({
                  molduraCor: cor.hex,
                  molduraEspessura: ajustes.molduraEspessura || LIMITE_MOLDURA_INICIAL,
                })
              }
            />
          ))}
          <SeletorCor
            valor={ajustes.molduraCor}
            rotulo="Cor da moldura"
            coresRecentes={coresRecentes}
            onConfirmar={(cor) =>
              onAplicar({
                molduraCor: cor.slice(0, COMPRIMENTO_HEX).toUpperCase(),
                molduraEspessura: ajustes.molduraEspessura || LIMITE_MOLDURA_INICIAL,
              })
            }
          />
        </HStack>
      </Secao>
    </VStack>
  )
})
