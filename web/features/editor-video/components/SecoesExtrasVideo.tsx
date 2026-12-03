import { Box, Button, HStack, Input, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import {
  CalendarClock,
  Clapperboard,
  Frame,
  Info,
  Scissors,
  SlidersVertical,
  Wand2,
} from 'lucide-react'
import { memo, useState } from 'react'
import type { AjustesVideo } from '../types'
import {
  CORES_MOLDURA_VIDEO,
  GANHO_EQUALIZADOR_MAXIMO_DB,
  MOLDURA_ESPESSURA_MAXIMA,
  OPCOES_CARIMBO_DATA_VIDEO,
  OPCOES_ENQUADRAMENTO_VIDEO,
  OPCOES_POSICAO_CARIMBO_VIDEO,
  PARTES_RAPIDAS_SEGUNDOS,
} from '../utils/filtrosVideo'
import { ControleSlider, ControleSwitch, TituloSecaoVideo } from './ControlesAjusteVideo'

type AtualizarAjuste = <K extends keyof AjustesVideo>(
  chave: K,
  valor: AjustesVideo[K],
  salvarNoHistorico?: boolean
) => void

interface SecaoAjustesProps {
  ajustes: AjustesVideo
  onRegistrarHistorico: () => void
  onAtualizarAjuste: AtualizarAjuste
}

const SEGUNDOS_MINIMOS_PARTE = 2
const SEGUNDOS_MAXIMOS_PARTE = 3600

function AvisoSoNaExportacao({ texto }: { texto: string }) {
  return (
    <HStack
      gap={2}
      align="start"
      p={2.5}
      borderRadius="lg"
      bg="cirqueira.blue.500/10"
      color="cirqueira.blue.400"
    >
      <Box pt="1px" flexShrink={0}>
        <Info size={13} />
      </Box>
      <Text fontSize="11px" lineHeight="1.5">
        {texto}
      </Text>
    </HStack>
  )
}

function BotaoOpcao({
  ativo,
  rotulo,
  detalhe,
  onClick,
}: {
  ativo: boolean
  rotulo: string
  detalhe?: string
  onClick: () => void
}) {
  return (
    <Box
      as="button"
      p={2.5}
      borderRadius="xl"
      borderWidth="1.5px"
      textAlign="left"
      cursor="pointer"
      borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
      bg={ativo ? 'cirqueira.brand.500/10' : 'bg.canvas'}
      transition="all 0.14s ease"
      _hover={{ borderColor: ativo ? 'cirqueira.brand.500' : 'border' }}
      onClick={onClick}
    >
      <Text fontSize="xs" fontWeight="bold" color={ativo ? 'cirqueira.brand.400' : 'fg'}>
        {rotulo}
      </Text>
      {detalhe && (
        <Text fontSize="10px" color="fg.subtle" lineHeight="1.35" mt={0.5}>
          {detalhe}
        </Text>
      )}
    </Box>
  )
}

export const SecaoTomCorVideo = memo(function SecaoTomCorVideo({
  ajustes,
  onRegistrarHistorico,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  return (
    <VStack gap={3.5} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <TituloSecaoVideo
        titulo="Tom da imagem"
        detalhe="Temperatura esquenta (laranja) ou esfria (azul). Tonalidade corrige verde ou magenta."
      />
      <ControleSlider
        rotulo="Temperatura"
        valor={ajustes.temperatura}
        min={-100}
        max={100}
        padrao={0}
        onIniciarArraste={onRegistrarHistorico}
        onChange={(valor) => onAtualizarAjuste('temperatura', valor)}
      />
      <ControleSlider
        rotulo="Tonalidade"
        valor={ajustes.tonalidade}
        min={-100}
        max={100}
        padrao={0}
        onIniciarArraste={onRegistrarHistorico}
        onChange={(valor) => onAtualizarAjuste('tonalidade', valor)}
      />
    </VStack>
  )
})

export const AbaEfeitosVideo = memo(function AbaEfeitosVideo({
  ajustes,
  onRegistrarHistorico,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  return (
    <VStack gap={5} align="stretch">
      <VStack gap={3.5} align="stretch">
        <HStack gap={1.5}>
          <Clapperboard size={13} />
          <Text fontSize="xs" fontWeight="semibold" color="fg">
            Visual de filme
          </Text>
        </HStack>
        <ControleSlider
          rotulo="Desbotar"
          valor={ajustes.desbotar}
          min={0}
          max={100}
          padrao={0}
          sufixo="%"
          onIniciarArraste={onRegistrarHistorico}
          onChange={(valor) => onAtualizarAjuste('desbotar', valor)}
        />
        <ControleSlider
          rotulo="Granulação"
          valor={ajustes.granulacao}
          min={0}
          max={100}
          padrao={0}
          sufixo="%"
          onIniciarArraste={onRegistrarHistorico}
          onChange={(valor) => onAtualizarAjuste('granulacao', valor)}
        />
        <ControleSlider
          rotulo="Linhas de TV"
          valor={ajustes.linhasTv}
          min={0}
          max={100}
          padrao={0}
          sufixo="%"
          onIniciarArraste={onRegistrarHistorico}
          onChange={(valor) => onAtualizarAjuste('linhasTv', valor)}
        />
        <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
          Desbotar clareia os pretos, como em foto antiga. Granulação e linhas dão cara de filme ou
          fita VHS.
        </Text>
        <ControleSwitch
          rotulo="Negativo"
          detalhe="Inverte todas as cores, como o negativo de um filme fotográfico."
          ligado={ajustes.inverterCores}
          onAlternar={(ligado) => onAtualizarAjuste('inverterCores', ligado, true)}
        />
      </VStack>

      <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
        <HStack gap={1.5}>
          <Wand2 size={13} />
          <Text fontSize="xs" fontWeight="semibold" color="fg">
            Correção
          </Text>
        </HStack>
        <ControleSwitch
          rotulo="Estabilizar imagem"
          detalhe="Suaviza tremidas de vídeo feito na mão. Corta um pouco das bordas."
          ligado={ajustes.estabilizar}
          onAlternar={(ligado) => onAtualizarAjuste('estabilizar', ligado, true)}
        />
        {ajustes.estabilizar && (
          <AvisoSoNaExportacao texto="Aplicado só no vídeo final, por isso não aparece na prévia. A exportação fica mais demorada." />
        )}
      </VStack>
    </VStack>
  )
})

export const SecaoEnquadramentoVideo = memo(function SecaoEnquadramentoVideo({
  ajustes,
  onRegistrarHistorico,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  if (ajustes.proporcao === 'original') return null

  return (
    <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <TituloSecaoVideo
        titulo="Como encaixar"
        detalhe="Escolha entre cortar as bordas ou mostrar o vídeo inteiro."
      />
      <SimpleGrid columns={3} gap={1.5}>
        {OPCOES_ENQUADRAMENTO_VIDEO.map((opcao) => (
          <BotaoOpcao
            key={opcao.valor}
            ativo={ajustes.enquadramento === opcao.valor}
            rotulo={opcao.rotulo}
            detalhe={opcao.detalhe}
            onClick={() => onAtualizarAjuste('enquadramento', opcao.valor, true)}
          />
        ))}
      </SimpleGrid>

      {ajustes.enquadramento === 'desfocado' && (
        <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
          Na prévia o fundo atualiza a cada meio segundo. No vídeo final ele acompanha cada quadro.
        </Text>
      )}

      {ajustes.enquadramento === 'preencher' && (
        <VStack gap={3} align="stretch">
          <Text fontSize="11px" color="fg.subtle">
            Escolha qual parte da imagem fica visível no corte.
          </Text>
          <ControleSlider
            rotulo="Posição horizontal"
            valor={ajustes.posicaoCorteX}
            min={-100}
            max={100}
            padrao={0}
            onIniciarArraste={onRegistrarHistorico}
            onChange={(valor) => onAtualizarAjuste('posicaoCorteX', valor)}
          />
          <ControleSlider
            rotulo="Posição vertical"
            valor={ajustes.posicaoCorteY}
            min={-100}
            max={100}
            padrao={0}
            onIniciarArraste={onRegistrarHistorico}
            onChange={(valor) => onAtualizarAjuste('posicaoCorteY', valor)}
          />
        </VStack>
      )}
    </VStack>
  )
})

export const SecaoMolduraVideo = memo(function SecaoMolduraVideo({
  ajustes,
  onRegistrarHistorico,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  return (
    <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <HStack gap={1.5}>
        <Frame size={13} />
        <Text fontSize="xs" fontWeight="semibold" color="fg">
          Moldura
        </Text>
      </HStack>
      <ControleSlider
        rotulo="Espessura"
        valor={ajustes.molduraEspessura}
        min={0}
        max={MOLDURA_ESPESSURA_MAXIMA}
        padrao={0}
        onIniciarArraste={onRegistrarHistorico}
        onChange={(valor) => onAtualizarAjuste('molduraEspessura', valor)}
      />
      {ajustes.molduraEspessura > 0 && (
        <SimpleGrid columns={6} gap={2}>
          {CORES_MOLDURA_VIDEO.map((cor) => {
            const ativa = ajustes.molduraCor.toUpperCase() === cor.hex
            return (
              <Box
                key={cor.hex}
                as="button"
                h="26px"
                borderRadius="lg"
                borderWidth="2px"
                borderColor={ativa ? 'cirqueira.brand.400' : 'border.subtle'}
                cursor="pointer"
                title={cor.rotulo}
                style={{ backgroundColor: cor.hex }}
                onClick={() => onAtualizarAjuste('molduraCor', cor.hex, true)}
              />
            )
          })}
        </SimpleGrid>
      )}
      <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
        Borda colorida em volta da imagem, por cima das beiradas do vídeo.
      </Text>
    </VStack>
  )
})

export const SecaoEqualizadorVideo = memo(function SecaoEqualizadorVideo({
  ajustes,
  onRegistrarHistorico,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  const alterado = ajustes.graves !== 0 || ajustes.agudos !== 0

  return (
    <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <HStack gap={1.5}>
        <SlidersVertical size={13} />
        <Text fontSize="xs" fontWeight="semibold" color="fg">
          Equalizador
        </Text>
      </HStack>
      <ControleSlider
        rotulo="Graves"
        valor={ajustes.graves}
        min={-GANHO_EQUALIZADOR_MAXIMO_DB}
        max={GANHO_EQUALIZADOR_MAXIMO_DB}
        padrao={0}
        sufixo=" dB"
        onIniciarArraste={onRegistrarHistorico}
        onChange={(valor) => onAtualizarAjuste('graves', valor)}
      />
      <ControleSlider
        rotulo="Agudos"
        valor={ajustes.agudos}
        min={-GANHO_EQUALIZADOR_MAXIMO_DB}
        max={GANHO_EQUALIZADOR_MAXIMO_DB}
        padrao={0}
        sufixo=" dB"
        onIniciarArraste={onRegistrarHistorico}
        onChange={(valor) => onAtualizarAjuste('agudos', valor)}
      />
      <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
        Mais graves deixam batidas e motores encorpados. Mais agudos deixam vozes mais claras.
      </Text>
      {alterado && (
        <AvisoSoNaExportacao texto="O equalizador é aplicado no vídeo final. A prévia continua com o som original." />
      )}
    </VStack>
  )
})

export const SecaoAudioInteligenteVideo = memo(function SecaoAudioInteligenteVideo({
  ajustes,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  const algumLigado = ajustes.normalizarVolume || ajustes.reduzirRuido || ajustes.realcarVoz

  return (
    <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <TituloSecaoVideo titulo="Melhorar o som" />
      <ControleSwitch
        rotulo="Normalizar volume"
        detalhe="Deixa o volume no padrão das redes, sem partes muito baixas ou estourando."
        ligado={ajustes.normalizarVolume}
        onAlternar={(ligado) => onAtualizarAjuste('normalizarVolume', ligado, true)}
      />
      <ControleSwitch
        rotulo="Reduzir ruído"
        detalhe="Tira chiado constante, vento fraco e zumbido de fundo."
        ligado={ajustes.reduzirRuido}
        onAlternar={(ligado) => onAtualizarAjuste('reduzirRuido', ligado, true)}
      />
      <ControleSwitch
        rotulo="Realçar voz"
        detalhe="Corta graves e agudos extremos e equilibra a fala."
        ligado={ajustes.realcarVoz}
        onAlternar={(ligado) => onAtualizarAjuste('realcarVoz', ligado, true)}
      />
      {algumLigado && (
        <AvisoSoNaExportacao texto="Esses tratamentos são aplicados no vídeo final. A prévia continua com o som original." />
      )}
    </VStack>
  )
})

export const SecaoCarimboVideo = memo(function SecaoCarimboVideo({
  ajustes,
  onAtualizarAjuste,
}: SecaoAjustesProps) {
  return (
    <VStack gap={3} align="stretch" pt={2} borderTopWidth="1px" borderColor="border.subtle">
      <HStack gap={1.5}>
        <CalendarClock size={13} />
        <Text fontSize="xs" fontWeight="semibold" color="fg">
          Carimbo de data
        </Text>
      </HStack>
      <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
        Data em laranja no canto, como nas câmeras antigas. Usa a data escolhida ao exportar; no
        modo Picotar, cada clipe usa a própria data.
      </Text>
      <SimpleGrid columns={3} gap={1.5}>
        {OPCOES_CARIMBO_DATA_VIDEO.map((opcao) => (
          <Button
            key={opcao.valor}
            size="xs"
            variant={ajustes.carimboData === opcao.valor ? 'solid' : 'outline'}
            colorPalette={ajustes.carimboData === opcao.valor ? 'brand' : undefined}
            borderRadius="lg"
            onClick={() => onAtualizarAjuste('carimboData', opcao.valor, true)}
          >
            {opcao.rotulo}
          </Button>
        ))}
      </SimpleGrid>
      {ajustes.carimboData !== 'nenhum' && (
        <SimpleGrid columns={2} gap={1.5}>
          {OPCOES_POSICAO_CARIMBO_VIDEO.map((opcao) => (
            <Button
              key={opcao.valor}
              size="xs"
              variant={ajustes.posicaoCarimbo === opcao.valor ? 'subtle' : 'ghost'}
              colorPalette={ajustes.posicaoCarimbo === opcao.valor ? 'brand' : undefined}
              borderRadius="lg"
              onClick={() => onAtualizarAjuste('posicaoCarimbo', opcao.valor, true)}
            >
              {opcao.rotulo}
            </Button>
          ))}
        </SimpleGrid>
      )}
    </VStack>
  )
})

export interface SecaoDividirPartesVideoProps {
  onDividir: (segundos: number) => void
}

export const SecaoDividirPartesVideo = memo(function SecaoDividirPartesVideo({
  onDividir,
}: SecaoDividirPartesVideoProps) {
  const [personalizado, setPersonalizado] = useState('')
  const segundos = Number(personalizado)
  const personalizadoValido =
    Number.isFinite(segundos) &&
    segundos >= SEGUNDOS_MINIMOS_PARTE &&
    segundos <= SEGUNDOS_MAXIMOS_PARTE

  return (
    <VStack
      gap={2.5}
      align="stretch"
      p={3}
      borderRadius="xl"
      bg="bg.canvas"
      borderWidth="1px"
      borderColor="border.subtle"
    >
      <HStack gap={1.5}>
        <Scissors size={13} />
        <Text fontSize="xs" fontWeight="semibold" color="fg">
          Dividir em partes iguais
        </Text>
      </HStack>
      <Text fontSize="11px" color="fg.subtle" lineHeight="1.4">
        Corta os trechos atuais em pedaços do tamanho escolhido. Útil para Status e Stories, que
        limitam a duração de cada vídeo.
      </Text>
      <SimpleGrid columns={4} gap={1.5}>
        {PARTES_RAPIDAS_SEGUNDOS.map((valor) => (
          <Button
            key={valor}
            size="xs"
            variant="outline"
            borderRadius="lg"
            fontFamily="mono"
            onClick={() => onDividir(valor)}
          >
            {valor}s
          </Button>
        ))}
      </SimpleGrid>
      <HStack gap={1.5}>
        <Input
          size="xs"
          borderRadius="lg"
          type="number"
          min={SEGUNDOS_MINIMOS_PARTE}
          max={SEGUNDOS_MAXIMOS_PARTE}
          placeholder="Outro tempo (segundos)"
          value={personalizado}
          onChange={(evento) => setPersonalizado(evento.target.value)}
        />
        <Button
          size="xs"
          colorPalette="brand"
          borderRadius="lg"
          disabled={!personalizadoValido}
          onClick={() => onDividir(segundos)}
        >
          Dividir
        </Button>
      </HStack>
    </VStack>
  )
})
