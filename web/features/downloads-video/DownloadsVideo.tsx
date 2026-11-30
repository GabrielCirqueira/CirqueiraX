import { addToast } from '@/shared/components/ui/toaster'
import { useLocalStorageState, useSEO } from '@/shared/hooks'
import { CHAVES_STORAGE } from '@/shared/utils'
import {
  usuarioEhAdministrador,
  usuarioPodeCategorizar,
  usuarioPossuiPermissao,
} from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  HStack,
  IconButton,
  Input,
  NativeSelect,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Folder,
  FolderCheck,
  FolderPlus,
  Grid2X2,
  KeyRound,
  LayoutGrid,
  List,
  Loader2,
  RefreshCw,
  RotateCcw,
  Rows3,
  Search,
  Tag,
  Video,
  X,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { baixarVariosEmZip } from './api'
import { BarraAcoesEmLote } from './components/BarraAcoesEmLote'
import { CampoNovoLink } from './components/CampoNovoLink'
import { GridVideos } from './components/GridVideos'
import { ModalAcessoRedes } from './components/ModalAcessoRedes'
import { ModalDistribuirHorariosLote } from './components/ModalDistribuirHorariosLote'
import { ModalEditarMetadata } from './components/ModalEditarMetadata'
import { ModalRemoverCategoriaLote } from './components/ModalRemoverCategoriaLote'
import { ModalVisualizarMidia } from './components/ModalVisualizarMidia'
import { PainelFilaDownloads } from './components/PainelFilaDownloads'
import { TabelaVideos } from './components/TabelaVideos'
import {
  useApagarLote,
  useAtualizarMetadata,
  useCategorias,
  useCategorizarLote,
  useClassificarIndividual,
  useDistribuirHorariosLote,
  useForcarGoogleFotos,
  useMediaItens,
  useRebaixarLote,
  useRemoverCategoriaLote,
  useRetentarMediaItem,
  useRetentarTodos,
} from './hooks/useDownloadsVideo'
import type {
  AtualizarMetadataInput,
  FiltrosMediaItem,
  ItemDistribuicaoHorario,
  MediaItem,
} from './types'
import { alternarSelecao, aplicarSelecaoIntervalo } from './utils/selecaoIntervalo'

type ModoVisualizacaoDownloads = 'grid' | 'compacto' | 'galeria' | 'lista'

const MODOS_PERMITIDOS: readonly ModoVisualizacaoDownloads[] = [
  'grid',
  'compacto',
  'galeria',
  'lista',
]
const COLUNAS_GRID_PERMITIDAS = [2, 3, 4, 5, 6] as const
const COLUNAS_COMPACTO_PERMITIDAS = [1, 2, 3] as const
const POR_PAGINA_PERMITIDOS = [25, 50, 100] as const

/** Vídeos enviados pelo Upload Manual têm tela própria; aqui só entram quando o filtro pede. */
const ORIGEM_PADRAO_DOWNLOADS = 'downloads'
export default function DownloadsVideo() {
  useSEO({
    title: 'Downloads de Vídeos',
    description:
      'Gerencie e monitore os downloads de vídeos sociais, metadados enriquecidos, categorias e status de sincronização.',
    keywords: 'downloads de videos, tiktok, twitter, instagram, youtube, cirqueirax',
  })

  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')
  const podeCategorizar = usuarioPodeCategorizar(usuario)
  const ehAdmin = usuarioEhAdministrador(usuario)
  const [acessoRedesAberto, setAcessoRedesAberto] = useState(false)
  const [preparandoZip, setPreparandoZip] = useState(false)

  const [pagina, setPagina] = useState(1)
  const [busca, setBusca] = useState('')
  const [statusFiltro, setStatusFiltro] = useState<string>('')
  const [origemFiltro, setOrigemFiltro] = useState<string>('')
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('')
  const [selecionados, setSelecionados] = useState<string[]>([])
  const [ancoraSelecao, setAncoraSelecao] = useState<string | null>(null)

  const [porPagina, setPorPagina] = useLocalStorageState<number>(
    CHAVES_STORAGE.DOWNLOADS_POR_PAGINA,
    50,
    { valoresPermitidos: POR_PAGINA_PERMITIDOS }
  )

  const [modoVisualizacao, setModoVisualizacao] = useLocalStorageState<ModoVisualizacaoDownloads>(
    CHAVES_STORAGE.DOWNLOADS_MODO_VISUALIZACAO,
    'grid',
    { valoresPermitidos: MODOS_PERMITIDOS }
  )

  const [colunasGrid, setColunasGrid] = useLocalStorageState<number>(
    CHAVES_STORAGE.DOWNLOADS_COLUNAS_GRID,
    5,
    { valoresPermitidos: COLUNAS_GRID_PERMITIDAS }
  )

  const [colunasCompacto, setColunasCompacto] = useLocalStorageState<number>(
    CHAVES_STORAGE.DOWNLOADS_COLUNAS_COMPACTO,
    2,
    { valoresPermitidos: COLUNAS_COMPACTO_PERMITIDAS }
  )

  const [itemVisualizar, setItemVisualizar] = useState<MediaItem | null>(null)
  const [itemEditarMetadata, setItemEditarMetadata] = useState<MediaItem | null>(null)
  const [abaInicialEditarMetadata, setAbaInicialEditarMetadata] = useState<
    'geral' | 'data' | 'duracao' | 'capa'
  >('geral')

  const [modalDistribuirAberto, setModalDistribuirAberto] = useState(false)
  const [modalCategorizarAberto, setModalCategorizarAberto] = useState(false)
  const [categoriaAlvoUuid, setCategoriaAlvoUuid] = useState<string | null>(null)
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState<string>('')

  const [modalConfirmarApagar, setModalConfirmarApagar] = useState(false)
  const [itemApagarAlvo, setItemApagarAlvo] = useState<string | null>(null)

  const [modalConfirmarRebaixar, setModalConfirmarRebaixar] = useState(false)
  const [modalRemoverCategoriaAberto, setModalRemoverCategoriaAberto] = useState(false)
  const [itemRebaixarAlvo, setItemRebaixarAlvo] = useState<string | null>(null)

  const filtros = useMemo<FiltrosMediaItem>(() => {
    const obj: FiltrosMediaItem = {
      pagina,
      porPagina,
      tipo: 'video',
      ordenacao: 'dataExibicao',
      direcao: 'DESC',
    }
    if (busca.trim()) {
      obj.busca = busca.trim()
    }
    if (statusFiltro) {
      obj.status = statusFiltro
    }
    obj.origem = origemFiltro || ORIGEM_PADRAO_DOWNLOADS
    if (categoriaFiltro) {
      obj.categoriaId = categoriaFiltro
    }
    return obj
  }, [pagina, porPagina, busca, statusFiltro, origemFiltro, categoriaFiltro])

  const { data: respostaPaginada, isLoading, isFetching, refetch } = useMediaItens(filtros)
  const { data: categorias = [] } = useCategorias()

  const { mutate: categorizarLoteMutate, isPending: pendenteCategorizarLote } = useCategorizarLote()
  const { mutate: classificarIndividualMutate, isPending: pendenteClassificarIndividual } =
    useClassificarIndividual()
  const { mutate: rebaixarLoteMutate, isPending: pendenteRebaixar } = useRebaixarLote()
  const { mutate: apagarLoteMutate, isPending: pendenteApagar } = useApagarLote()
  const { mutate: removerCategoriaLoteMutate, isPending: pendenteRemoverCategoria } =
    useRemoverCategoriaLote()
  const { mutate: atualizarMetadataMutate, isPending: pendenteMetadata } = useAtualizarMetadata()
  const { mutate: distribuirHorariosMutate, isPending: pendenteDistribuir } =
    useDistribuirHorariosLote()
  const { mutate: retentarItemMutate } = useRetentarMediaItem()
  const { mutate: retentarTodosMutate, isPending: pendenteRetentarTodos } = useRetentarTodos()
  const { mutate: forcarGoogleFotosMutate } = useForcarGoogleFotos()

  const handleForcarGoogleFotos = useCallback(
    (item: MediaItem) => {
      forcarGoogleFotosMutate({ uuid: item.uuid, categoriaId: item.categoriaId ?? undefined })
    },
    [forcarGoogleFotosMutate]
  )

  const itens = respostaPaginada?.data ?? []
  const total = respostaPaginada?.total ?? 0
  const limitePorPagina = respostaPaginada?.porPagina ?? porPagina
  const totalPaginas = Math.ceil(total / limitePorPagina) || 1

  const itensSelecionados = useMemo(
    () => itens.filter((i) => selecionados.includes(i.uuid)),
    [itens, selecionados]
  )

  const concluidosCount = useMemo(
    () => itens.filter((i) => i.status === 'concluido' || i.status === 'distribuido_local').length,
    [itens]
  )
  const processandoCount = useMemo(
    () =>
      itens.filter((i) =>
        ['baixando', 'recebido', 'em_fila', 'distribuindo', 'enviando_google_fotos'].includes(
          i.status
        )
      ).length,
    [itens]
  )
  const errosCount = useMemo(() => itens.filter((i) => i.status === 'erro').length, [itens])
  const temItensComErro = errosCount > 0
  const filtrosAtivos = Boolean(busca.trim() || statusFiltro || origemFiltro || categoriaFiltro)

  const handleLimparFiltros = () => {
    setBusca('')
    setStatusFiltro('')
    setOrigemFiltro('')
    setCategoriaFiltro('')
    setPagina(1)
  }

  const handleFiltrarRapidoStatus = (status: string) => {
    setStatusFiltro((prev) => (prev === status ? '' : status))
    setPagina(1)
  }

  const handleToggleSelect = useCallback((uuid: string) => {
    setAncoraSelecao(uuid)
    setSelecionados((prev) => alternarSelecao(prev, uuid))
  }, [])

  const handleSelecionarIntervalo = useCallback(
    (uuid: string) => {
      const ordem = itens.map((item) => item.uuid)
      setSelecionados((prev) => aplicarSelecaoIntervalo(ordem, prev, ancoraSelecao, uuid))
      setAncoraSelecao(uuid)
    },
    [itens, ancoraSelecao]
  )

  const handleToggleSelectAll = useCallback(() => {
    if (selecionados.length === itens.length) {
      setSelecionados([])
    } else {
      setSelecionados(itens.map((item) => item.uuid))
    }
  }, [selecionados.length, itens])

  const handleLimparSelecao = useCallback(() => {
    setSelecionados([])
    setAncoraSelecao(null)
  }, [])

  const handleBaixarZip = useCallback(async () => {
    setPreparandoZip(true)
    try {
      const pedido = await baixarVariosEmZip(selecionados)
      const tamanhoGb = pedido.tamanhoBytes / 1024 ** 3
      const tamanho =
        tamanhoGb >= 1
          ? `${tamanhoGb.toFixed(1)} GB`
          : `${Math.max(1, Math.round(pedido.tamanhoBytes / 1024 ** 2))} MB`
      addToast({
        title: `Baixando ${pedido.quantidade} arquivo(s) em .zip (${tamanho})`,
        description:
          pedido.ignorados > 0
            ? `${pedido.ignorados} item(ns) ficaram de fora porque o arquivo não está mais no servidor.`
            : 'Acompanhe o progresso na barra de downloads do navegador.',
        type: 'success',
      })
    } catch (erro) {
      const resposta = (erro as { response?: { data?: { error?: unknown } } })?.response?.data
      addToast({
        title:
          typeof resposta?.error === 'string'
            ? resposta.error
            : 'Não foi possível preparar o .zip.',
        type: 'error',
      })
    } finally {
      setPreparandoZip(false)
    }
  }, [selecionados])

  const nomeCategoriaFiltro = useMemo(() => {
    if (categoriaFiltro === 'sem_categoria') return 'Sem Categoria'
    if (categoriaFiltro === 'com_categoria') return 'Categorizados'
    if (categoriaFiltro) {
      const cat = categorias.find((c) => c.uuid === categoriaFiltro)
      return cat?.nome || 'Categoria Selecionada'
    }
    return ''
  }, [categoriaFiltro, categorias])

  const handleSelectSomenteSemCategoria = useCallback(() => {
    const uuidsSemCategoria = itens
      .filter((it) => !it.categoriaId && !it.categoria)
      .map((it) => it.uuid)
    if (uuidsSemCategoria.length === 0) return

    setSelecionados((prev) => {
      const todosJaMarcados = uuidsSemCategoria.every((id) => prev.includes(id))
      if (todosJaMarcados) {
        return prev.filter((id) => !uuidsSemCategoria.includes(id))
      }
      return Array.from(new Set([...prev, ...uuidsSemCategoria]))
    })
  }, [itens])

  const handleSelectSomenteCategorizados = useCallback(() => {
    const uuidsCategorizados = itens
      .filter((it) => Boolean(it.categoriaId || it.categoria))
      .map((it) => it.uuid)
    if (uuidsCategorizados.length === 0) return

    setSelecionados((prev) => {
      const todosJaMarcados = uuidsCategorizados.every((id) => prev.includes(id))
      if (todosJaMarcados) {
        return prev.filter((id) => !uuidsCategorizados.includes(id))
      }
      return Array.from(new Set([...prev, ...uuidsCategorizados]))
    })
  }, [itens])

  const handleAbrirEditarMetadata = (
    item: MediaItem,
    aba: 'geral' | 'data' | 'duracao' | 'capa' = 'geral'
  ) => {
    setItemEditarMetadata(item)
    setAbaInicialEditarMetadata(aba)
  }

  const handleSalvarMetadata = (input: AtualizarMetadataInput) => {
    if (!itemEditarMetadata) return
    atualizarMetadataMutate(
      {
        uuid: itemEditarMetadata.uuid,
        input,
      },
      {
        onSuccess: () => {
          setItemEditarMetadata(null)
        },
      }
    )
  }

  const handleSalvarDistribuicaoLote = (itensDistribuicao: ItemDistribuicaoHorario[]) => {
    distribuirHorariosMutate(
      { itens: itensDistribuicao },
      {
        onSuccess: () => {
          setModalDistribuirAberto(false)
          setSelecionados([])
        },
      }
    )
  }

  const handleAbrirCategorizarIndividual = (item: MediaItem) => {
    setCategoriaAlvoUuid(item.uuid)
    setCategoriaSelecionadaId(item.categoriaId || '')
    setModalCategorizarAberto(true)
  }

  const handleAbrirCategorizarLote = () => {
    setCategoriaAlvoUuid(null)
    setCategoriaSelecionadaId('')
    setModalCategorizarAberto(true)
  }

  const handleConfirmarCategorizar = () => {
    if (!categoriaSelecionadaId) return

    if (categoriaAlvoUuid) {
      classificarIndividualMutate(
        {
          uuid: categoriaAlvoUuid,
          categoriaId: categoriaSelecionadaId,
        },
        {
          onSuccess: () => {
            setModalCategorizarAberto(false)
            setCategoriaAlvoUuid(null)
          },
        }
      )
    } else if (selecionados.length > 0) {
      categorizarLoteMutate(
        {
          uuids: selecionados,
          categoriaId: categoriaSelecionadaId,
        },
        {
          onSuccess: () => {
            setModalCategorizarAberto(false)
            setSelecionados([])
          },
        }
      )
    }
  }

  const handleAbrirApagarIndividual = (uuid: string) => {
    setItemApagarAlvo(uuid)
    setModalConfirmarApagar(true)
  }

  const handleAbrirApagarLote = () => {
    setItemApagarAlvo(null)
    setModalConfirmarApagar(true)
  }

  const handleConfirmarApagar = () => {
    const uuidsParaApagar = itemApagarAlvo ? [itemApagarAlvo] : selecionados
    if (uuidsParaApagar.length === 0) return

    apagarLoteMutate(
      { uuids: uuidsParaApagar },
      {
        onSuccess: () => {
          setModalConfirmarApagar(false)
          setItemApagarAlvo(null)
          setSelecionados((prev) => prev.filter((id) => !uuidsParaApagar.includes(id)))
        },
      }
    )
  }

  const handleConfirmarRemoverCategoria = () => {
    if (selecionados.length === 0) return

    removerCategoriaLoteMutate(
      { uuids: selecionados },
      { onSuccess: () => setModalRemoverCategoriaAberto(false) }
    )
  }

  const handleAbrirRebaixarIndividual = (uuid: string) => {
    setItemRebaixarAlvo(uuid)
    setModalConfirmarRebaixar(true)
  }

  const handleAbrirRebaixarLote = () => {
    setItemRebaixarAlvo(null)
    setModalConfirmarRebaixar(true)
  }

  const handleConfirmarRebaixar = () => {
    const uuidsParaRebaixar = itemRebaixarAlvo ? [itemRebaixarAlvo] : selecionados
    if (uuidsParaRebaixar.length === 0) return

    // Fecha o modal na hora: o progresso aparece no toast de carregamento e no status do card
    setModalConfirmarRebaixar(false)
    setItemRebaixarAlvo(null)
    setSelecionados((prev) => prev.filter((id) => !uuidsParaRebaixar.includes(id)))
    rebaixarLoteMutate({ uuids: uuidsParaRebaixar })
  }

  return (
    <Box w="full" maxW="1680px" mx="auto" py={{ base: 4, md: 6 }} px={{ base: 3, md: 6 }}>
      <VStack w="full" gap={6} alignItems="stretch">
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          justify="space-between"
          align={{ base: 'stretch', sm: 'center' }}
          gap={4}
        >
          <VStack align="start" gap={1}>
            <HStack gap={2.5} align="center" flexWrap="wrap">
              <Box
                p={2}
                borderRadius="full"
                bg="cirqueira.brand.500/15"
                color="cirqueira.brand.400"
                display="inline-flex"
              >
                <Video size={22} strokeWidth={2.2} />
              </Box>
              <Text as="h1" fontSize={{ base: 'xl', md: '2xl' }} fontWeight="black" color="fg">
                Downloads de Vídeo
              </Text>
              <HStack gap={1.5} pl={1}>
                <Badge size="sm" variant="subtle" colorPalette="brand">
                  {total} {total === 1 ? 'mídia' : 'mídias'}
                </Badge>
                {concluidosCount > 0 && (
                  <Badge size="sm" variant="subtle" colorPalette="green">
                    {concluidosCount} prontas
                  </Badge>
                )}
                {processandoCount > 0 && (
                  <Badge size="sm" variant="subtle" colorPalette="blue">
                    {processandoCount} na fila
                  </Badge>
                )}
                {errosCount > 0 && (
                  <Badge size="sm" variant="subtle" colorPalette="red">
                    {errosCount} erros
                  </Badge>
                )}
              </HStack>
            </HStack>
            <Text fontSize="xs" color="fg.subtle">
              {podeGoogleFotos
                ? 'Downloads inteligentes com extração de metadados, corte e sincronização com Google Fotos'
                : 'Downloads inteligentes com extração de metadados e corte de vídeos'}
            </Text>
          </VStack>

          <HStack gap={2} flexWrap="wrap">
            <HStack
              bg="bg.panel"
              borderWidth="1px"
              borderColor="border.subtle"
              px={3}
              py={1.5}
              borderRadius="full"
              fontSize="xs"
              color="fg.subtle"
              display={{ base: 'none', md: 'flex' }}
            >
              <Box w={2} h={2} borderRadius="full" bg="cirqueira.green.500" />
              <Text as="span">Motor yt-dlp • Pipeline Ativo</Text>
              <Box as="span" color="cirqueira.green.500" display="inline-flex">
                <CheckCircle2 size={11} color="currentColor" />
              </Box>
            </HStack>

            {ehAdmin && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAcessoRedesAberto(true)}
                borderRadius="full"
                title="Cookies de login usados para baixar posts que pedem conta"
              >
                <KeyRound size={14} style={{ marginRight: '6px' }} />
                <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                  Acesso às redes
                </Text>
              </Button>
            )}

            {temItensComErro && (
              <Button
                size="sm"
                colorPalette="amber"
                variant="subtle"
                disabled={pendenteRetentarTodos}
                onClick={() => retentarTodosMutate()}
                borderRadius="full"
              >
                {pendenteRetentarTodos ? (
                  <Loader2
                    size={14}
                    style={{ animation: 'spin 1s linear infinite', marginRight: '6px' }}
                  />
                ) : (
                  <RotateCcw size={14} style={{ marginRight: '6px' }} />
                )}
                <Text as="span">Retentar Falhas</Text>
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              disabled={isFetching}
              onClick={() => refetch()}
              borderRadius="full"
            >
              <RefreshCw
                size={14}
                style={{
                  animation: isFetching ? 'spin 1s linear infinite' : 'none',
                  marginRight: '6px',
                }}
              />
              <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                {isFetching ? 'Atualizando...' : 'Atualizar'}
              </Text>
            </Button>
          </HStack>
        </Flex>

        <CampoNovoLink onDownloadIniciado={() => refetch()} />

        {ehAdmin && (
          <ModalAcessoRedes
            aberto={acessoRedesAberto}
            onFechar={() => setAcessoRedesAberto(false)}
          />
        )}

        <PainelFilaDownloads onRefetch={() => refetch()} />

        <Flex
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'stretch', md: 'center' }}
          justify="space-between"
          gap={3}
          bg="bg.panel"
          p={3}
          borderRadius="8px"
          borderWidth="1px"
          borderColor="border.subtle"
          shadow="sm"
        >
          <HStack gap={2} flex={1} flexWrap="wrap">
            <Box
              position="relative"
              flex={1}
              minW={{ base: 'full', sm: '220px' }}
              maxW={{ base: 'full', md: '360px' }}
            >
              <Box
                position="absolute"
                left={3}
                top="50%"
                transform="translateY(-50%)"
                pointerEvents="none"
                zIndex={2}
                color="fg.subtle"
              >
                <Search size={14} />
              </Box>
              <Input
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value)
                  setPagina(1)
                }}
                placeholder="Buscar por título ou canal..."
                bg="bg.muted"
                borderColor="border.subtle"
                fontSize="xs"
                h={9}
                pl={8}
                pr={busca ? 7 : 3}
                borderRadius="full"
              />
              {busca && (
                <Button
                  size="xs"
                  variant="ghost"
                  position="absolute"
                  right={1}
                  top="50%"
                  transform="translateY(-50%)"
                  onClick={() => {
                    setBusca('')
                    setPagina(1)
                  }}
                  p={0.5}
                  borderRadius="full"
                  aria-label="Limpar busca"
                >
                  <X size={13} />
                </Button>
              )}
            </Box>

            {podeCategorizar && (
              <Box w={{ base: 'full', sm: '48' }}>
                <NativeSelect.Root size="sm" w="full">
                  <NativeSelect.Field
                    value={categoriaFiltro}
                    onChange={(e) => {
                      setCategoriaFiltro(e.target.value)
                      setPagina(1)
                    }}
                    bg="bg.muted"
                    borderColor="border.subtle"
                    borderRadius="8px"
                    fontSize="xs"
                    h={9}
                  >
                    <option value="">Todas as categorias</option>
                    <option value="sem_categoria">⚠️ Sem categoria</option>
                    <option value="com_categoria">✓ Categorizados</option>
                    {categorias.length > 0 && (
                      <optgroup label="Categorias cadastradas">
                        {categorias.map((cat) => (
                          <option key={cat.uuid} value={cat.uuid}>
                            {cat.nome}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
            )}

            <Box w={{ base: 'full', sm: '40' }}>
              <NativeSelect.Root size="sm" w="full">
                <NativeSelect.Field
                  value={origemFiltro}
                  onChange={(e) => {
                    setOrigemFiltro(e.target.value)
                    setPagina(1)
                  }}
                  bg="bg.muted"
                  borderColor="border.subtle"
                  borderRadius="8px"
                  fontSize="xs"
                  h={9}
                >
                  <option value="">Downloads e Telegram</option>
                  <option value="download">Download de Vídeo</option>
                  <option value="bot_telegram">Bot Telegram</option>
                  <option value="manual">Upload Manual (Vídeo)</option>
                  <option value="todas">Todas as origens</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>

            <HStack gap={1} display={{ base: 'none', xl: 'flex' }}>
              <Button
                size="xs"
                variant={statusFiltro === '' ? 'solid' : 'ghost'}
                colorPalette={statusFiltro === '' ? 'brand' : 'gray'}
                onClick={() => handleFiltrarRapidoStatus('')}
                borderRadius="full"
                fontSize="xs"
                h={8}
                px={3}
              >
                Todos
              </Button>
              <Button
                size="xs"
                variant={statusFiltro === 'concluido' ? 'solid' : 'ghost'}
                colorPalette={statusFiltro === 'concluido' ? 'brand' : 'gray'}
                onClick={() => handleFiltrarRapidoStatus('concluido')}
                borderRadius="full"
                fontSize="xs"
                h={8}
                px={3}
              >
                Concluídos
              </Button>
              <Button
                size="xs"
                variant={statusFiltro === 'baixando' ? 'solid' : 'ghost'}
                colorPalette={statusFiltro === 'baixando' ? 'brand' : 'gray'}
                onClick={() => handleFiltrarRapidoStatus('baixando')}
                borderRadius="full"
                fontSize="xs"
                h={8}
                px={3}
              >
                Baixando
              </Button>
              <Button
                size="xs"
                variant={statusFiltro === 'erro' ? 'solid' : 'ghost'}
                colorPalette={statusFiltro === 'erro' ? 'red' : 'gray'}
                onClick={() => handleFiltrarRapidoStatus('erro')}
                borderRadius="full"
                fontSize="xs"
                h={8}
                px={3}
              >
                Com Erro
              </Button>
              <Button
                size="xs"
                variant={
                  statusFiltro === 'arquivo_removido' || statusFiltro === 'arquivo_expurgado'
                    ? 'solid'
                    : 'ghost'
                }
                colorPalette={
                  statusFiltro === 'arquivo_removido' || statusFiltro === 'arquivo_expurgado'
                    ? 'orange'
                    : 'gray'
                }
                onClick={() => handleFiltrarRapidoStatus('arquivo_removido')}
                borderRadius="full"
                fontSize="xs"
                h={8}
                px={3}
              >
                Arquivo Removido
              </Button>
            </HStack>

            <Box w={{ base: 'full', sm: '36' }} display={{ base: 'block', xl: 'none' }}>
              <NativeSelect.Root size="sm" w="full">
                <NativeSelect.Field
                  value={statusFiltro}
                  onChange={(e) => {
                    setStatusFiltro(e.target.value)
                    setPagina(1)
                  }}
                  bg="bg.muted"
                  borderColor="border.subtle"
                  borderRadius="8px"
                  fontSize="xs"
                  h={9}
                >
                  <option value="">Todos os status</option>
                  <option value="concluido">Concluídos</option>
                  <option value="arquivo_removido">Arquivo Removido</option>
                  <option value="baixando">Baixando</option>
                  <option value="em_fila">Em Fila</option>
                  <option value="erro">Com Erro</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>

            {filtrosAtivos && (
              <Button
                size="xs"
                variant="ghost"
                onClick={handleLimparFiltros}
                fontSize="xs"
                borderRadius="full"
                color="fg.subtle"
                _hover={{ color: 'fg' }}
                h={9}
              >
                <X size={13} style={{ marginRight: '4px' }} />
                Limpar
              </Button>
            )}
          </HStack>

          <HStack gap={2} flexWrap="wrap" justify="flex-end">
            {(modoVisualizacao === 'grid' || modoVisualizacao === 'galeria') && (
              <HStack
                gap={0.5}
                bg="bg.muted"
                p={1}
                borderRadius="full"
                borderWidth="1px"
                borderColor="border.subtle"
                display={{ base: 'none', lg: 'flex' }}
                title="Atalhos de quantos cards aparecem por linha"
              >
                <Text
                  fontSize="10px"
                  fontWeight="bold"
                  color="fg.subtle"
                  px={1.5}
                  textTransform="uppercase"
                  letterSpacing="wider"
                >
                  Por linha:
                </Text>
                {[2, 3, 4, 5, 6].map((qtd) => (
                  <Button
                    key={qtd}
                    size="2xs"
                    variant={colunasGrid === qtd ? 'solid' : 'ghost'}
                    colorPalette={colunasGrid === qtd ? 'brand' : 'gray'}
                    onClick={() => setColunasGrid(qtd)}
                    borderRadius="full"
                    h={6}
                    minW={6}
                    px={1.5}
                    fontSize="11px"
                    fontWeight="bold"
                    title={`${qtd} cards por linha`}
                  >
                    {qtd}
                  </Button>
                ))}
              </HStack>
            )}

            {modoVisualizacao === 'compacto' && (
              <HStack
                gap={0.5}
                bg="bg.muted"
                p={1}
                borderRadius="full"
                borderWidth="1px"
                borderColor="border.subtle"
                display={{ base: 'none', lg: 'flex' }}
                title="Atalhos de quantos cards compactos aparecem por linha"
              >
                <Text
                  fontSize="10px"
                  fontWeight="bold"
                  color="fg.subtle"
                  px={1.5}
                  textTransform="uppercase"
                  letterSpacing="wider"
                >
                  Por linha:
                </Text>
                {[1, 2, 3].map((qtd) => (
                  <Button
                    key={qtd}
                    size="2xs"
                    variant={colunasCompacto === qtd ? 'solid' : 'ghost'}
                    colorPalette={colunasCompacto === qtd ? 'brand' : 'gray'}
                    onClick={() => setColunasCompacto(qtd)}
                    borderRadius="full"
                    h={6}
                    minW={6}
                    px={1.5}
                    fontSize="11px"
                    fontWeight="bold"
                    title={`${qtd} ${qtd === 1 ? 'item' : 'itens'} por linha`}
                  >
                    {qtd}
                  </Button>
                ))}
              </HStack>
            )}

            <HStack
              gap={0.5}
              bg="bg.muted"
              p={1}
              borderRadius="full"
              borderWidth="1px"
              borderColor="border.subtle"
            >
              <Button
                size="2xs"
                variant={modoVisualizacao === 'grid' ? 'solid' : 'ghost'}
                colorPalette={modoVisualizacao === 'grid' ? 'brand' : 'gray'}
                onClick={() => setModoVisualizacao('grid')}
                borderRadius="full"
                h={7}
                px={2}
                fontSize="xs"
                title="Visualização em Grade (Cards Completos)"
              >
                <HStack gap={1.5}>
                  <LayoutGrid size={14} />
                  <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                    Grade
                  </Text>
                </HStack>
              </Button>

              <Button
                size="2xs"
                variant={modoVisualizacao === 'compacto' ? 'solid' : 'ghost'}
                colorPalette={modoVisualizacao === 'compacto' ? 'brand' : 'gray'}
                onClick={() => setModoVisualizacao('compacto')}
                borderRadius="full"
                h={7}
                px={2}
                fontSize="xs"
                title="Visualização Compacta (Cards Horizontais)"
              >
                <HStack gap={1.5}>
                  <Rows3 size={14} />
                  <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                    Compacto
                  </Text>
                </HStack>
              </Button>

              <Button
                size="2xs"
                variant={modoVisualizacao === 'galeria' ? 'solid' : 'ghost'}
                colorPalette={modoVisualizacao === 'galeria' ? 'brand' : 'gray'}
                onClick={() => setModoVisualizacao('galeria')}
                borderRadius="full"
                h={7}
                px={2}
                fontSize="xs"
                title="Visualização em Galeria / Mosaico (Foco nas Capas)"
              >
                <HStack gap={1.5}>
                  <Grid2X2 size={14} />
                  <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                    Galeria
                  </Text>
                </HStack>
              </Button>

              <Button
                size="2xs"
                variant={modoVisualizacao === 'lista' ? 'solid' : 'ghost'}
                colorPalette={modoVisualizacao === 'lista' ? 'brand' : 'gray'}
                onClick={() => setModoVisualizacao('lista')}
                borderRadius="full"
                h={7}
                px={2}
                fontSize="xs"
                title="Visualização em Lista / Tabela Detalhada"
              >
                <HStack gap={1.5}>
                  <List size={14} />
                  <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                    Lista
                  </Text>
                </HStack>
              </Button>
            </HStack>
          </HStack>
        </Flex>

        {podeCategorizar && (
          <Flex align="center" justify="space-between" gap={2} px={1} flexWrap="wrap">
            <HStack gap={1.5} flexWrap="wrap" align="center">
              <Text
                fontSize="11px"
                fontWeight="bold"
                color="fg.subtle"
                textTransform="uppercase"
                letterSpacing="wider"
              >
                Categoria:
              </Text>
              <Button
                size="xs"
                variant={categoriaFiltro === '' ? 'solid' : 'ghost'}
                colorPalette={categoriaFiltro === '' ? 'brand' : 'gray'}
                onClick={() => {
                  setCategoriaFiltro('')
                  setPagina(1)
                }}
                borderRadius="full"
                fontSize="xs"
                h={7}
                px={2.5}
              >
                Todas
              </Button>
              <Button
                size="xs"
                variant={categoriaFiltro === 'sem_categoria' ? 'solid' : 'ghost'}
                colorPalette={categoriaFiltro === 'sem_categoria' ? 'amber' : 'gray'}
                onClick={() => {
                  setCategoriaFiltro((prev) => (prev === 'sem_categoria' ? '' : 'sem_categoria'))
                  setPagina(1)
                }}
                borderRadius="full"
                fontSize="xs"
                h={7}
                px={2.5}
              >
                <HStack gap={1}>
                  <Tag size={12} />
                  <Text as="span">Sem Categoria</Text>
                </HStack>
              </Button>
              <Button
                size="xs"
                variant={categoriaFiltro === 'com_categoria' ? 'solid' : 'ghost'}
                colorPalette={categoriaFiltro === 'com_categoria' ? 'purple' : 'gray'}
                onClick={() => {
                  setCategoriaFiltro((prev) => (prev === 'com_categoria' ? '' : 'com_categoria'))
                  setPagina(1)
                }}
                borderRadius="full"
                fontSize="xs"
                h={7}
                px={2.5}
              >
                <HStack gap={1}>
                  <FolderCheck size={12} />
                  <Text as="span">Categorizados</Text>
                </HStack>
              </Button>

              {categorias.slice(0, 5).map((cat) => (
                <Button
                  key={cat.uuid}
                  size="xs"
                  variant={categoriaFiltro === cat.uuid ? 'solid' : 'ghost'}
                  colorPalette={categoriaFiltro === cat.uuid ? 'brand' : 'gray'}
                  onClick={() => {
                    setCategoriaFiltro((prev) => (prev === cat.uuid ? '' : cat.uuid))
                    setPagina(1)
                  }}
                  borderRadius="full"
                  fontSize="xs"
                  h={7}
                  px={2.5}
                  display={{ base: 'none', lg: 'inline-flex' }}
                >
                  {cat.nome}
                </Button>
              ))}
            </HStack>
          </Flex>
        )}

        <Box w="full">
          {modoVisualizacao !== 'lista' ? (
            <GridVideos
              itens={itens}
              carregando={isLoading}
              selecionados={selecionados}
              variante={modoVisualizacao}
              colunas={modoVisualizacao === 'compacto' ? colunasCompacto : colunasGrid}
              categoriaFiltro={podeCategorizar ? categoriaFiltro : ''}
              nomeCategoriaFiltro={podeCategorizar ? nomeCategoriaFiltro : ''}
              onToggleSelect={handleToggleSelect}
              onSelecionarIntervalo={handleSelecionarIntervalo}
              onToggleSelectAll={handleToggleSelectAll}
              onSelectSomenteSemCategoria={
                podeCategorizar ? handleSelectSomenteSemCategoria : undefined
              }
              onSelectSomenteCategorizados={
                podeCategorizar ? handleSelectSomenteCategorizados : undefined
              }
              onLimparSelecao={handleLimparSelecao}
              onVisualizar={(item) => setItemVisualizar(item)}
              onEditarMetadata={handleAbrirEditarMetadata}
              onCategorizar={podeCategorizar ? handleAbrirCategorizarIndividual : undefined}
              onRebaixar={handleAbrirRebaixarIndividual}
              onRetentar={(uuid) => retentarItemMutate(uuid)}
              onApagar={handleAbrirApagarIndividual}
              onForcarGoogleFotos={podeGoogleFotos ? handleForcarGoogleFotos : undefined}
            />
          ) : (
            <TabelaVideos
              itens={itens}
              carregando={isLoading}
              selecionados={selecionados}
              categoriaFiltro={podeCategorizar ? categoriaFiltro : ''}
              nomeCategoriaFiltro={podeCategorizar ? nomeCategoriaFiltro : ''}
              onToggleSelect={handleToggleSelect}
              onSelecionarIntervalo={handleSelecionarIntervalo}
              onToggleSelectAll={handleToggleSelectAll}
              onSelectSomenteSemCategoria={
                podeCategorizar ? handleSelectSomenteSemCategoria : undefined
              }
              onSelectSomenteCategorizados={
                podeCategorizar ? handleSelectSomenteCategorizados : undefined
              }
              onLimparSelecao={handleLimparSelecao}
              onVisualizar={(item) => setItemVisualizar(item)}
              onEditarMetadata={handleAbrirEditarMetadata}
              onCategorizar={podeCategorizar ? handleAbrirCategorizarIndividual : undefined}
              onRebaixar={handleAbrirRebaixarIndividual}
              onRetentar={(uuid) => retentarItemMutate(uuid)}
              onApagar={handleAbrirApagarIndividual}
              onForcarGoogleFotos={podeGoogleFotos ? handleForcarGoogleFotos : undefined}
            />
          )}
        </Box>

        {total > 0 && (
          <Flex
            direction={{ base: 'column', sm: 'row' }}
            align="center"
            justify="space-between"
            gap={4}
            pt={3}
            borderTopWidth="1px"
            borderColor="border.subtle"
            flexWrap="wrap"
          >
            <HStack gap={4} align="center" flexWrap="wrap">
              <Text fontSize="xs" color="fg.subtle">
                Mostrando {itens.length} de {total} registros (Página {pagina} de {totalPaginas})
              </Text>

              <HStack gap={1} align="center">
                <Text fontSize="xs" color="fg.subtle">
                  Por página:
                </Text>
                {[25, 50, 100].map((qtd) => (
                  <Button
                    key={qtd}
                    size="xs"
                    variant={porPagina === qtd ? 'solid' : 'ghost'}
                    colorPalette={porPagina === qtd ? 'brand' : undefined}
                    onClick={() => {
                      setPorPagina(qtd)
                      setPagina(1)
                    }}
                    borderRadius="full"
                    h={6}
                    px={2}
                    fontSize="xs"
                  >
                    {qtd}
                  </Button>
                ))}
              </HStack>
            </HStack>

            <HStack gap={2}>
              <Button
                size="sm"
                variant="outline"
                disabled={pagina <= 1 || isFetching}
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                borderRadius="full"
              >
                <ChevronLeft size={16} style={{ marginRight: '4px' }} />
                <Text as="span">Anterior</Text>
              </Button>

              <Button
                size="sm"
                variant="outline"
                disabled={pagina >= totalPaginas || isFetching}
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                borderRadius="full"
              >
                <Text as="span">Próxima</Text>
                <ChevronRight size={16} style={{ marginLeft: '4px' }} />
              </Button>
            </HStack>
          </Flex>
        )}

        <BarraAcoesEmLote
          totalSelecionados={selecionados.length}
          selecionados={selecionados}
          onLimparSelecao={handleLimparSelecao}
          onDistribuirHorariosLote={() => setModalDistribuirAberto(true)}
          onCategorizarLote={podeCategorizar ? handleAbrirCategorizarLote : undefined}
          onRemoverCategoriaLote={
            podeCategorizar ? () => setModalRemoverCategoriaAberto(true) : undefined
          }
          onRebaixarLote={handleAbrirRebaixarLote}
          onApagarLote={handleAbrirApagarLote}
          onBaixarZip={handleBaixarZip}
          preparandoZip={preparandoZip}
          processando={
            pendenteCategorizarLote ||
            pendenteRebaixar ||
            pendenteApagar ||
            pendenteDistribuir ||
            pendenteRemoverCategoria
          }
        />

        <ModalDistribuirHorariosLote
          aberto={modalDistribuirAberto}
          itens={itensSelecionados}
          onFechar={() => setModalDistribuirAberto(false)}
          onSalvar={handleSalvarDistribuicaoLote}
          pendente={pendenteDistribuir}
        />

        <ModalEditarMetadata
          item={itemEditarMetadata}
          aberto={Boolean(itemEditarMetadata)}
          onFechar={() => setItemEditarMetadata(null)}
          onSalvar={handleSalvarMetadata}
          pendente={pendenteMetadata}
          abaInicial={abaInicialEditarMetadata}
        />

        <Dialog.Root
          lazyMount
          unmountOnExit
          open={modalCategorizarAberto}
          onOpenChange={(e) => setModalCategorizarAberto(e.open)}
          placement="center"
          size="md"
        >
          <Portal>
            <Dialog.Backdrop bg="blackAlpha.800" />
            <Dialog.Positioner p={4}>
              <Dialog.Content
                bg="bg.panel"
                borderWidth="1px"
                borderColor="cirqueira.brand.500/30"
                color="fg"
                borderRadius="8px"
                shadow="0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(0, 186, 156, 0.2)"
                maxW="lg"
                overflow="hidden"
              >
                <Flex
                  align="center"
                  justify="space-between"
                  p={4}
                  px={5}
                  borderBottomWidth="1px"
                  borderColor="border.subtle"
                  bg="bg.muted/30"
                >
                  <HStack gap={3}>
                    <Box
                      p={2.5}
                      borderRadius="full"
                      bg="cirqueira.purple.500/15"
                      color="cirqueira.purple.400"
                      borderWidth="1px"
                      borderColor="cirqueira.purple.500/30"
                      display="inline-flex"
                    >
                      <FolderPlus size={20} />
                    </Box>
                    <VStack align="start" gap={0.5}>
                      <Dialog.Title fontSize="md" fontWeight="bold">
                        {categoriaAlvoUuid
                          ? 'Categorizar Vídeo'
                          : `Categorizar ${selecionados.length} Vídeos`}
                      </Dialog.Title>
                      <HStack gap={1.5}>
                        <Badge size="xs" variant="subtle" colorPalette="brand">
                          {categoriaAlvoUuid
                            ? '1 selecionado'
                            : `${selecionados.length} selecionados`}
                        </Badge>
                        <Text fontSize="11px" color="fg.subtle">
                          Selecione a categoria de destino
                        </Text>
                      </HStack>
                    </VStack>
                  </HStack>

                  <IconButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setModalCategorizarAberto(false)}
                    aria-label="Fechar"
                    borderRadius="full"
                    color="fg.subtle"
                    _hover={{ color: 'fg', bg: 'whiteAlpha.100' }}
                  >
                    <X size={16} />
                  </IconButton>
                </Flex>

                <Dialog.Body p={5}>
                  <VStack gap={3} alignItems="stretch">
                    <Text
                      fontSize="xs"
                      fontWeight="semibold"
                      color="fg.subtle"
                      textTransform="uppercase"
                      letterSpacing="wider"
                    >
                      Categorias Disponíveis
                    </Text>

                    {categorias.length === 0 ? (
                      <Box
                        p={6}
                        textAlign="center"
                        borderRadius="8px"
                        bg="bg.muted/30"
                        borderWidth="1px"
                        borderColor="border.subtle"
                      >
                        <Text fontSize="sm" color="fg.subtle">
                          Nenhuma categoria cadastrada ainda.
                        </Text>
                      </Box>
                    ) : (
                      <VStack gap={2} maxH="280px" overflowY="auto" pr={1} alignItems="stretch">
                        {categorias.map((cat) => {
                          const selecionada = categoriaSelecionadaId === cat.uuid
                          return (
                            <Box
                              key={cat.uuid}
                              as="button"
                              onClick={() => setCategoriaSelecionadaId(cat.uuid)}
                              onDoubleClick={() => {
                                setCategoriaSelecionadaId(cat.uuid)
                                handleConfirmarCategorizar()
                              }}
                              p={3}
                              px={3.5}
                              borderRadius="8px"
                              borderWidth="1.5px"
                              borderColor={selecionada ? 'cirqueira.brand.500' : 'border.subtle'}
                              bg={selecionada ? 'cirqueira.brand.500/10' : 'bg.muted/40'}
                              _hover={{
                                borderColor: selecionada
                                  ? 'cirqueira.brand.500'
                                  : 'border.emphasized',
                                bg: selecionada ? 'cirqueira.brand.500/15' : 'bg.muted/80',
                              }}
                              transition="all 0.15s ease"
                              textAlign="left"
                              w="full"
                              outline="none"
                            >
                              <Flex align="center" justify="space-between" gap={3}>
                                <HStack gap={3}>
                                  <Box
                                    p={2}
                                    borderRadius="8px"
                                    bg={selecionada ? 'cirqueira.brand.500/20' : 'bg.panel'}
                                    color={selecionada ? 'cirqueira.brand.400' : 'fg.subtle'}
                                    borderWidth="1px"
                                    borderColor={
                                      selecionada ? 'cirqueira.brand.500/30' : 'border.subtle'
                                    }
                                  >
                                    {podeGoogleFotos && cat.googlePhotosAlbumId ? (
                                      <Cloud size={16} />
                                    ) : (
                                      <Folder size={16} />
                                    )}
                                  </Box>
                                  <VStack align="start" gap={0.5}>
                                    <Text
                                      fontSize="sm"
                                      fontWeight="bold"
                                      color={selecionada ? 'fg' : 'fg.muted'}
                                    >
                                      {cat.nome}
                                    </Text>
                                    <HStack gap={1.5}>
                                      {podeGoogleFotos && cat.googlePhotosAlbumId ? (
                                        <Badge
                                          size="xs"
                                          variant="subtle"
                                          colorPalette="cyan"
                                          fontSize="10px"
                                        >
                                          Google Fotos + Local
                                        </Badge>
                                      ) : (
                                        <Badge
                                          size="xs"
                                          variant="subtle"
                                          colorPalette="gray"
                                          fontSize="10px"
                                        >
                                          Armazenamento Local
                                        </Badge>
                                      )}
                                    </HStack>
                                  </VStack>
                                </HStack>

                                {selecionada ? (
                                  <Box color="cirqueira.brand.400" display="inline-flex">
                                    <CheckCircle2 size={20} />
                                  </Box>
                                ) : (
                                  <Box
                                    w={5}
                                    h={5}
                                    borderRadius="full"
                                    borderWidth="1.5px"
                                    borderColor="border.subtle"
                                  />
                                )}
                              </Flex>
                            </Box>
                          )
                        })}
                      </VStack>
                    )}
                  </VStack>
                </Dialog.Body>

                <Dialog.Footer
                  p={4}
                  px={5}
                  borderTopWidth="1px"
                  borderColor="border.subtle"
                  bg="bg.muted/20"
                >
                  <HStack justify="space-between" w="full">
                    <Text
                      fontSize="11px"
                      color="fg.subtle"
                      display={{ base: 'none', sm: 'inline' }}
                    >
                      Dica: clique duplo para aplicar direto
                    </Text>
                    <HStack gap={2}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setModalCategorizarAberto(false)}
                        borderRadius="full"
                        fontSize="xs"
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        colorPalette="brand"
                        disabled={
                          !categoriaSelecionadaId ||
                          pendenteCategorizarLote ||
                          pendenteClassificarIndividual
                        }
                        onClick={handleConfirmarCategorizar}
                        fontWeight="bold"
                        borderRadius="full"
                        fontSize="xs"
                        px={4}
                      >
                        {(pendenteCategorizarLote || pendenteClassificarIndividual) && (
                          <Loader2
                            size={14}
                            style={{ animation: 'spin 1s linear infinite', marginRight: '6px' }}
                          />
                        )}
                        <Text as="span">
                          Confirmar (
                          {categoriaAlvoUuid ? '1 vídeo' : `${selecionados.length} vídeos`})
                        </Text>
                      </Button>
                    </HStack>
                  </HStack>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>

        <Dialog.Root
          lazyMount
          unmountOnExit
          open={modalConfirmarApagar}
          onOpenChange={(e) => setModalConfirmarApagar(e.open)}
          placement="center"
          size="md"
        >
          <Portal>
            <Dialog.Backdrop bg="blackAlpha.800" />
            <Dialog.Positioner p={4}>
              <Dialog.Content
                bg="bg.panel"
                borderWidth="1px"
                borderColor="red.500/30"
                color="fg"
                borderRadius="8px"
                p={5}
                maxW="md"
                shadow="0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(239, 68, 68, 0.15)"
              >
                <Dialog.Header p={0} mb={3}>
                  <Dialog.Title fontSize="md" fontWeight="bold">
                    Confirmar Exclusão
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body p={0} py={2}>
                  <VStack gap={4} alignItems="stretch">
                    <Text fontSize="xs" color="fg.subtle">
                      Tem certeza que deseja apagar{' '}
                      <Text as="strong" color="fg">
                        {itemApagarAlvo
                          ? 'este arquivo'
                          : `${selecionados.length} arquivos selecionados`}
                      </Text>
                      ? Esta ação removerá o arquivo físico e o registro do banco.
                    </Text>

                    <HStack
                      justify="flex-end"
                      gap={2}
                      pt={3}
                      borderTopWidth="1px"
                      borderColor="border.subtle"
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setModalConfirmarApagar(false)}
                        borderRadius="full"
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        colorPalette="red"
                        disabled={pendenteApagar}
                        onClick={handleConfirmarApagar}
                        fontWeight="semibold"
                        borderRadius="full"
                      >
                        {pendenteApagar && (
                          <Loader2
                            size={14}
                            style={{ animation: 'spin 1s linear infinite', marginRight: '6px' }}
                          />
                        )}
                        <Text as="span">Sim, Apagar</Text>
                      </Button>
                    </HStack>
                  </VStack>
                </Dialog.Body>
                <Dialog.CloseTrigger />
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>

        <Dialog.Root
          lazyMount
          unmountOnExit
          open={modalConfirmarRebaixar}
          onOpenChange={(e) => setModalConfirmarRebaixar(e.open)}
          placement="center"
          size="md"
        >
          <Portal>
            <Dialog.Backdrop bg="blackAlpha.800" />
            <Dialog.Positioner p={4}>
              <Dialog.Content
                bg="bg.panel"
                borderWidth="1px"
                borderColor="blue.500/30"
                color="fg"
                borderRadius="8px"
                p={5}
                maxW="md"
                shadow="0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(59, 130, 246, 0.15)"
              >
                <Dialog.Header p={0} mb={3}>
                  <Dialog.Title fontSize="md" fontWeight="bold">
                    Rebaixar Vídeo(s)
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body p={0} py={2}>
                  <VStack gap={4} alignItems="stretch">
                    <Text fontSize="xs" color="fg.subtle">
                      O vídeo será baixado novamente a partir da URL original gravada nos metadados.
                      Com um vídeo só, o download acontece na hora e você acompanha pelo aviso e
                      pelo status do card; com vários, eles entram na fila. Todas as datas
                      alteradas, categorias e metadados existentes serão rigorosamente preservados
                      {podeGoogleFotos
                        ? ', sem reenviar para o Google Fotos se já sincronizado.'
                        : '.'}
                    </Text>

                    <HStack
                      justify="flex-end"
                      gap={2}
                      pt={3}
                      borderTopWidth="1px"
                      borderColor="border.subtle"
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setModalConfirmarRebaixar(false)}
                        borderRadius="full"
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        colorPalette="blue"
                        disabled={pendenteRebaixar}
                        onClick={handleConfirmarRebaixar}
                        fontWeight="semibold"
                        borderRadius="full"
                      >
                        {pendenteRebaixar && (
                          <Loader2
                            size={14}
                            style={{ animation: 'spin 1s linear infinite', marginRight: '6px' }}
                          />
                        )}
                        <Text as="span">Confirmar Rebaixamento</Text>
                      </Button>
                    </HStack>
                  </VStack>
                </Dialog.Body>
                <Dialog.CloseTrigger />
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>

        <ModalRemoverCategoriaLote
          aberto={modalRemoverCategoriaAberto}
          totalSelecionados={selecionados.length}
          processando={pendenteRemoverCategoria}
          onFechar={() => setModalRemoverCategoriaAberto(false)}
          onConfirmar={handleConfirmarRemoverCategoria}
        />

        <ModalVisualizarMidia
          item={itemVisualizar}
          aberto={Boolean(itemVisualizar)}
          onFechar={() => setItemVisualizar(null)}
          onCategorizar={podeCategorizar ? handleAbrirCategorizarIndividual : undefined}
          onEditarMetadata={handleAbrirEditarMetadata}
        />
      </VStack>
    </Box>
  )
}

export { DownloadsVideo as Component }
