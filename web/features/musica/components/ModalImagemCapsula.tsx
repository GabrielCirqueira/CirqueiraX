import { addToast } from '@/shared/components/ui/toaster'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import {
  Box,
  Button,
  Center,
  Dialog,
  Grid,
  HStack,
  Input,
  Menu,
  Portal,
  SimpleGrid,
  Spinner,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import { useMutation } from '@tanstack/react-query'
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  ImageIcon,
  Instagram,
  MessageCircle,
  Palette,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react'
import { type ReactNode, memo, useCallback, useDeferredValue, useRef, useState } from 'react'
import { useCapsulasMusica, useFonteMusica, usePreviaImagemCapsula } from '../hooks'
import type { CapsulaMensal, FonteMusica } from '../types'
import {
  type ConteudoImagemCapsula,
  type CoresPersonalizadasCapsula,
  ESCALA_PREVIA_IMAGEM_CAPSULA,
  FONTES_IMAGEM_CAPSULA,
  FORMATOS_IMAGEM_CAPSULA,
  type FormatoArquivoImagemCapsula,
  type FormatoTempoImagemCapsula,
  type ImagensCarregadasCapsula,
  type LimiteItensImagemCapsula,
  MODELOS_IMAGEM_CAPSULA,
  OPCOES_CANTOS_IMAGEM_CAPSULA,
  OPCOES_CONTEUDO_IMAGEM_CAPSULA,
  OPCOES_FORMATO_ARQUIVO_CAPSULA,
  OPCOES_FORMATO_TEMPO_CAPSULA,
  OPCOES_FUNDO_IMAGEM_CAPSULA,
  OPCOES_LIMITE_ITENS_CAPSULA,
  OPCOES_TIPOGRAFIA_IMAGEM_CAPSULA,
  type OpcoesImagemCapsula,
  PREDEFINICOES_RELATORIO_CAPSULA,
  TAMANHO_MAXIMO_SUBTITULO_CAPSULA,
  TAMANHO_MAXIMO_TITULO_CAPSULA,
  TEMAS_IMAGEM_CAPSULA,
  abrirCompartilhamentoWhatsapp,
  atribuicaoFonteMusica,
  baixarBlobImagem,
  buscarFormatoImagemCapsula,
  buscarInfoFormatoArquivoCapsula,
  compartilharImagem,
  copiarImagemParaAreaTransferencia,
  desenharCapsulaEmCanvas,
  exportarBlobImagemCapsula,
  montarTemaPersonalizado,
  montarTextoResumoCapsula,
  nomeArquivoImagemCapsula,
  opcoesPadraoImagemCapsula,
  podeCompartilharArquivoNativo,
} from '../utils'

type AbaPersonalizacaoCapsula = 'filtros' | 'visual' | 'formato'

const LARGURA_DESKTOP = '(min-width: 768px)'
const CHAVE_PREFERENCIAS = 'cirqueirax:musica:imagem-capsula'
const ATRASO_SALVAR_PREFERENCIAS_MS = 250
const NOMES_CORES: { chave: keyof CoresPersonalizadasCapsula; rotulo: string }[] = [
  { chave: 'fundo', rotulo: 'Fundo' },
  { chave: 'fundoDois', rotulo: 'Fundo 2' },
  { chave: 'destaque', rotulo: 'Destaque' },
  { chave: 'texto', rotulo: 'Texto' },
]
const OPCOES_QUALIDADE: { id: 1 | 2; nome: string }[] = [
  { id: 1, nome: 'Normal' },
  { id: 2, nome: 'Alta (2×)' },
]
const ABAS_PERSONALIZACAO: {
  id: AbaPersonalizacaoCapsula
  rotulo: string
  icone: typeof SlidersHorizontal
}[] = [
  { id: 'filtros', rotulo: 'Filtros', icone: SlidersHorizontal },
  { id: 'visual', rotulo: 'Visual', icone: Palette },
  { id: 'formato', rotulo: 'Tamanho', icone: Type },
]

let temporizadorSalvarPreferencias: number | null = null

function ehConteudoValido(valor: unknown): valor is ConteudoImagemCapsula {
  return valor === 'ambos' || valor === 'musicas' || valor === 'artistas'
}

function ehFormatoTempoValido(valor: unknown): valor is FormatoTempoImagemCapsula {
  return valor === 'padrao' || valor === 'horas' || valor === 'minutos'
}

function ehFormatoArquivoValido(valor: unknown): valor is FormatoArquivoImagemCapsula {
  return valor === 'png' || valor === 'jpeg' || valor === 'webp'
}

function ehLimiteItensValido(valor: unknown): valor is LimiteItensImagemCapsula {
  return valor === 3 || valor === 5 || valor === 8 || valor === 10
}

function carregarPreferencias(fonte: FonteMusica): OpcoesImagemCapsula {
  const padrao = opcoesPadraoImagemCapsula(fonte)
  try {
    const salvo = JSON.parse(window.localStorage.getItem(CHAVE_PREFERENCIAS) ?? '{}')
    const mesclado: OpcoesImagemCapsula = {
      ...padrao,
      ...salvo,
      fonte,
      cores: { ...padrao.cores, ...(salvo.cores ?? {}) },
    }
    const modeloValido = MODELOS_IMAGEM_CAPSULA.some((modelo) => modelo.id === mesclado.modelo)
    return {
      ...mesclado,
      modelo: modeloValido ? mesclado.modelo : padrao.modelo,
      qualidade: mesclado.qualidade === 2 ? 2 : 1,
      titulo: typeof mesclado.titulo === 'string' ? mesclado.titulo : padrao.titulo,
      subtitulo: typeof mesclado.subtitulo === 'string' ? mesclado.subtitulo : padrao.subtitulo,
      conteudo: ehConteudoValido(mesclado.conteudo) ? mesclado.conteudo : padrao.conteudo,
      formatoTempo: ehFormatoTempoValido(mesclado.formatoTempo)
        ? mesclado.formatoTempo
        : padrao.formatoTempo,
      formatoArquivo: ehFormatoArquivoValido(mesclado.formatoArquivo)
        ? mesclado.formatoArquivo
        : padrao.formatoArquivo,
      limiteItens: ehLimiteItensValido(mesclado.limiteItens)
        ? mesclado.limiteItens
        : padrao.limiteItens,
      mostrarStreams:
        typeof mesclado.mostrarStreams === 'boolean'
          ? mesclado.mostrarStreams
          : padrao.mostrarStreams,
      mostrarMinutos:
        typeof mesclado.mostrarMinutos === 'boolean'
          ? mesclado.mostrarMinutos
          : padrao.mostrarMinutos,
      mostrarFaixasDistintas:
        typeof mesclado.mostrarFaixasDistintas === 'boolean'
          ? mesclado.mostrarFaixasDistintas
          : padrao.mostrarFaixasDistintas,
      mostrarCapas:
        typeof mesclado.mostrarCapas === 'boolean' ? mesclado.mostrarCapas : padrao.mostrarCapas,
      mostrarPosicoes:
        typeof mesclado.mostrarPosicoes === 'boolean'
          ? mesclado.mostrarPosicoes
          : padrao.mostrarPosicoes,
      mostrarPeriodo:
        typeof mesclado.mostrarPeriodo === 'boolean'
          ? mesclado.mostrarPeriodo
          : padrao.mostrarPeriodo,
      mostrarFonteRodape:
        typeof mesclado.mostrarFonteRodape === 'boolean'
          ? mesclado.mostrarFonteRodape
          : padrao.mostrarFonteRodape,
    }
  } catch {
    return padrao
  }
}

function salvarPreferencias(opcoes: OpcoesImagemCapsula) {
  if (temporizadorSalvarPreferencias !== null) {
    window.clearTimeout(temporizadorSalvarPreferencias)
  }
  temporizadorSalvarPreferencias = window.setTimeout(() => {
    temporizadorSalvarPreferencias = null
    try {
      const { fonte: _fonte, ...resto } = opcoes
      window.localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(resto))
    } catch {
      return
    }
  }, ATRASO_SALVAR_PREFERENCIAS_MS)
}

export interface BotaoImagemCapsulaProps {
  ano: number | null
  mes: number | null
}

export const BotaoImagemCapsula = memo(function BotaoImagemCapsula({
  ano,
  mes,
}: BotaoImagemCapsulaProps) {
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <Button
        size="sm"
        h="36px"
        px={3}
        borderRadius="full"
        bg="cirqueira.musica.verde"
        color="cirqueira.musica.fundo"
        _hover={{ opacity: 0.9 }}
        onClick={() => setAberto(true)}
        disabled={ano === null || mes === null}
      >
        <ImageIcon size={14} />
        <Text as="span" fontSize="xs" fontWeight="bold">
          Gerar imagem
        </Text>
      </Button>
      {aberto && ano !== null && mes !== null && (
        <ModalImagemCapsula ano={ano} mes={mes} onFechar={() => setAberto(false)} />
      )}
    </>
  )
})

interface PreviaCanvasCapsulaProps {
  capsula: CapsulaMensal
  imagensCarregadas: ImagensCarregadasCapsula
  opcoes: OpcoesImagemCapsula
  largura: number
  altura: number
  carregando: boolean
}

const PreviaCanvasCapsula = memo(function PreviaCanvasCapsula({
  capsula,
  imagensCarregadas,
  opcoes,
  largura,
  altura,
  carregando,
}: PreviaCanvasCapsulaProps) {
  const framePendenteRef = useRef<number | null>(null)

  const atribuirCanvas = useCallback(
    (elemento: Element | null) => {
      if (framePendenteRef.current !== null) {
        window.cancelAnimationFrame(framePendenteRef.current)
        framePendenteRef.current = null
      }
      if (!(elemento instanceof HTMLCanvasElement)) return
      framePendenteRef.current = window.requestAnimationFrame(() => {
        framePendenteRef.current = null
        desenharCapsulaEmCanvas(
          elemento,
          capsula,
          imagensCarregadas,
          opcoes,
          ESCALA_PREVIA_IMAGEM_CAPSULA
        )
      })
    },
    [capsula, imagensCarregadas, opcoes]
  )

  return (
    <Box
      as="canvas"
      ref={atribuirCanvas}
      aria-label="Prévia da Cápsula Sonora"
      maxW="full"
      maxH={{ base: '50dvh', md: '62vh' }}
      w="auto"
      h="auto"
      style={{ aspectRatio: `${largura} / ${altura}` }}
      borderRadius="6px"
      opacity={carregando ? 0.5 : 1}
      transition="opacity 0.15s ease"
      display="block"
    />
  )
})

interface ModalImagemCapsulaProps {
  ano: number
  mes: number
  onFechar: () => void
}

function ModalImagemCapsula({
  ano: anoInicial,
  mes: mesInicial,
  onFechar,
}: ModalImagemCapsulaProps) {
  const { fonte } = useFonteMusica()
  const [periodo, setPeriodo] = useState({ ano: anoInicial, mes: mesInicial })
  const [opcoes, setOpcoes] = useState<OpcoesImagemCapsula>(() => carregarPreferencias(fonte))
  const [abaAtiva, setAbaAtiva] = useState<AbaPersonalizacaoCapsula>('filtros')
  const [imagemCopiada, setImagemCopiada] = useState(false)
  const opcoesPrevia = useDeferredValue(opcoes)
  const isDesktop = useMediaQuery(LARGURA_DESKTOP)
  const { ano, mes } = periodo
  const { capsula, imagensCarregadas, carregando, erro, semDados } = usePreviaImagemCapsula(
    ano,
    mes,
    opcoesPrevia.fonte,
    opcoesPrevia.conteudo,
    true
  )
  const formato = buscarFormatoImagemCapsula(opcoes.formato)
  const infoArquivo = buscarInfoFormatoArquivoCapsula(opcoes.formatoArquivo)
  const temaPersonalizado = montarTemaPersonalizado(opcoes.cores)
  const suportaCompartilhamentoNativo = podeCompartilharArquivoNativo()
  const prontoParaExportar = Boolean(capsula && imagensCarregadas) && !carregando

  function alterar(parcial: Partial<OpcoesImagemCapsula>) {
    setOpcoes((anteriores) => {
      const novas = { ...anteriores, ...parcial }
      salvarPreferencias(novas)
      return novas
    })
  }

  function alterarCor(chave: keyof CoresPersonalizadasCapsula, valor: string) {
    alterar({ tema: 'personalizado', cores: { ...opcoes.cores, [chave]: valor } })
  }

  function restaurarPadrao() {
    const padrao = opcoesPadraoImagemCapsula(opcoes.fonte)
    salvarPreferencias(padrao)
    setOpcoes(padrao)
  }

  const baixar = useMutation({
    mutationFn: async (formatoEscolhido: FormatoArquivoImagemCapsula) => {
      if (!capsula || !imagensCarregadas) return
      const blob = await exportarBlobImagemCapsula(
        capsula,
        imagensCarregadas,
        opcoes,
        formatoEscolhido
      )
      const arquivo = nomeArquivoImagemCapsula(ano, mes, opcoes, formatoEscolhido)
      baixarBlobImagem(blob, arquivo)
      return buscarInfoFormatoArquivoCapsula(formatoEscolhido).nome
    },
    onSuccess: (nomeFormato) => {
      if (!nomeFormato) return
      addToast({
        title: `Imagem baixada em ${nomeFormato}`,
        type: 'success',
      })
    },
    onError: () => {
      addToast({
        title: 'Não foi possível exportar a imagem',
        type: 'error',
      })
    },
  })

  const copiarImagem = useMutation({
    mutationFn: async () => {
      if (!capsula || !imagensCarregadas) return false
      const blob = await exportarBlobImagemCapsula(capsula, imagensCarregadas, opcoes, 'png')
      return copiarImagemParaAreaTransferencia(blob)
    },
    onSuccess: (copiou) => {
      if (!copiou) {
        addToast({
          title: 'Seu navegador não permite copiar imagens diretamente',
          description: 'Use o botão Baixar para salvar o arquivo.',
          type: 'info',
        })
        return
      }
      setImagemCopiada(true)
      window.setTimeout(() => setImagemCopiada(false), 2000)
      addToast({
        title: 'Imagem copiada',
        description: 'Cole direto no WhatsApp, Instagram ou onde preferir.',
        type: 'success',
      })
    },
    onError: () => {
      addToast({
        title: 'Não foi possível copiar a imagem',
        type: 'error',
      })
    },
  })

  const compartilharNativo = useMutation({
    mutationFn: async () => {
      if (!capsula || !imagensCarregadas) return false
      const blob = await exportarBlobImagemCapsula(
        capsula,
        imagensCarregadas,
        opcoes,
        opcoes.formatoArquivo
      )
      const arquivo = nomeArquivoImagemCapsula(ano, mes, opcoes, opcoes.formatoArquivo)
      const texto = montarTextoResumoCapsula(capsula, opcoes)
      return compartilharImagem(blob, arquivo, opcoes.formatoArquivo, texto)
    },
    onSuccess: (compartilhou) => {
      if (!compartilhou) {
        baixar.mutate(opcoes.formatoArquivo)
      }
    },
  })

  const compartilharWhatsapp = useMutation({
    mutationFn: async () => {
      if (!capsula || !imagensCarregadas) return
      const texto = montarTextoResumoCapsula(capsula, opcoes)
      const formatoEnvio: FormatoArquivoImagemCapsula =
        opcoes.formatoArquivo === 'webp' ? 'jpeg' : opcoes.formatoArquivo
      const blob = await exportarBlobImagemCapsula(capsula, imagensCarregadas, opcoes, formatoEnvio)
      const arquivo = nomeArquivoImagemCapsula(ano, mes, opcoes, formatoEnvio)
      try {
        const nativo = await compartilharImagem(blob, arquivo, formatoEnvio, texto)
        if (nativo) return 'nativo'
      } catch {
        return 'cancelado'
      }
      const blobPng =
        formatoEnvio === 'png'
          ? blob
          : await exportarBlobImagemCapsula(capsula, imagensCarregadas, opcoes, 'png')
      const copiou = await copiarImagemParaAreaTransferencia(blobPng).catch(() => false)
      if (!copiou) {
        baixarBlobImagem(blob, arquivo)
      }
      abrirCompartilhamentoWhatsapp(texto)
      return copiou ? 'copiado' : 'baixado'
    },
    onSuccess: (resultado) => {
      if (resultado === 'copiado') {
        addToast({
          title: 'WhatsApp aberto e imagem copiada',
          description: 'Aperte Ctrl+V na conversa para enviar a imagem junto.',
          type: 'success',
        })
      } else if (resultado === 'baixado') {
        addToast({
          title: 'WhatsApp aberto e imagem baixada',
          description: 'Anexe o arquivo salvo na conversa.',
          type: 'info',
        })
      }
    },
  })

  const compartilharInstagram = useMutation({
    mutationFn: async () => {
      if (!capsula || !imagensCarregadas) return
      const texto = montarTextoResumoCapsula(capsula, opcoes)
      const blob = await exportarBlobImagemCapsula(capsula, imagensCarregadas, opcoes, 'jpeg')
      const arquivo = nomeArquivoImagemCapsula(ano, mes, opcoes, 'jpeg')
      try {
        const nativo = await compartilharImagem(blob, arquivo, 'jpeg', texto)
        if (nativo) return 'nativo'
      } catch {
        return 'cancelado'
      }
      baixarBlobImagem(blob, arquivo)
      await navigator.clipboard?.writeText(texto).catch(() => undefined)
      return 'pronto'
    },
    onSuccess: (resultado) => {
      if (resultado === 'pronto') {
        addToast({
          title: 'Pronto para o Instagram',
          description: 'Imagem JPG baixada e legenda copiada para colar no Story ou Feed.',
          type: 'success',
        })
      }
    },
  })

  async function copiarResumoTexto() {
    if (!capsula) return
    const texto = montarTextoResumoCapsula(capsula, opcoes)
    try {
      await navigator.clipboard.writeText(texto)
      addToast({
        title: 'Resumo mensal copiado',
        description: 'Cole no WhatsApp, Instagram ou X.',
        type: 'success',
      })
    } catch {
      addToast({
        title: 'Não foi possível copiar o texto',
        type: 'error',
      })
    }
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(detalhes) => !detalhes.open && onFechar()}
      placement="center"
      scrollBehavior="inside"
      size={isDesktop ? 'xl' : 'full'}
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.800" />
        <Dialog.Positioner p={{ base: 0, md: 4 }}>
          <Dialog.Content
            data-theme="dark"
            bg="cirqueira.musica.cartao"
            color="cirqueira.musica.textoPrincipal"
            border="1px solid"
            borderColor="cirqueira.musica.cartaoElevado"
            borderRadius={{ base: 0, md: '12px' }}
            maxW={{ base: 'full', md: '1080px' }}
            maxH={{ base: '100dvh', md: '92vh' }}
            fontFamily="inter"
          >
            <Dialog.Header px={{ base: 4, md: 6 }} pt={{ base: 4, md: 5 }} pb={3}>
              <HStack justify="space-between" w="full" gap={3} align="flex-start">
                <VStack align="flex-start" gap={2} minW={0}>
                  <Dialog.Title fontSize="md" fontWeight="bold">
                    Relatório Mensal em Imagem
                  </Dialog.Title>
                  <SeletorMesImagem
                    ano={ano}
                    mes={mes}
                    onEscolher={(novoAno, novoMes) => setPeriodo({ ano: novoAno, mes: novoMes })}
                  />
                </VStack>
                <Button
                  size="xs"
                  variant="ghost"
                  borderRadius="full"
                  color="cirqueira.musica.textoSecundario"
                  aria-label="Fechar"
                  onClick={onFechar}
                >
                  <X size={16} />
                </Button>
              </HStack>
            </Dialog.Header>
            <Dialog.Body px={{ base: 4, md: 6 }} pb={{ base: 4, md: 6 }} overflowY="auto">
              <Grid templateColumns={{ base: '1fr', md: 'minmax(0, 1fr) 410px' }} gap={6}>
                <VStack
                  gap={3}
                  align="stretch"
                  position={{ md: 'sticky' }}
                  top={0}
                  alignSelf="start"
                >
                  <Center
                    position="relative"
                    bg="cirqueira.musica.fundo"
                    borderRadius="8px"
                    p={3}
                    minH={{ base: '300px', md: '460px' }}
                  >
                    {capsula && imagensCarregadas ? (
                      <PreviaCanvasCapsula
                        capsula={capsula}
                        imagensCarregadas={imagensCarregadas}
                        opcoes={opcoesPrevia}
                        largura={formato.largura}
                        altura={formato.altura}
                        carregando={carregando}
                      />
                    ) : (
                      <MensagemPrevia erro={erro} />
                    )}
                    {carregando && (
                      <Center position="absolute" inset={0}>
                        <Spinner color="cirqueira.musica.verde" />
                      </Center>
                    )}
                  </Center>
                  {semDados && (
                    <Text fontSize="xs" color="cirqueira.musica.amarelo">
                      Nada tocou nessa fonte neste mês. Escolha outra fonte ou outro mês.
                    </Text>
                  )}

                  <HStack justify="space-between" align="center" gap={2} wrap="wrap">
                    <HStack gap={1}>
                      {OPCOES_FORMATO_ARQUIVO_CAPSULA.map((item) => (
                        <Button
                          key={item.id}
                          size="xs"
                          borderRadius="full"
                          px={3}
                          fontSize="2xs"
                          fontWeight="bold"
                          bg={
                            opcoes.formatoArquivo === item.id
                              ? 'cirqueira.musica.cartaoElevado'
                              : 'transparent'
                          }
                          color={
                            opcoes.formatoArquivo === item.id
                              ? 'cirqueira.musica.textoPrincipal'
                              : 'cirqueira.musica.textoSecundario'
                          }
                          border="1px solid"
                          borderColor={
                            opcoes.formatoArquivo === item.id
                              ? 'cirqueira.musica.verde'
                              : 'cirqueira.musica.cartaoElevado'
                          }
                          onClick={() => alterar({ formatoArquivo: item.id })}
                        >
                          {item.nome}
                        </Button>
                      ))}
                    </HStack>
                    <Button
                      size="xs"
                      variant="ghost"
                      borderRadius="full"
                      color="cirqueira.musica.textoSecundario"
                      _hover={{
                        color: 'cirqueira.musica.textoPrincipal',
                        bg: 'cirqueira.musica.cartaoElevado',
                      }}
                      disabled={!prontoParaExportar}
                      loading={copiarImagem.isPending}
                      onClick={() => copiarImagem.mutate()}
                    >
                      {imagemCopiada ? <Check size={13} /> : <Copy size={13} />}
                      {imagemCopiada ? 'Copiada!' : 'Copiar imagem'}
                    </Button>
                  </HStack>

                  <HStack gap={2}>
                    <Button
                      flex={1}
                      size="sm"
                      borderRadius="full"
                      variant="outline"
                      borderColor="cirqueira.musica.cartaoElevado"
                      color="cirqueira.musica.textoPrincipal"
                      _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
                      disabled={!prontoParaExportar}
                      loading={baixar.isPending}
                      onClick={() => baixar.mutate(opcoes.formatoArquivo)}
                    >
                      <Download size={14} /> Baixar {infoArquivo.nome}
                    </Button>

                    <Menu.Root positioning={{ placement: 'top-end' }}>
                      <Menu.Trigger asChild>
                        <Button
                          flex={1}
                          size="sm"
                          borderRadius="full"
                          bg="cirqueira.musica.verde"
                          color="cirqueira.musica.fundo"
                          _hover={{ opacity: 0.92 }}
                          disabled={!prontoParaExportar}
                          loading={
                            compartilharNativo.isPending ||
                            compartilharWhatsapp.isPending ||
                            compartilharInstagram.isPending
                          }
                        >
                          <Share2 size={14} /> Compartilhar <ChevronDown size={14} />
                        </Button>
                      </Menu.Trigger>
                      <Portal>
                        <Menu.Positioner>
                          <Menu.Content
                            data-theme="dark"
                            minW="250px"
                            p={1.5}
                            bg="cirqueira.musica.cartao"
                            border="1px solid"
                            borderColor="cirqueira.musica.cartaoElevado"
                            borderRadius="10px"
                            boxShadow="xl"
                            fontFamily="inter"
                          >
                            {suportaCompartilhamentoNativo && (
                              <Menu.Item
                                value="nativo"
                                fontSize="xs"
                                color="cirqueira.musica.textoPrincipal"
                                borderRadius="6px"
                                cursor="pointer"
                                _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                                onClick={() => compartilharNativo.mutate()}
                              >
                                <Share2 size={14} />
                                <VStack align="flex-start" gap={0} flex={1}>
                                  <Text fontWeight="bold">Compartilhar no aparelho</Text>
                                  <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                    WhatsApp, Instagram Stories, Telegram…
                                  </Text>
                                </VStack>
                              </Menu.Item>
                            )}
                            <Menu.Item
                              value="whatsapp"
                              fontSize="xs"
                              color="cirqueira.musica.textoPrincipal"
                              borderRadius="6px"
                              cursor="pointer"
                              _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                              onClick={() => compartilharWhatsapp.mutate()}
                            >
                              <MessageCircle size={14} />
                              <VStack align="flex-start" gap={0} flex={1}>
                                <Text fontWeight="bold">Enviar no WhatsApp</Text>
                                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                  Copia a imagem e abre o resumo no Zap
                                </Text>
                              </VStack>
                            </Menu.Item>
                            <Menu.Item
                              value="instagram"
                              fontSize="xs"
                              color="cirqueira.musica.textoPrincipal"
                              borderRadius="6px"
                              cursor="pointer"
                              _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                              onClick={() => compartilharInstagram.mutate()}
                            >
                              <Instagram size={14} />
                              <VStack align="flex-start" gap={0} flex={1}>
                                <Text fontWeight="bold">Preparar para Instagram</Text>
                                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                  Baixa JPG leve + copia legenda pronta
                                </Text>
                              </VStack>
                            </Menu.Item>
                            <Menu.Item
                              value="copiar-imagem"
                              fontSize="xs"
                              color="cirqueira.musica.textoPrincipal"
                              borderRadius="6px"
                              cursor="pointer"
                              _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                              onClick={() => copiarImagem.mutate()}
                            >
                              <Copy size={14} />
                              <VStack align="flex-start" gap={0} flex={1}>
                                <Text fontWeight="bold">Copiar imagem</Text>
                                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                  Para colar direto (Ctrl+V) em chats
                                </Text>
                              </VStack>
                            </Menu.Item>
                            <Menu.Item
                              value="copiar-texto"
                              fontSize="xs"
                              color="cirqueira.musica.textoPrincipal"
                              borderRadius="6px"
                              cursor="pointer"
                              _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                              onClick={() => void copiarResumoTexto()}
                            >
                              <FileText size={14} />
                              <VStack align="flex-start" gap={0} flex={1}>
                                <Text fontWeight="bold">Copiar resumo em texto</Text>
                                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                  Relatório filtrado pronto para colar
                                </Text>
                              </VStack>
                            </Menu.Item>
                          </Menu.Content>
                        </Menu.Positioner>
                      </Portal>
                    </Menu.Root>
                  </HStack>

                  <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                    {formato.descricao} · {infoArquivo.nome} ({infoArquivo.descricao})
                    {opcoes.qualidade === 2 ? ' · Alta (2×)' : ''}
                    {opcoes.mostrarFonteRodape ? ` · ${atribuicaoFonteMusica(opcoes.fonte)}` : ''}.
                  </Text>
                </VStack>

                <VStack gap={4} align="stretch">
                  <HStack
                    p={1}
                    borderRadius="10px"
                    bg="cirqueira.musica.fundo"
                    border="1px solid"
                    borderColor="cirqueira.musica.cartaoElevado"
                    gap={1}
                  >
                    {ABAS_PERSONALIZACAO.map((aba) => {
                      const Icone = aba.icone
                      const ativa = abaAtiva === aba.id
                      return (
                        <Button
                          key={aba.id}
                          flex={1}
                          size="xs"
                          h="32px"
                          borderRadius="8px"
                          fontSize="xs"
                          fontWeight="bold"
                          bg={ativa ? 'cirqueira.musica.cartaoElevado' : 'transparent'}
                          color={
                            ativa
                              ? 'cirqueira.musica.textoPrincipal'
                              : 'cirqueira.musica.textoSecundario'
                          }
                          border="1px solid"
                          borderColor={ativa ? 'cirqueira.musica.verde' : 'transparent'}
                          _hover={{ color: 'cirqueira.musica.textoPrincipal' }}
                          onClick={() => setAbaAtiva(aba.id)}
                        >
                          <Icone size={13} /> {aba.rotulo}
                        </Button>
                      )
                    })}
                  </HStack>

                  {abaAtiva === 'filtros' && (
                    <VStack gap={5} align="stretch">
                      <GrupoOpcoes titulo="Atalhos de relatório">
                        <HStack gap={1.5} wrap="wrap">
                          {PREDEFINICOES_RELATORIO_CAPSULA.map((preset) => (
                            <Button
                              key={preset.id}
                              size="xs"
                              borderRadius="full"
                              px={3}
                              fontSize="2xs"
                              fontWeight="semibold"
                              bg="cirqueira.musica.fundo"
                              color="cirqueira.musica.textoPrincipal"
                              border="1px solid"
                              borderColor="cirqueira.musica.cartaoElevado"
                              _hover={{
                                borderColor: 'cirqueira.musica.verde',
                                bg: 'cirqueira.musica.cartaoElevado',
                              }}
                              title={preset.descricao}
                              onClick={() => alterar(preset.aplicar)}
                            >
                              <Sparkles size={11} /> {preset.nome}
                            </Button>
                          ))}
                        </HStack>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Conteúdo do relatório">
                        <SimpleGrid columns={3} gap={1.5}>
                          {OPCOES_CONTEUDO_IMAGEM_CAPSULA.map((opcao) => (
                            <OpcaoDescrita
                              key={opcao.id}
                              titulo={opcao.nome}
                              descricao={opcao.descricao}
                              ativo={opcoes.conteudo === opcao.id}
                              aoEscolher={() => alterar({ conteudo: opcao.id })}
                            />
                          ))}
                        </SimpleGrid>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Ativar / desativar elementos">
                        <Box
                          p={3}
                          borderRadius="10px"
                          bg="cirqueira.musica.fundo"
                          border="1px solid"
                          borderColor="cirqueira.musica.cartaoElevado"
                        >
                          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                            <Interruptor
                              rotulo="Número de streams"
                              ligado={opcoes.mostrarStreams}
                              aoAlternar={() => alterar({ mostrarStreams: !opcoes.mostrarStreams })}
                            />
                            <Interruptor
                              rotulo="Minutos ouvidos"
                              ligado={opcoes.mostrarMinutos}
                              aoAlternar={() => alterar({ mostrarMinutos: !opcoes.mostrarMinutos })}
                            />
                            <Interruptor
                              rotulo="Faixas diferentes"
                              ligado={opcoes.mostrarFaixasDistintas}
                              aoAlternar={() =>
                                alterar({ mostrarFaixasDistintas: !opcoes.mostrarFaixasDistintas })
                              }
                            />
                            <Interruptor
                              rotulo="Marca d'água CirqueiraX"
                              ligado={opcoes.assinatura}
                              aoAlternar={() => alterar({ assinatura: !opcoes.assinatura })}
                            />
                            <Interruptor
                              rotulo="Capas e fotos"
                              ligado={opcoes.mostrarCapas}
                              aoAlternar={() => alterar({ mostrarCapas: !opcoes.mostrarCapas })}
                            />
                            <Interruptor
                              rotulo="Posições (#1, #2…)"
                              ligado={opcoes.mostrarPosicoes}
                              aoAlternar={() =>
                                alterar({ mostrarPosicoes: !opcoes.mostrarPosicoes })
                              }
                            />
                            <Interruptor
                              rotulo="Mês / período no topo"
                              ligado={opcoes.mostrarPeriodo}
                              aoAlternar={() => alterar({ mostrarPeriodo: !opcoes.mostrarPeriodo })}
                            />
                            <Interruptor
                              rotulo="Selo da fonte (rodapé)"
                              ligado={opcoes.mostrarFonteRodape}
                              aoAlternar={() =>
                                alterar({ mostrarFonteRodape: !opcoes.mostrarFonteRodape })
                              }
                            />
                          </SimpleGrid>
                        </Box>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Quantidade no ranking">
                        <OpcoesCurtas
                          opcoes={OPCOES_LIMITE_ITENS_CAPSULA.map((qtd) => ({
                            id: qtd,
                            nome: `Top ${qtd}`,
                          }))}
                          ativo={opcoes.limiteItens}
                          aoEscolher={(limiteItens) => alterar({ limiteItens })}
                        />
                      </GrupoOpcoes>

                      {opcoes.mostrarMinutos && (
                        <GrupoOpcoes titulo="Formato do tempo">
                          <OpcoesCurtas
                            opcoes={OPCOES_FORMATO_TEMPO_CAPSULA.map((item) => ({
                              id: item.id,
                              nome: `${item.nome} (${item.exemplo})`,
                            }))}
                            ativo={opcoes.formatoTempo}
                            aoEscolher={(formatoTempo) => alterar({ formatoTempo })}
                          />
                        </GrupoOpcoes>
                      )}

                      <GrupoOpcoes titulo="Fonte dos dados">
                        <VStack gap={1.5} align="stretch">
                          {FONTES_IMAGEM_CAPSULA.map((opcao) => (
                            <OpcaoDescrita
                              key={opcao.id}
                              titulo={opcao.nome}
                              descricao={opcao.descricao}
                              ativo={opcoes.fonte === opcao.id}
                              aoEscolher={() => alterar({ fonte: opcao.id })}
                            />
                          ))}
                        </VStack>
                      </GrupoOpcoes>
                    </VStack>
                  )}

                  {abaAtiva === 'visual' && (
                    <VStack gap={5} align="stretch">
                      <GrupoOpcoes titulo="Modelo">
                        <SimpleGrid columns={2} gap={1.5}>
                          {MODELOS_IMAGEM_CAPSULA.map((modelo) => (
                            <OpcaoDescrita
                              key={modelo.id}
                              titulo={modelo.nome}
                              descricao={modelo.descricao}
                              ativo={opcoes.modelo === modelo.id}
                              aoEscolher={() => alterar({ modelo: modelo.id })}
                            />
                          ))}
                        </SimpleGrid>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Tema">
                        <SimpleGrid columns={{ base: 5, sm: 6 }} gap={2}>
                          {[...TEMAS_IMAGEM_CAPSULA, temaPersonalizado].map((tema) => (
                            <VStack
                              key={tema.id}
                              as="button"
                              gap={1}
                              onClick={() => alterar({ tema: tema.id })}
                              cursor="pointer"
                              aria-label={`Tema ${tema.nome}`}
                            >
                              <Center
                                boxSize="40px"
                                borderRadius="full"
                                border="2px solid"
                                borderColor={
                                  opcoes.tema === tema.id
                                    ? 'cirqueira.musica.verde'
                                    : 'cirqueira.musica.cartaoElevado'
                                }
                                transition="border-color 0.2s ease, transform 0.2s ease"
                                _hover={{ transform: 'scale(1.06)' }}
                                bgImage={`linear-gradient(135deg, ${tema.fundo[0]} 0%, ${tema.fundo[tema.fundo.length - 1]} 55%, ${tema.destaque} 55%, ${tema.destaqueDois} 100%)`}
                              >
                                {opcoes.tema === tema.id && <Check size={16} color={tema.texto} />}
                              </Center>
                              <Text
                                fontSize="2xs"
                                color={
                                  opcoes.tema === tema.id
                                    ? 'cirqueira.musica.textoPrincipal'
                                    : 'cirqueira.musica.textoSecundario'
                                }
                                lineClamp={1}
                              >
                                {tema.nome}
                              </Text>
                            </VStack>
                          ))}
                        </SimpleGrid>
                        {opcoes.tema === 'personalizado' && (
                          <SimpleGrid columns={4} gap={2} pt={1}>
                            {NOMES_CORES.map((cor) => (
                              <VStack key={cor.chave} gap={1}>
                                <Box
                                  as="label"
                                  boxSize="40px"
                                  borderRadius="10px"
                                  border="1px solid"
                                  borderColor="cirqueira.musica.cartaoElevado"
                                  bg={opcoes.cores[cor.chave]}
                                  cursor="pointer"
                                  overflow="hidden"
                                  position="relative"
                                >
                                  <Input
                                    type="color"
                                    value={opcoes.cores[cor.chave]}
                                    onChange={(evento) =>
                                      alterarCor(cor.chave, evento.target.value)
                                    }
                                    aria-label={`Cor: ${cor.rotulo}`}
                                    position="absolute"
                                    inset={0}
                                    opacity={0}
                                    cursor="pointer"
                                    p={0}
                                    border="none"
                                  />
                                </Box>
                                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario">
                                  {cor.rotulo}
                                </Text>
                              </VStack>
                            ))}
                          </SimpleGrid>
                        )}
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Fundo">
                        <SimpleGrid columns={3} gap={1.5}>
                          {OPCOES_FUNDO_IMAGEM_CAPSULA.map((opcao) => (
                            <OpcaoDescrita
                              key={opcao.id}
                              titulo={opcao.nome}
                              descricao={opcao.descricao}
                              ativo={opcoes.fundo === opcao.id}
                              aoEscolher={() => alterar({ fundo: opcao.id })}
                            />
                          ))}
                        </SimpleGrid>
                        <HStack gap={5} wrap="wrap" pt={1}>
                          <Interruptor
                            rotulo="Brilho"
                            ligado={opcoes.brilho}
                            aoAlternar={() => alterar({ brilho: !opcoes.brilho })}
                          />
                          <Interruptor
                            rotulo="Textura granulada"
                            ligado={opcoes.granulado}
                            aoAlternar={() => alterar({ granulado: !opcoes.granulado })}
                          />
                        </HStack>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Cantos das capas">
                        <OpcoesCurtas
                          opcoes={OPCOES_CANTOS_IMAGEM_CAPSULA}
                          ativo={opcoes.cantos}
                          aoEscolher={(cantos) => alterar({ cantos })}
                        />
                      </GrupoOpcoes>
                    </VStack>
                  )}

                  {abaAtiva === 'formato' && (
                    <VStack gap={5} align="stretch">
                      <GrupoOpcoes titulo="Tamanho da imagem">
                        <SimpleGrid columns={{ base: 2, sm: 3 }} gap={1.5}>
                          {FORMATOS_IMAGEM_CAPSULA.map((opcao) => (
                            <OpcaoDescrita
                              key={opcao.id}
                              titulo={opcao.nome}
                              descricao={opcao.descricao}
                              ativo={opcoes.formato === opcao.id}
                              aoEscolher={() => alterar({ formato: opcao.id })}
                            />
                          ))}
                        </SimpleGrid>
                        <OpcoesCurtas
                          opcoes={OPCOES_QUALIDADE}
                          ativo={opcoes.qualidade}
                          aoEscolher={(qualidade) => alterar({ qualidade })}
                        />
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Formato do arquivo">
                        <SimpleGrid columns={3} gap={1.5}>
                          {OPCOES_FORMATO_ARQUIVO_CAPSULA.map((opcao) => (
                            <OpcaoDescrita
                              key={opcao.id}
                              titulo={opcao.nome}
                              descricao={opcao.descricao}
                              ativo={opcoes.formatoArquivo === opcao.id}
                              aoEscolher={() => alterar({ formatoArquivo: opcao.id })}
                            />
                          ))}
                        </SimpleGrid>
                      </GrupoOpcoes>

                      <GrupoOpcoes titulo="Letras e textos">
                        <OpcoesCurtas
                          opcoes={OPCOES_TIPOGRAFIA_IMAGEM_CAPSULA}
                          ativo={opcoes.tipografia}
                          aoEscolher={(tipografia) => alterar({ tipografia })}
                        />
                        <Input
                          size="sm"
                          borderRadius="8px"
                          bg="cirqueira.musica.fundo"
                          borderColor="cirqueira.musica.cartaoElevado"
                          color="cirqueira.musica.textoPrincipal"
                          placeholder="Título (ex.: MEU MÊS EM MÚSICA)"
                          maxLength={TAMANHO_MAXIMO_TITULO_CAPSULA}
                          value={opcoes.titulo}
                          onChange={(evento) => alterar({ titulo: evento.target.value })}
                          aria-label="Título da imagem"
                        />
                        <Input
                          size="sm"
                          borderRadius="8px"
                          bg="cirqueira.musica.fundo"
                          borderColor="cirqueira.musica.cartaoElevado"
                          color="cirqueira.musica.textoPrincipal"
                          placeholder="Subtítulo ou @usuário (opcional)"
                          maxLength={TAMANHO_MAXIMO_SUBTITULO_CAPSULA}
                          value={opcoes.subtitulo}
                          onChange={(evento) => alterar({ subtitulo: evento.target.value })}
                          aria-label="Subtítulo ou usuário"
                        />
                      </GrupoOpcoes>
                    </VStack>
                  )}

                  <Button
                    size="xs"
                    variant="ghost"
                    alignSelf="flex-start"
                    color="cirqueira.musica.textoSecundario"
                    onClick={restaurarPadrao}
                  >
                    <RotateCcw size={12} /> Restaurar padrão
                  </Button>
                </VStack>
              </Grid>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

interface SeletorMesImagemProps {
  ano: number
  mes: number
  onEscolher: (ano: number, mes: number) => void
}

const SeletorMesImagem = memo(function SeletorMesImagem({
  ano,
  mes,
  onEscolher,
}: SeletorMesImagemProps) {
  const capsulas = useCapsulasMusica()
  const meses = capsulas.data ?? []
  const indice = meses.findIndex((item) => item.ano === ano && item.mes === mes)
  const atual = meses[indice]
  const rotulo = atual?.rotulo ?? `${String(mes).padStart(2, '0')}/${ano}`
  const anterior = indice >= 0 ? meses[indice + 1] : undefined
  const proximo = indice > 0 ? meses[indice - 1] : undefined

  return (
    <HStack gap={1}>
      <Button
        size="xs"
        variant="ghost"
        borderRadius="full"
        color="cirqueira.musica.textoSecundario"
        disabled={!anterior}
        aria-label="Mês anterior"
        onClick={() => anterior && onEscolher(anterior.ano, anterior.mes)}
      >
        <ChevronLeft size={14} />
      </Button>
      <Menu.Root
        positioning={{ placement: 'bottom-start' }}
        onSelect={(detalhes) => {
          const escolhido = meses.find((item) => `${item.ano}-${item.mes}` === detalhes.value)
          if (escolhido) onEscolher(escolhido.ano, escolhido.mes)
        }}
      >
        <Menu.Trigger asChild>
          <Button
            size="sm"
            h="34px"
            px={3.5}
            borderRadius="full"
            bg="cirqueira.musica.fundo"
            border="1px solid"
            borderColor="cirqueira.musica.cartaoElevado"
            color="cirqueira.musica.textoPrincipal"
            fontSize="xs"
            fontWeight="bold"
            _hover={{ borderColor: 'cirqueira.musica.verde' }}
            _expanded={{ borderColor: 'cirqueira.musica.verde' }}
            aria-label={`Mês da imagem: ${rotulo}`}
          >
            <CalendarDays size={14} color="var(--chakra-colors-cirqueira-musica-verde)" />
            <Text as="span" truncate>
              {rotulo}
            </Text>
            <ChevronDown size={14} />
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content
              data-theme="dark"
              minW="240px"
              maxH="320px"
              overflowY="auto"
              p={1.5}
              bg="cirqueira.musica.cartao"
              border="1px solid"
              borderColor="cirqueira.musica.cartaoElevado"
              borderRadius="10px"
              boxShadow="lg"
              fontFamily="inter"
            >
              {meses.map((item) => {
                const escolhido = item.ano === ano && item.mes === mes
                return (
                  <Menu.Item
                    key={`${item.ano}-${item.mes}`}
                    value={`${item.ano}-${item.mes}`}
                    fontSize="sm"
                    color="cirqueira.musica.textoPrincipal"
                    borderRadius="6px"
                    cursor="pointer"
                    _highlighted={{ bg: 'cirqueira.musica.cartaoElevado' }}
                  >
                    <VStack align="flex-start" gap={0} flex={1} minW={0}>
                      <Text>
                        {item.rotulo}
                        {item.isEmAndamento ? ' · em andamento' : ''}
                      </Text>
                      <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" truncate>
                        {item.totalStreams.toLocaleString('pt-BR')} plays
                        {item.musicaMaisOuvida ? ` · ${item.musicaMaisOuvida}` : ''}
                      </Text>
                    </VStack>
                    {escolhido && (
                      <Check size={14} color="var(--chakra-colors-cirqueira-musica-verde)" />
                    )}
                  </Menu.Item>
                )
              })}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      <Button
        size="xs"
        variant="ghost"
        borderRadius="full"
        color="cirqueira.musica.textoSecundario"
        disabled={!proximo}
        aria-label="Próximo mês"
        onClick={() => proximo && onEscolher(proximo.ano, proximo.mes)}
      >
        <ChevronRight size={14} />
      </Button>
    </HStack>
  )
})

function OpcoesCurtas<T extends string | number>({
  opcoes,
  ativo,
  aoEscolher,
}: {
  opcoes: { id: T; nome: string }[]
  ativo: T
  aoEscolher: (id: T) => void
}) {
  return (
    <HStack gap={1.5} wrap="wrap">
      {opcoes.map((opcao) => (
        <Button
          key={String(opcao.id)}
          size="xs"
          borderRadius="full"
          px={3}
          fontSize="2xs"
          fontWeight="semibold"
          bg={opcao.id === ativo ? 'cirqueira.musica.cartaoElevado' : 'transparent'}
          color={
            opcao.id === ativo
              ? 'cirqueira.musica.textoPrincipal'
              : 'cirqueira.musica.textoSecundario'
          }
          border="1px solid"
          borderColor={
            opcao.id === ativo ? 'cirqueira.musica.verde' : 'cirqueira.musica.cartaoElevado'
          }
          _hover={{ color: 'cirqueira.musica.textoPrincipal' }}
          onClick={() => aoEscolher(opcao.id)}
        >
          {opcao.nome}
        </Button>
      ))}
    </HStack>
  )
}

const Interruptor = memo(function Interruptor({
  rotulo,
  ligado,
  aoAlternar,
}: {
  rotulo: string
  ligado: boolean
  aoAlternar: () => void
}) {
  return (
    <Switch.Root checked={ligado} onCheckedChange={aoAlternar} colorPalette="green" size="sm">
      <Switch.HiddenInput />
      <Switch.Control />
      <Switch.Label fontSize="xs" color="cirqueira.musica.textoPrincipal">
        {rotulo}
      </Switch.Label>
    </Switch.Root>
  )
})

function MensagemPrevia({ erro }: { erro: boolean }) {
  return (
    <Text fontSize="sm" color="cirqueira.musica.textoSecundario" textAlign="center">
      {erro ? 'Não foi possível gerar a imagem desta cápsula.' : 'Montando a imagem…'}
    </Text>
  )
}

function GrupoOpcoes({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <VStack gap={2} align="stretch">
      <Text
        fontSize="2xs"
        fontWeight="bold"
        textTransform="uppercase"
        letterSpacing="wide"
        color="cirqueira.musica.textoSecundario"
      >
        {titulo}
      </Text>
      {children}
    </VStack>
  )
}

interface OpcaoDescritaProps {
  titulo: string
  descricao: string
  ativo: boolean
  aoEscolher: () => void
}

const OpcaoDescrita = memo(function OpcaoDescrita({
  titulo,
  descricao,
  ativo,
  aoEscolher,
}: OpcaoDescritaProps) {
  return (
    <VStack
      as="button"
      align="flex-start"
      gap={0}
      px={3}
      py={2}
      borderRadius="8px"
      border="1px solid"
      borderColor={ativo ? 'cirqueira.musica.verde' : 'cirqueira.musica.cartaoElevado'}
      bg={ativo ? 'cirqueira.musica.cartaoElevado' : 'transparent'}
      _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
      cursor="pointer"
      textAlign="left"
      onClick={aoEscolher}
      minW={0}
    >
      <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
        {titulo}
      </Text>
      <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" lineClamp={2}>
        {descricao}
      </Text>
    </VStack>
  )
})
