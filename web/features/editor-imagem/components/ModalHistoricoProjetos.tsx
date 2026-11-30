import { useDebounce } from '@/shared/hooks'
import {
  Badge,
  Box,
  Button,
  Dialog,
  HStack,
  IconButton,
  Image,
  Input,
  Menu,
  Portal,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CopyPlus,
  Download,
  FolderOpen,
  ImageOff,
  Layers,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { memo, useState } from 'react'
import {
  useApagarProjetoImagem,
  useBaixarProjetoSalvo,
  useDuplicarProjetoImagem,
  useMiniaturaProjetoImagem,
  useProjetosImagem,
  useRenomearProjetoImagem,
} from '../hooks/useEditorImagemApi'
import type { ProjetoEditorImagemResumo } from '../types'
import { formatarDataProjeto } from '../utils/projetosImagem'

const LIMITE_POR_PAGINA = 12
const FUNDO_XADREZ_CARD =
  'repeating-conic-gradient(color-mix(in srgb, var(--chakra-colors-fg) 8%, transparent) 0% 25%, transparent 0% 50%) 50% / 14px 14px'

export interface ModalHistoricoProjetosProps {
  aberto: boolean
  projetoAtualUuid: string | null
  abrindoUuid: string | null
  onFechar: () => void
  onAbrirProjeto: (uuid: string) => void
  onProjetoApagado: (uuid: string) => void
  onProjetoRenomeado: (uuid: string, titulo: string) => void
}

export const ModalHistoricoProjetos = memo(function ModalHistoricoProjetos({
  aberto,
  projetoAtualUuid,
  abrindoUuid,
  onFechar,
  onAbrirProjeto,
  onProjetoApagado,
  onProjetoRenomeado,
}: ModalHistoricoProjetosProps) {
  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(evento) => !evento.open && onFechar()}
      placement="center"
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="xl"
            p={5}
            maxW="920px"
            maxH="85dvh"
            display="flex"
            flexDirection="column"
          >
            <ConteudoHistoricoProjetos
              projetoAtualUuid={projetoAtualUuid}
              abrindoUuid={abrindoUuid}
              onFechar={onFechar}
              onAbrirProjeto={onAbrirProjeto}
              onProjetoApagado={onProjetoApagado}
              onProjetoRenomeado={onProjetoRenomeado}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

type ConteudoHistoricoProps = Omit<ModalHistoricoProjetosProps, 'aberto'>

function ConteudoHistoricoProjetos({
  projetoAtualUuid,
  abrindoUuid,
  onFechar,
  onAbrirProjeto,
  onProjetoApagado,
  onProjetoRenomeado,
}: ConteudoHistoricoProps) {
  const [pagina, setPagina] = useState(1)
  const [busca, setBusca] = useState('')
  const buscaDebounced = useDebounce(busca, 300)
  const consulta = useProjetosImagem(pagina, LIMITE_POR_PAGINA, buscaDebounced)
  const duplicar = useDuplicarProjetoImagem()
  const apagar = useApagarProjetoImagem()
  const renomear = useRenomearProjetoImagem()
  const baixar = useBaixarProjetoSalvo()

  const itens = consulta.data?.itens ?? []
  const total = consulta.data?.total ?? 0
  const totalPaginas = consulta.data?.totalPaginas ?? 1

  function aoAlterarBusca(valor: string) {
    setBusca(valor)
    setPagina(1)
  }

  return (
    <>
      <Dialog.Header p={0} mb={4}>
        <HStack justify="space-between" gap={3} w="full" flexWrap="wrap">
          <HStack gap={2.5}>
            <Box p={2} borderRadius="lg" bg="cirqueira.brand.500/12" color="cirqueira.brand.500">
              <FolderOpen size={18} />
            </Box>
            <VStack gap={0} alignItems="flex-start">
              <HStack gap={2}>
                <Dialog.Title fontSize="md" fontWeight="semibold">
                  Histórico de projetos salvos
                </Dialog.Title>
                <Badge size="sm" variant="subtle" borderRadius="md">
                  {total}
                </Badge>
              </HStack>
              <Text fontSize="xs" color="fg.subtle">
                Reabra qualquer edição com todas as camadas intactas ou baixe a imagem pronta.
              </Text>
            </VStack>
          </HStack>

          <HStack gap={2}>
            <Box position="relative" w={{ base: 'full', sm: '240px' }}>
              <Box
                position="absolute"
                left={2.5}
                top="50%"
                transform="translateY(-50%)"
                color="fg.subtle"
                pointerEvents="none"
                zIndex={1}
              >
                <Search size={14} />
              </Box>
              <Input
                size="sm"
                borderRadius="lg"
                ps={8}
                placeholder="Buscar projeto..."
                value={busca}
                onChange={(evento) => aoAlterarBusca(evento.target.value)}
              />
            </Box>
            <IconButton
              size="sm"
              variant="ghost"
              borderRadius="lg"
              aria-label="Fechar histórico"
              onClick={onFechar}
            >
              <X size={16} />
            </IconButton>
          </HStack>
        </HStack>
      </Dialog.Header>

      <Dialog.Body p={0} flex="1" overflowY="auto" minH="260px">
        {consulta.isLoading ? (
          <VStack py={16} gap={3} color="fg.subtle">
            <Spinner size="md" colorPalette="brand" />
            <Text fontSize="sm">Carregando seus projetos...</Text>
          </VStack>
        ) : itens.length === 0 ? (
          <VStack py={16} gap={3} color="fg.subtle" textAlign="center">
            <FolderOpen size={36} strokeWidth={1.5} />
            <Text fontSize="sm" fontWeight="medium" color="fg.muted">
              {busca.trim() ? 'Nenhum projeto encontrado' : 'Nenhum projeto salvo ainda'}
            </Text>
            <Text fontSize="xs" maxW="340px">
              {busca.trim()
                ? 'Tente outro termo de busca.'
                : 'Clique em Salvar no editor para guardar suas criações e voltar a editá-las depois.'}
            </Text>
          </VStack>
        ) : (
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap={3} pb={2}>
            {itens.map((projeto) => (
              <CardProjetoSalvo
                key={projeto.uuid}
                projeto={projeto}
                emEdicao={projeto.uuid === projetoAtualUuid}
                abrindo={abrindoUuid === projeto.uuid}
                onAbrir={() => onAbrirProjeto(projeto.uuid)}
                onBaixar={() => baixar.mutate({ uuid: projeto.uuid, titulo: projeto.titulo })}
                onDuplicar={() => duplicar.mutate(projeto.uuid)}
                onRenomear={(titulo) =>
                  renomear.mutate(
                    { uuid: projeto.uuid, titulo },
                    { onSuccess: () => onProjetoRenomeado(projeto.uuid, titulo) }
                  )
                }
                onApagar={() =>
                  apagar.mutate(projeto.uuid, {
                    onSuccess: () => onProjetoApagado(projeto.uuid),
                  })
                }
              />
            ))}
          </SimpleGrid>
        )}
      </Dialog.Body>

      {totalPaginas > 1 && (
        <HStack
          justify="space-between"
          pt={3}
          mt={3}
          borderTopWidth="1px"
          borderColor="border.subtle"
        >
          <Text fontSize="xs" color="fg.subtle">
            Página {pagina} de {totalPaginas}
          </Text>
          <HStack gap={1.5}>
            <Button
              size="xs"
              variant="outline"
              borderRadius="lg"
              disabled={pagina <= 1}
              onClick={() => setPagina((atual) => Math.max(1, atual - 1))}
            >
              <ChevronLeft size={14} />
              Anterior
            </Button>
            <Button
              size="xs"
              variant="outline"
              borderRadius="lg"
              disabled={pagina >= totalPaginas}
              onClick={() => setPagina((atual) => Math.min(totalPaginas, atual + 1))}
            >
              Próxima
              <ChevronRight size={14} />
            </Button>
          </HStack>
        </HStack>
      )}
    </>
  )
}

interface CardProjetoSalvoProps {
  projeto: ProjetoEditorImagemResumo
  emEdicao: boolean
  abrindo: boolean
  onAbrir: () => void
  onBaixar: () => void
  onDuplicar: () => void
  onRenomear: (titulo: string) => void
  onApagar: () => void
}

function CardProjetoSalvo({
  projeto,
  emEdicao,
  abrindo,
  onAbrir,
  onBaixar,
  onDuplicar,
  onRenomear,
  onApagar,
}: CardProjetoSalvoProps) {
  const miniatura = useMiniaturaProjetoImagem(
    projeto.uuid,
    projeto.atualizadoEm,
    projeto.temMiniatura
  )
  const [editandoTitulo, setEditandoTitulo] = useState(false)
  const [tituloEditado, setTituloEditado] = useState(projeto.titulo)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)

  function confirmarRenomeio() {
    const limpo = tituloEditado.trim()
    setEditandoTitulo(false)
    if (limpo && limpo !== projeto.titulo) {
      onRenomear(limpo)
    } else {
      setTituloEditado(projeto.titulo)
    }
  }

  return (
    <VStack
      gap={0}
      align="stretch"
      borderRadius="xl"
      borderWidth="1px"
      borderColor={emEdicao ? 'cirqueira.brand.500' : 'border.subtle'}
      bg="bg.subtle"
      overflow="hidden"
      transition="border-color 0.15s ease"
    >
      <Box
        position="relative"
        h="148px"
        bg="bg.muted"
        cursor="pointer"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
        style={{ background: FUNDO_XADREZ_CARD }}
        onClick={onAbrir}
      >
        {miniatura.data ? (
          <Image
            src={miniatura.data}
            alt={projeto.titulo}
            maxW="full"
            maxH="full"
            objectFit="contain"
          />
        ) : miniatura.isLoading ? (
          <Spinner size="sm" color="fg.subtle" />
        ) : (
          <ImageOff size={24} />
        )}
        {emEdicao && (
          <Badge
            position="absolute"
            top={2}
            left={2}
            size="xs"
            colorPalette="brand"
            variant="solid"
            borderRadius="md"
          >
            Em edição
          </Badge>
        )}
        <Badge
          position="absolute"
          bottom={2}
          right={2}
          size="xs"
          variant="subtle"
          borderRadius="md"
        >
          {projeto.largura} × {projeto.altura}
        </Badge>
      </Box>

      <VStack gap={2} p={3} align="stretch" bg="bg.panel" flex="1">
        {editandoTitulo ? (
          <HStack gap={1}>
            <Input
              size="xs"
              borderRadius="lg"
              value={tituloEditado}
              autoFocus
              onChange={(evento) => setTituloEditado(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') confirmarRenomeio()
                if (evento.key === 'Escape') {
                  setEditandoTitulo(false)
                  setTituloEditado(projeto.titulo)
                }
              }}
            />
            <IconButton
              size="2xs"
              colorPalette="brand"
              borderRadius="lg"
              aria-label="Confirmar título"
              onClick={confirmarRenomeio}
            >
              <Check size={12} />
            </IconButton>
          </HStack>
        ) : (
          <Text fontSize="sm" fontWeight="semibold" color="fg" truncate title={projeto.titulo}>
            {projeto.titulo}
          </Text>
        )}

        <HStack gap={3} fontSize="2xs" color="fg.subtle">
          <HStack gap={1}>
            <Layers size={11} />
            <Text>
              {projeto.totalCamadas} {projeto.totalCamadas === 1 ? 'camada' : 'camadas'}
            </Text>
          </HStack>
          <HStack gap={1}>
            <Clock size={11} />
            <Text>{formatarDataProjeto(projeto.atualizadoEm)}</Text>
          </HStack>
        </HStack>

        {confirmandoExclusao ? (
          <HStack gap={1.5} pt={1}>
            <Button
              size="xs"
              colorPalette="red"
              borderRadius="lg"
              flex="1"
              onClick={() => {
                setConfirmandoExclusao(false)
                onApagar()
              }}
            >
              Confirmar exclusão
            </Button>
            <Button
              size="xs"
              variant="ghost"
              borderRadius="lg"
              onClick={() => setConfirmandoExclusao(false)}
            >
              Cancelar
            </Button>
          </HStack>
        ) : (
          <HStack gap={1.5} pt={1}>
            <Button
              size="xs"
              colorPalette="brand"
              borderRadius="lg"
              flex="1"
              disabled={abrindo}
              onClick={onAbrir}
            >
              {abrindo ? <Spinner size="xs" /> : 'Abrir e editar'}
            </Button>
            {projeto.temMiniatura && (
              <IconButton
                size="xs"
                variant="outline"
                borderRadius="lg"
                aria-label="Baixar imagem"
                title="Baixar imagem pronta (PNG)"
                onClick={onBaixar}
              >
                <Download size={13} />
              </IconButton>
            )}
            <Menu.Root positioning={{ placement: 'bottom-end' }}>
              <Menu.Trigger asChild>
                <IconButton size="xs" variant="ghost" borderRadius="lg" aria-label="Mais opções">
                  <MoreVertical size={13} />
                </IconButton>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content minW="160px">
                    <Menu.Item
                      value="renomear"
                      onClick={() => {
                        setTituloEditado(projeto.titulo)
                        setEditandoTitulo(true)
                      }}
                    >
                      <Pencil size={13} />
                      Renomear
                    </Menu.Item>
                    <Menu.Item value="duplicar" onClick={onDuplicar}>
                      <CopyPlus size={13} />
                      Duplicar
                    </Menu.Item>
                    <Menu.Item
                      value="excluir"
                      color="cirqueira.red.500"
                      onClick={() => setConfirmandoExclusao(true)}
                    >
                      <Trash2 size={13} />
                      Excluir
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}
