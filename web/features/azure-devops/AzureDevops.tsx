import { useLocalStorageState, useSEO } from '@/shared/hooks'
import { Box, Grid, HStack, Skeleton, Text, VStack } from '@chakra-ui/react'
import { AlertTriangle } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import {
  ArvoreItensAzureDevops,
  BuscaItemAzureDevops,
  CabecalhoAzureDevops,
  DetalheItemAzureDevops,
  EstadoInicialAzureDevops,
  FiltrosAzureDevops,
  ModalDesconectarAzureDevops,
  PainelConexaoAzureDevops,
  ResumoArvoreAzureDevops,
} from './components'
import {
  useCopiarItensAzureDevops,
  useCopiarTextoAzureDevops,
  useDesconectarAzureDevops,
  useExplorarAzureDevops,
  useExportarItensAzureDevops,
  useStatusAzureDevops,
} from './hooks'
import type {
  ArvoreAzureDevops,
  BuscaRecenteAzureDevops,
  FiltrosAzureDevops as Filtros,
  ModoVisualizacao,
} from './types'
import {
  FILTROS_VAZIOS,
  contarFiltrosAtivos,
  filtrarItens,
  idsComFilhos,
  isListaBuscasRecentes,
  listarFilhos,
  listarSubarvore,
  montarCaminho,
  montarLinhasArvore,
  montarOpcoesFiltro,
  registrarBuscaRecente,
  resumirItens,
} from './utils'

const MODOS_VISUALIZACAO: ModoVisualizacao[] = ['arvore', 'lista']

export function Component() {
  useSEO({
    title: 'Azure DevOps',
    description: 'Explore a árvore de work items do Azure DevOps com filtros e exportação.',
    keywords: 'azure devops, work items, epic, feature, backlog, cirqueirax',
  })

  const status = useStatusAzureDevops()
  const explorar = useExplorarAzureDevops()
  const desconectar = useDesconectarAzureDevops()
  const copiar = useCopiarTextoAzureDevops()
  const { exportar } = useExportarItensAzureDevops()
  const copiarItens = useCopiarItensAzureDevops()

  const [trocandoToken, setTrocandoToken] = useState(false)
  const [modalDesconectarAberto, setModalDesconectarAberto] = useState(false)
  const [arvore, setArvore] = useState<ArvoreAzureDevops | null>(null)
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VAZIOS)
  const [recolhidos, setRecolhidos] = useState<ReadonlySet<number>>(new Set())
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null)
  const [marcados, setMarcados] = useState<ReadonlySet<number>>(new Set())
  const ultimoMarcadoRef = useRef<number | null>(null)
  const [modo, setModo] = useLocalStorageState<ModoVisualizacao>('azure-devops:modo', 'arvore', {
    valoresPermitidos: MODOS_VISUALIZACAO,
  })
  const [recentes, setRecentes] = useLocalStorageState<BuscaRecenteAzureDevops[]>(
    'azure-devops:recentes',
    [],
    { validar: isListaBuscasRecentes }
  )

  const itens = useMemo(() => arvore?.itens ?? [], [arvore])
  const opcoes = useMemo(() => montarOpcoesFiltro(itens), [itens])
  const listaFiltrada = useMemo(() => filtrarItens(itens, filtros), [itens, filtros])
  const linhas = useMemo(
    () => montarLinhasArvore(itens, filtros, recolhidos),
    [itens, filtros, recolhidos]
  )
  const resumo = useMemo(() => resumirItens(listaFiltrada), [listaFiltrada])
  const filtrado = contarFiltrosAtivos(filtros) > 0
  const selecionado = itens.find((item) => item.id === selecionadoId) ?? null
  const itensMarcados = useMemo(
    () => itens.filter((item) => marcados.has(item.id)),
    [itens, marcados]
  )
  const alvoCopia = itensMarcados.length > 0 ? itensMarcados : listaFiltrada

  function listaSubarvore(id: number) {
    return listarSubarvore(itens, id, filtros)
  }

  const conectada = status.data?.conectada === true
  const mostrarConexao = !status.isLoading && (!conectada || trocandoToken)

  function buscar(referencia: string) {
    explorar.mutate(referencia, {
      onSuccess: (resultado) => {
        setArvore(resultado)
        setFiltros(FILTROS_VAZIOS)
        setRecolhidos(new Set())
        setSelecionadoId(null)
        limparMarcados()
        setRecentes((anteriores) => registrarBuscaRecente(anteriores, resultado))
      },
    })
  }

  function mudarFiltros(parcial: Partial<Filtros>) {
    setFiltros((anteriores) => ({ ...anteriores, ...parcial }))
  }

  function alternarTipo(tipo: string) {
    setFiltros((anteriores) => ({
      ...anteriores,
      tipos: anteriores.tipos.includes(tipo)
        ? anteriores.tipos.filter((valor) => valor !== tipo)
        : [...anteriores.tipos, tipo],
    }))
  }

  function alternarRecolhido(id: number) {
    setRecolhidos((anteriores) => {
      const proximos = new Set(anteriores)
      if (proximos.has(id)) proximos.delete(id)
      else proximos.add(id)
      return proximos
    })
  }

  function limparMarcados() {
    setMarcados(new Set())
    ultimoMarcadoRef.current = null
  }

  function idsVisiveis(): number[] {
    if (modo === 'arvore') return linhas.map((linha) => linha.item.id)
    return listaFiltrada.map((item) => item.id)
  }

  function idsDoIntervalo(id: number): number[] {
    const ordem = idsVisiveis()
    const inicio = ordem.indexOf(ultimoMarcadoRef.current ?? -1)
    const fim = ordem.indexOf(id)
    if (inicio < 0 || fim < 0) return [id]
    return ordem.slice(Math.min(inicio, fim), Math.max(inicio, fim) + 1)
  }

  function marcar(id: number, comShift: boolean) {
    const ids = comShift ? idsDoIntervalo(id) : [id]
    const deveMarcar = !marcados.has(id)
    setMarcados((anteriores) => {
      const proximos = new Set(anteriores)
      for (const valor of ids) {
        if (deveMarcar) proximos.add(valor)
        else proximos.delete(valor)
      }
      return proximos
    })
    ultimoMarcadoRef.current = id
  }

  function marcarTodos() {
    setMarcados((anteriores) => new Set([...anteriores, ...listaFiltrada.map((item) => item.id)]))
  }

  function confirmarDesconexao() {
    desconectar.mutate(undefined, {
      onSuccess: () => {
        setModalDesconectarAberto(false)
        setArvore(null)
        setSelecionadoId(null)
        limparMarcados()
      },
    })
  }

  return (
    <Box w="full" maxW="7xl" mx="auto" py={{ base: 4, md: 6 }} px={{ base: 3, md: 6 }}>
      <VStack align="stretch" gap={5}>
        <CabecalhoAzureDevops
          status={status.data}
          desconectando={desconectar.isPending}
          onTrocarToken={() => setTrocandoToken(true)}
          onDesconectar={() => setModalDesconectarAberto(true)}
        />

        {status.isLoading && <Skeleton h="120px" borderRadius="12px" />}

        {mostrarConexao && (
          <PainelConexaoAzureDevops
            organizacaoAtual={status.data?.organizacao ?? null}
            onConectado={() => setTrocandoToken(false)}
            onCancelar={conectada ? () => setTrocandoToken(false) : undefined}
          />
        )}

        {conectada && !trocandoToken && (
          <BuscaItemAzureDevops
            buscando={explorar.isPending}
            recentes={recentes}
            onBuscar={buscar}
            onRemoverRecente={(id) =>
              setRecentes((anteriores) => anteriores.filter((busca) => busca.id !== id))
            }
          />
        )}

        {conectada && !trocandoToken && !arvore && !explorar.isPending && (
          <EstadoInicialAzureDevops />
        )}

        {explorar.isPending && !arvore && (
          <VStack align="stretch" gap={3}>
            <Skeleton h="80px" borderRadius="10px" />
            <Skeleton h="360px" borderRadius="10px" />
          </VStack>
        )}

        {arvore && conectada && !trocandoToken && (
          <VStack
            align="stretch"
            gap={4}
            opacity={explorar.isPending ? 0.6 : 1}
            transition="opacity 0.2s"
          >
            {arvore.truncado && (
              <HStack
                gap={2}
                px={3}
                py={2}
                borderRadius="8px"
                bg="cirqueira.amber.500/15"
                color="cirqueira.amber.400"
                fontSize="xs"
                role="status"
              >
                <AlertTriangle size={14} />
                <Text>
                  A árvore tem {arvore.totalEncontrado} itens e só os primeiros{' '}
                  {arvore.itens.length} foram carregados. Busque um item mais abaixo para ver o
                  resto.
                </Text>
              </HStack>
            )}

            <ResumoArvoreAzureDevops
              resumo={resumo}
              tipos={opcoes.tipos}
              tiposSelecionados={filtros.tipos}
              filtrado={filtrado}
              onAlternarTipo={alternarTipo}
            />

            <FiltrosAzureDevops
              filtros={filtros}
              opcoes={opcoes}
              onMudar={mudarFiltros}
              onLimpar={() => setFiltros(FILTROS_VAZIOS)}
            />

            <Grid
              templateColumns={{ base: '1fr', lg: selecionado ? 'minmax(0, 1fr) 400px' : '1fr' }}
              gap={4}
              alignItems="start"
            >
              <ArvoreItensAzureDevops
                modo={modo}
                linhas={linhas}
                listaFiltrada={listaFiltrada}
                recolhidos={recolhidos}
                selecionadoId={selecionadoId}
                marcados={marcados}
                totalMarcados={itensMarcados.length}
                filtrado={filtrado}
                onMarcar={marcar}
                onMarcarTodos={marcarTodos}
                onLimparMarcados={limparMarcados}
                onMudarModo={setModo}
                onAlternar={alternarRecolhido}
                onExpandirTudo={() => setRecolhidos(new Set())}
                onRecolherTudo={() =>
                  setRecolhidos(new Set(idsComFilhos(itens).filter((id) => id !== arvore.raiz)))
                }
                onSelecionar={setSelecionadoId}
                onExportar={(formato) => exportar(alvoCopia, itens, arvore.raiz, formato)}
                onCopiarTudo={(formato) => copiarItens(alvoCopia, itens, formato)}
                onCopiarItem={(id, formato) => copiarItens(listaSubarvore(id), itens, formato)}
              />
              {selecionado && (
                <Box order={{ base: -1, lg: 0 }}>
                  <DetalheItemAzureDevops
                    item={selecionado}
                    caminho={montarCaminho(itens, selecionado.id)}
                    filhos={listarFilhos(itens, selecionado.id)}
                    filtrado={filtrado}
                    onSelecionar={setSelecionadoId}
                    onFechar={() => setSelecionadoId(null)}
                    onCopiar={copiar}
                    onCopiarComFilhos={(formato) =>
                      copiarItens(listaSubarvore(selecionado.id), itens, formato)
                    }
                  />
                </Box>
              )}
            </Grid>
          </VStack>
        )}
      </VStack>

      <ModalDesconectarAzureDevops
        aberto={modalDesconectarAberto}
        carregando={desconectar.isPending}
        onConfirmar={confirmarDesconexao}
        onFechar={() => setModalDesconectarAberto(false)}
      />
    </Box>
  )
}
