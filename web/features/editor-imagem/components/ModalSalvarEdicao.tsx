import type { CategoriaOpcao } from '@/features/downloads-video/types'
import {
  usuarioPodeCategorizar,
  usuarioPossuiPermissao,
} from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import {
  Badge,
  Box,
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Spinner,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import { CalendarClock, FolderCheck, Images, Save } from 'lucide-react'
import { memo, useState } from 'react'
import { ordenarCategoriasParaEdicao } from '../utils/categoriasEdicao'

export interface DadosSalvarEdicao {
  tituloProjeto: string
  nomeArquivo: string
  salvarNoHistorico: boolean
  salvarComoNovoProjeto: boolean
  enviarParaCentralMidias: boolean
  categoriaId: string | null
}

export interface ModalSalvarEdicaoProps {
  aberto: boolean
  tituloSugerido: string
  nomeSugerido: string
  projetoAtualUuid: string | null
  categorias: CategoriaOpcao[]
  mantemDataOriginal: boolean
  salvando: boolean
  onFechar: () => void
  onSalvar: (dados: DadosSalvarEdicao) => void
}

const VALOR_SEM_CATEGORIA = ''

export const ModalSalvarEdicao = memo(function ModalSalvarEdicao({
  aberto,
  tituloSugerido,
  nomeSugerido,
  projetoAtualUuid,
  categorias,
  mantemDataOriginal,
  salvando,
  onFechar,
  onSalvar,
}: ModalSalvarEdicaoProps) {
  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(evento) => !evento.open && onFechar()}
      placement="center"
      size="md"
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
            maxW="md"
          >
            <FormularioSalvarEdicao
              tituloSugerido={tituloSugerido}
              nomeSugerido={nomeSugerido}
              projetoAtualUuid={projetoAtualUuid}
              categorias={categorias}
              mantemDataOriginal={mantemDataOriginal}
              salvando={salvando}
              onFechar={onFechar}
              onSalvar={onSalvar}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

type FormularioSalvarEdicaoProps = Omit<ModalSalvarEdicaoProps, 'aberto'>

function FormularioSalvarEdicao({
  tituloSugerido,
  nomeSugerido,
  projetoAtualUuid,
  categorias,
  mantemDataOriginal,
  salvando,
  onFechar,
  onSalvar,
}: FormularioSalvarEdicaoProps) {
  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')
  const podeCategorizar = usuarioPodeCategorizar(usuario)
  const [tituloProjeto, setTituloProjeto] = useState(tituloSugerido)
  const [salvarNoHistorico, setSalvarNoHistorico] = useState(true)
  const [salvarComoNovoProjeto, setSalvarComoNovoProjeto] = useState(false)
  const [enviarParaCentralMidias, setEnviarParaCentralMidias] = useState(false)
  const [categoriaId, setCategoriaId] = useState(VALOR_SEM_CATEGORIA)

  const categoriasOrdenadas = ordenarCategoriasParaEdicao(categorias)
  const categoriaEscolhida = categorias.find((categoria) => categoria.uuid === categoriaId)
  const enviaAoGoogleFotos =
    podeCategorizar &&
    enviarParaCentralMidias &&
    podeGoogleFotos &&
    Boolean(categoriaEscolhida?.googlePhotosAlbumId)
  const enviarMidiaAtivo = podeCategorizar && enviarParaCentralMidias
  const podeConfirmar = (salvarNoHistorico || enviarMidiaAtivo) && !salvando

  function rotuloBotao(): string {
    if (enviaAoGoogleFotos) {
      return salvarNoHistorico ? 'Salvar e enviar ao Google Fotos' : 'Enviar ao Google Fotos'
    }
    if (salvarNoHistorico && enviarMidiaAtivo) {
      return 'Salvar projeto e mídia'
    }
    if (salvarNoHistorico) {
      return projetoAtualUuid && !salvarComoNovoProjeto
        ? 'Atualizar no histórico'
        : 'Salvar no histórico'
    }
    return 'Salvar na Central de Mídias'
  }

  function aoSalvar() {
    const tituloFinal = tituloProjeto.trim() || tituloSugerido
    onSalvar({
      tituloProjeto: tituloFinal,
      nomeArquivo: tituloFinal || nomeSugerido,
      salvarNoHistorico,
      salvarComoNovoProjeto,
      enviarParaCentralMidias: enviarMidiaAtivo,
      categoriaId: podeCategorizar ? categoriaId || null : null,
    })
  }

  return (
    <>
      <Dialog.Header p={0} mb={4}>
        <Dialog.Title fontSize="md" fontWeight="semibold">
          Salvar edição
        </Dialog.Title>
      </Dialog.Header>
      <Dialog.Body p={0}>
        <VStack gap={4} align="stretch">
          <Field.Root>
            <Field.Label fontSize="xs" color="fg.muted">
              Título do projeto / arquivo
            </Field.Label>
            <Input
              size="sm"
              borderRadius="lg"
              value={tituloProjeto}
              onChange={(evento) => setTituloProjeto(evento.target.value)}
            />
          </Field.Root>

          <VStack
            gap={3}
            align="stretch"
            p={3}
            borderRadius="xl"
            borderWidth="1px"
            borderColor={salvarNoHistorico ? 'cirqueira.brand.500/40' : 'border.subtle'}
            bg={salvarNoHistorico ? 'cirqueira.brand.500/5' : 'transparent'}
          >
            <Switch.Root
              size="sm"
              colorPalette="brand"
              checked={salvarNoHistorico}
              onCheckedChange={({ checked }) => setSalvarNoHistorico(checked)}
            >
              <Switch.HiddenInput />
              <Switch.Control />
              <VStack gap={0} align="start">
                <HStack gap={1.5}>
                  <FolderCheck size={14} />
                  <Switch.Label fontSize="sm" fontWeight="medium" color="fg">
                    Salvar no histórico do editor
                  </Switch.Label>
                </HStack>
                <Text fontSize="xs" color="fg.subtle">
                  Guarda todas as camadas e imagens coladas para você voltar e reeditar depois.
                </Text>
              </VStack>
            </Switch.Root>

            {salvarNoHistorico && projetoAtualUuid && (
              <HStack gap={1.5} ps={9}>
                <Button
                  size="xs"
                  borderRadius="lg"
                  variant={!salvarComoNovoProjeto ? 'solid' : 'outline'}
                  colorPalette={!salvarComoNovoProjeto ? 'brand' : 'gray'}
                  onClick={() => setSalvarComoNovoProjeto(false)}
                >
                  Atualizar projeto atual
                </Button>
                <Button
                  size="xs"
                  borderRadius="lg"
                  variant={salvarComoNovoProjeto ? 'solid' : 'outline'}
                  colorPalette={salvarComoNovoProjeto ? 'brand' : 'gray'}
                  onClick={() => setSalvarComoNovoProjeto(true)}
                >
                  Salvar como cópia
                </Button>
              </HStack>
            )}
          </VStack>

          {podeCategorizar && (
            <VStack
              gap={3}
              align="stretch"
              p={3}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={enviarParaCentralMidias ? 'cirqueira.brand.500/40' : 'border.subtle'}
              bg={enviarParaCentralMidias ? 'cirqueira.brand.500/5' : 'transparent'}
            >
              <Switch.Root
                size="sm"
                colorPalette="brand"
                checked={enviarParaCentralMidias}
                onCheckedChange={({ checked }) => setEnviarParaCentralMidias(checked)}
              >
                <Switch.HiddenInput />
                <Switch.Control />
                <VStack gap={0} align="start">
                  <HStack gap={1.5}>
                    <Images size={14} />
                    <Switch.Label fontSize="sm" fontWeight="medium" color="fg">
                      {podeGoogleFotos
                        ? 'Exportar para Central de Mídias / Google Fotos'
                        : 'Exportar imagem final para Central de Mídias'}
                    </Switch.Label>
                  </HStack>
                  <Text fontSize="xs" color="fg.subtle">
                    Salva a imagem final achatada em PNG na galeria do CirqueiraX.
                  </Text>
                </VStack>
              </Switch.Root>

              {enviarParaCentralMidias && (
                <VStack gap={1.5} align="stretch">
                  <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                    Categoria
                  </Text>
                  <VStack
                    gap={0.5}
                    align="stretch"
                    maxH="200px"
                    overflowY="auto"
                    borderWidth="1px"
                    borderColor="border.subtle"
                    borderRadius="lg"
                    bg="bg.panel"
                    p={1}
                  >
                    <OpcaoCategoria
                      nome="Sem categoria"
                      descricao="Só salva. Você categoriza depois."
                      selecionada={categoriaId === VALOR_SEM_CATEGORIA}
                      onSelecionar={() => setCategoriaId(VALOR_SEM_CATEGORIA)}
                    />
                    {categoriasOrdenadas.map((categoria) => (
                      <OpcaoCategoria
                        key={categoria.uuid}
                        nome={categoria.nome}
                        temAlbumGoogleFotos={
                          podeGoogleFotos && Boolean(categoria.googlePhotosAlbumId)
                        }
                        selecionada={categoriaId === categoria.uuid}
                        onSelecionar={() => setCategoriaId(categoria.uuid)}
                      />
                    ))}
                  </VStack>
                  {mantemDataOriginal && (
                    <HStack gap={2} fontSize="xs" color="fg.subtle">
                      <CalendarClock size={14} />
                      <Text>A cópia exportada mantém a data e a hora da imagem original.</Text>
                    </HStack>
                  )}
                </VStack>
              )}
            </VStack>
          )}

          <HStack
            justify="flex-end"
            gap={2}
            pt={3}
            borderTopWidth="1px"
            borderColor="border.subtle"
          >
            <Button size="sm" variant="ghost" borderRadius="lg" onClick={onFechar}>
              Cancelar
            </Button>
            <Button
              size="sm"
              colorPalette="brand"
              borderRadius="lg"
              disabled={!podeConfirmar}
              onClick={aoSalvar}
            >
              {salvando ? (
                <Spinner size="xs" />
              ) : enviaAoGoogleFotos ? (
                <Images size={14} />
              ) : (
                <Save size={14} />
              )}
              {rotuloBotao()}
            </Button>
          </HStack>
        </VStack>
      </Dialog.Body>
    </>
  )
}

interface OpcaoCategoriaProps {
  nome: string
  descricao?: string
  temAlbumGoogleFotos?: boolean
  selecionada: boolean
  onSelecionar: () => void
}

function OpcaoCategoria({
  nome,
  descricao,
  temAlbumGoogleFotos = false,
  selecionada,
  onSelecionar,
}: OpcaoCategoriaProps) {
  return (
    <HStack
      as="button"
      justify="space-between"
      gap={3}
      px={3}
      py={2}
      borderRadius="lg"
      textAlign="left"
      cursor="pointer"
      bg={selecionada ? 'cirqueira.brand.500/10' : 'transparent'}
      _hover={{ bg: selecionada ? 'cirqueira.brand.500/15' : 'bg.muted' }}
      transition="background 0.12s ease"
      onClick={onSelecionar}
    >
      <HStack gap={2.5} minW={0}>
        <Box
          w={3.5}
          h={3.5}
          flexShrink={0}
          borderRadius="full"
          borderWidth={selecionada ? '4px' : '1.5px'}
          borderColor={selecionada ? 'cirqueira.brand.500' : 'border'}
        />
        <VStack gap={0} align="start" minW={0}>
          <Text fontSize="sm" color="fg" truncate>
            {nome}
          </Text>
          {descricao && (
            <Text fontSize="xs" color="fg.subtle">
              {descricao}
            </Text>
          )}
        </VStack>
      </HStack>
      {temAlbumGoogleFotos && (
        <Badge size="xs" variant="subtle" colorPalette="blue" borderRadius="md" flexShrink={0}>
          Google Fotos
        </Badge>
      )}
    </HStack>
  )
}
