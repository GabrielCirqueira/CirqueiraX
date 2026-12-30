import { addToast } from '@/shared/components/ui/toaster'
import { useSEO } from '@/shared/hooks'
import { Box, Button, HStack, Heading, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { Clapperboard, Play } from 'lucide-react'
import { memo, useState } from 'react'
import { baixarSaidaConversao } from './api'
import { CartaoEnvioConversao } from './components/CartaoEnvioConversao'
import { CartaoTarefaConversao } from './components/CartaoTarefaConversao'
import { PainelOpcoesConversao } from './components/PainelOpcoesConversao'
import { ZonaEnvioConversao } from './components/ZonaEnvioConversao'
import { useEnvioArquivos } from './hooks/useEnvioArquivos'
import {
  useIniciarConversoes,
  useRemoverTarefaConversao,
  useTarefasConversao,
} from './hooks/useTarefasConversao'
import type { OpcoesConversaoEscolhidas, TarefaConversao } from './types'
import { extrairMensagemErro } from './utils/envioEmPartes'
import { duracaoDoTrecho, tamanhoAlvoMinimoMb } from './utils/estimativa'
import { LIMITE_GIF_SEGUNDOS, OPCOES_PADRAO } from './utils/opcoes'

export function Component() {
  return <ConversorVideoView />
}

function montarAviso(tarefa: TarefaConversao, opcoes: OpcoesConversaoEscolhidas): string | null {
  const origem = tarefa.origem
  if (!origem) return null
  if (opcoes.acao === 'gerar_gif' && duracaoDoTrecho(origem, opcoes) > LIMITE_GIF_SEGUNDOS) {
    return `O GIF aceita até ${LIMITE_GIF_SEGUNDOS} segundos. Escolha um trecho menor.`
  }
  if (opcoes.acao === 'extrair_audio' && origem.codecAudio === null) {
    return 'Este vídeo não tem áudio para extrair.'
  }
  if (opcoes.acao === 'comprimir' && opcoes.tamanhoAlvoMb !== null) {
    const minimo = tamanhoAlvoMinimoMb(origem, opcoes)
    if (opcoes.tamanhoAlvoMb < minimo) return `Tamanho alvo pequeno demais: mínimo de ${minimo} MB.`
    if (
      opcoes.tamanhoAlvoMb * 1024 * 1024 >= tarefa.tamanhoBytes &&
      opcoes.inicioSegundos === null
    ) {
      return 'O vídeo já é menor que o tamanho alvo.'
    }
  }
  return null
}

const ConversorVideoView = memo(function ConversorVideoView() {
  useSEO({
    title: 'Compressor e Conversor de Vídeos',
    description:
      'Comprima vídeos grandes, converta para MP4 e outros formatos, extraia áudio e crie GIFs.',
    keywords: 'comprimir vídeo, converter vídeo, mp4, gif, extrair áudio, cirqueirax',
  })

  const { data: tarefas = [], isLoading } = useTarefasConversao()
  const { envios, adicionar, cancelar } = useEnvioArquivos()
  const iniciar = useIniciarConversoes()
  const remover = useRemoverTarefaConversao()
  const [opcoes, setOpcoes] = useState<OpcoesConversaoEscolhidas>(OPCOES_PADRAO)
  const [selecao, setSelecao] = useState<Record<string, boolean>>({})

  const selecionadas = tarefas.filter((tarefa) => selecao[tarefa.id] ?? tarefa.status === 'pronta')
  const elegiveis = selecionadas.filter(
    (tarefa) =>
      (tarefa.status === 'pronta' || tarefa.status === 'concluida' || tarefa.status === 'erro') &&
      montarAviso(tarefa, opcoes) === null
  )
  const videoUnico = selecionadas.length === 1 ? (selecionadas[0]?.origem ?? null) : null
  const temConteudo = tarefas.length > 0 || envios.length > 0

  function atualizarOpcoes(mudanca: Partial<OpcoesConversaoEscolhidas>) {
    setOpcoes((atuais) => ({ ...atuais, ...mudanca }))
  }

  function alternarSelecao(id: string) {
    const tarefa = tarefas.find((atual) => atual.id === id)
    if (!tarefa) return
    const atual = selecao[id] ?? tarefa.status === 'pronta'
    setSelecao((estado) => ({ ...estado, [id]: !atual }))
  }

  function converter() {
    iniciar.mutate({
      ids: elegiveis.map((tarefa) => tarefa.id),
      especificacao: {
        ...opcoes,
        inicioSegundos: videoUnico ? opcoes.inicioSegundos : null,
        fimSegundos: videoUnico ? opcoes.fimSegundos : null,
      },
    })
    setSelecao({})
  }

  async function baixar(tarefa: TarefaConversao) {
    if (!tarefa.nomeSaida) return
    try {
      await baixarSaidaConversao(tarefa.id, tarefa.nomeSaida)
    } catch (erro) {
      addToast({
        title: 'Não foi possível baixar',
        description: extrairMensagemErro(erro),
        type: 'error',
      })
    }
  }

  const rotuloBotao =
    elegiveis.length > 1 ? `Converter ${elegiveis.length} vídeos` : 'Converter vídeo'

  return (
    <Box w="full" maxW="1400px" mx="auto" py={{ base: 4, md: 6 }} px={{ base: 4, md: 8 }}>
      <VStack align="stretch" gap={5}>
        <HStack gap={3}>
          <Box p={2} borderRadius="lg" bg="cirqueira.orange.400/15" color="cirqueira.orange.400">
            <Clapperboard size={22} />
          </Box>
          <VStack align="start" gap={0}>
            <Heading size="lg">Compressor e Conversor de Vídeos</Heading>
            <Text fontSize="sm" color="fg.muted">
              Reduza o tamanho em MB, converta para MP4 e outros formatos, extraia áudio ou crie
              GIFs. Os arquivos ficam disponíveis por 12 horas.
            </Text>
          </VStack>
        </HStack>

        <ZonaEnvioConversao compacta={temConteudo} onArquivos={adicionar} />

        {temConteudo && (
          <SimpleGrid columns={{ base: 1, xl: 2 }} gap={5} alignItems="start">
            <VStack align="stretch" gap={2}>
              <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="fg.muted">
                Seus vídeos
              </Text>
              {envios.map((envio) => (
                <CartaoEnvioConversao key={envio.chaveLocal} envio={envio} onCancelar={cancelar} />
              ))}
              {tarefas.map((tarefa) => (
                <CartaoTarefaConversao
                  key={tarefa.id}
                  tarefa={tarefa}
                  selecionada={selecao[tarefa.id] ?? tarefa.status === 'pronta'}
                  aviso={montarAviso(tarefa, opcoes)}
                  onAlternarSelecao={alternarSelecao}
                  onBaixar={baixar}
                  onRemover={(alvo) => remover.mutate(alvo.id)}
                />
              ))}
              {isLoading && (
                <Text fontSize="sm" color="fg.muted">
                  Carregando...
                </Text>
              )}
            </VStack>

            <Box p={4} borderRadius="xl" borderWidth="1px" bg="bg.subtle">
              <VStack align="stretch" gap={5}>
                <PainelOpcoesConversao
                  opcoes={opcoes}
                  videoUnico={videoUnico}
                  onChange={atualizarOpcoes}
                />
                <Button
                  colorPalette="brand"
                  borderRadius="lg"
                  disabled={elegiveis.length === 0 || iniciar.isPending}
                  loading={iniciar.isPending}
                  onClick={converter}
                >
                  <Play size={15} />
                  {rotuloBotao}
                </Button>
                {elegiveis.length === 0 && (
                  <Text fontSize="xs" color="fg.muted" textAlign="center">
                    Marque ao menos um vídeo pronto para converter.
                  </Text>
                )}
              </VStack>
            </Box>
          </SimpleGrid>
        )}
      </VStack>
    </Box>
  )
})

export default ConversorVideoView
