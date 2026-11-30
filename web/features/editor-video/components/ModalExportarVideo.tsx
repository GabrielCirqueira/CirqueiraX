import type { CategoriaOpcao } from '@/features/downloads-video/types'
import { ordenarCategoriasParaEdicao } from '@/features/editor-imagem/utils/categoriasEdicao'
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
  Progress,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  Images,
  Scissors,
} from 'lucide-react'
import { memo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { montarUrlDownloadVideo } from '../api'
import type {
  DadosExportacaoVideo,
  ModoExportacaoVideo,
  OrigemVideoEditor,
  ProgressoUploadVideo,
  SessaoEditorVideoServidor,
} from '../types'
import {
  formatarDataLocalParaInput,
  formatarTamanhoArquivo,
  formatarTempoCurto,
  formatarTempoRestanteUpload,
  formatarVelocidadeUpload,
  sugerirNomeBaseVideo,
} from '../utils/tempoVideo'

export interface ModalExportarVideoProps {
  aberto: boolean
  origem: OrigemVideoEditor
  modo: ModoExportacaoVideo
  quantidadeTrechos: number
  duracaoFinalSegundos: number
  categorias: CategoriaOpcao[]
  upload: ProgressoUploadVideo
  sessaoAtiva: SessaoEditorVideoServidor | null
  enviandoExportacao: boolean
  onFechar: () => void
  onCancelarUpload: () => void
  onExportar: (dados: DadosExportacaoVideo) => void
}

const VALOR_SEM_CATEGORIA = ''

export const ModalExportarVideo = memo(function ModalExportarVideo({
  aberto,
  origem,
  modo,
  quantidadeTrechos,
  duracaoFinalSegundos,
  categorias,
  upload,
  sessaoAtiva,
  enviandoExportacao,
  onFechar,
  onCancelarUpload,
  onExportar,
}: ModalExportarVideoProps) {
  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(evento) => !evento.open && onFechar()}
      placement="center"
      size="lg"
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
            maxW="lg"
          >
            <ConteudoModalExportarVideo
              origem={origem}
              modo={modo}
              quantidadeTrechos={quantidadeTrechos}
              duracaoFinalSegundos={duracaoFinalSegundos}
              categorias={categorias}
              upload={upload}
              sessaoAtiva={sessaoAtiva}
              enviandoExportacao={enviandoExportacao}
              onFechar={onFechar}
              onCancelarUpload={onCancelarUpload}
              onExportar={onExportar}
            />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})

type ConteudoProps = Omit<ModalExportarVideoProps, 'aberto'>

function ConteudoModalExportarVideo({
  origem,
  modo,
  quantidadeTrechos,
  duracaoFinalSegundos,
  categorias,
  upload,
  sessaoAtiva,
  enviandoExportacao,
  onFechar,
  onCancelarUpload,
  onExportar,
}: ConteudoProps) {
  const navigate = useNavigate()
  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')
  const podeCentralMidias = usuarioPossuiPermissao(usuario, 'central_midias')
  const podeCategorizar = usuarioPodeCategorizar(usuario)

  const [nomeBase, setNomeBase] = useState(() => sugerirNomeBaseVideo(origem.nome))
  const [dataCaptura, setDataCaptura] = useState(() => origem.dataSugeridaIso)
  const [intervaloMinutos, setIntervaloMinutos] = useState(1)
  const [categoriaId, setCategoriaId] = useState(VALOR_SEM_CATEGORIA)

  const categoriasOrdenadas = ordenarCategoriasParaEdicao(categorias)
  const categoriaEscolhida = categorias.find((item) => item.uuid === categoriaId)
  const enviaAoGoogleFotos =
    podeCategorizar && podeGoogleFotos && Boolean(categoriaEscolhida?.googlePhotosAlbumId)

  const renderizando = sessaoAtiva?.status === 'na_fila' || sessaoAtiva?.status === 'renderizando'
  const concluido = sessaoAtiva?.status === 'concluido' && sessaoAtiva.midiasGeradas.length > 0
  const erroRender = sessaoAtiva?.status === 'erro' ? sessaoAtiva.erro : null
  const porcentagemUploadExata =
    upload.totalBytes > 0 ? Math.min(100, (upload.bytesEnviados / upload.totalBytes) * 100) : 0
  const porcentagemUpload = Math.round(porcentagemUploadExata)
  const textoVelocidade = formatarVelocidadeUpload(upload.velocidadeBytesPorSegundo)
  const textoRestante = formatarTempoRestanteUpload(
    upload.totalBytes - upload.bytesEnviados,
    upload.velocidadeBytesPorSegundo
  )

  function aplicarAtalhoData(diasOffset: number, horaFixa?: string) {
    const agora = new Date()
    agora.setDate(agora.getDate() + diasOffset)
    if (horaFixa) {
      const [h = 12, m = 0] = horaFixa.split(':').map(Number)
      agora.setHours(h, m, 0, 0)
    }
    setDataCaptura(formatarDataLocalParaInput(agora))
  }

  function confirmarExportacao() {
    onExportar({
      modo,
      nomeBase: nomeBase.trim() || sugerirNomeBaseVideo(origem.nome),
      categoriaId: podeCategorizar ? categoriaId || null : null,
      dataCaptura,
      intervaloMinutosClipes: Math.max(0, Math.min(1440, intervaloMinutos)),
    })
  }

  return (
    <>
      <Dialog.Header p={0} mb={4}>
        <Dialog.Title fontSize="md" fontWeight="semibold">
          {concluido
            ? 'Exportação concluída'
            : renderizando
              ? 'Renderizando vídeo no servidor'
              : 'Exportar e salvar vídeo'}
        </Dialog.Title>
      </Dialog.Header>

      <Dialog.Body p={0}>
        {concluido && sessaoAtiva ? (
          <VStack gap={4} align="stretch">
            <HStack
              p={3.5}
              borderRadius="xl"
              bg="cirqueira.green.500/12"
              borderWidth="1px"
              borderColor="cirqueira.green.500/30"
              gap={3}
            >
              <Box color="cirqueira.green.400">
                <CheckCircle2 size={22} />
              </Box>
              <VStack gap={0.5} align="start">
                <Text fontSize="sm" fontWeight="semibold" color="fg">
                  {sessaoAtiva.midiasGeradas.length === 1
                    ? 'Vídeo salvo na sua biblioteca!'
                    : `${sessaoAtiva.midiasGeradas.length} clipes salvos na sua biblioteca!`}
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  {podeGoogleFotos
                    ? 'Formato MP4 (H.264 + AAC), pronto para WhatsApp, celular e Google Fotos.'
                    : 'Formato MP4 (H.264 + AAC), pronto para WhatsApp e celular.'}
                </Text>
              </VStack>
            </HStack>

            <VStack gap={2} align="stretch" maxH="240px" overflowY="auto">
              {sessaoAtiva.midiasGeradas.map((midia, indice) => {
                const metadata = midia.metadata as Record<string, unknown> | undefined
                const nome =
                  typeof metadata?.nome_original === 'string'
                    ? metadata.nome_original
                    : `Clipe ${indice + 1}.mp4`
                const tamanho =
                  typeof metadata?.tamanho_bytes === 'number' ? metadata.tamanho_bytes : 0
                return (
                  <HStack
                    key={midia.uuid}
                    justify="space-between"
                    p={3}
                    borderRadius="xl"
                    bg="bg.canvas"
                    borderWidth="1px"
                    borderColor="border.subtle"
                    gap={3}
                  >
                    <VStack gap={0} align="start" minW={0}>
                      <Text fontSize="xs" fontWeight="semibold" color="fg" truncate maxW="280px">
                        {nome}
                      </Text>
                      <HStack gap={2} fontSize="11px" color="fg.subtle">
                        {tamanho > 0 && <Text>{formatarTamanhoArquivo(tamanho)}</Text>}
                        {midia.categoriaId && (
                          <Badge size="xs" colorPalette="blue" borderRadius="md">
                            Categorizado
                          </Badge>
                        )}
                      </HStack>
                    </VStack>

                    <Button asChild size="xs" variant="outline" borderRadius="lg" flexShrink={0}>
                      <a href={montarUrlDownloadVideo(midia.uuid)} download={nome}>
                        <Download size={13} />
                        Baixar MP4
                      </a>
                    </Button>
                  </HStack>
                )
              })}
            </VStack>

            <HStack
              justify="flex-end"
              gap={2}
              pt={3}
              borderTopWidth="1px"
              borderColor="border.subtle"
            >
              {podeCentralMidias && (
                <Button
                  size="sm"
                  variant="outline"
                  borderRadius="lg"
                  onClick={() => {
                    onFechar()
                    navigate('/central-midias')
                  }}
                >
                  <ExternalLink size={14} />
                  Ver na Central de Mídias
                </Button>
              )}
              <Button size="sm" colorPalette="brand" borderRadius="lg" onClick={onFechar}>
                Continuar editando
              </Button>
            </HStack>
          </VStack>
        ) : renderizando && sessaoAtiva ? (
          <VStack gap={4} align="stretch" py={2}>
            <VStack gap={2} align="stretch">
              <HStack justify="space-between">
                <HStack gap={2}>
                  <Spinner size="xs" color="cirqueira.brand.400" />
                  <Text fontSize="sm" fontWeight="medium" color="fg">
                    {sessaoAtiva.etapa ?? 'Processando vídeo...'}
                  </Text>
                </HStack>
                <Text fontSize="sm" fontWeight="bold" fontFamily="mono" color="cirqueira.brand.400">
                  {sessaoAtiva.progresso}%
                </Text>
              </HStack>

              <Progress.Root value={sessaoAtiva.progresso} colorPalette="brand" size="md">
                <Progress.Track borderRadius="full">
                  <Progress.Range borderRadius="full" />
                </Progress.Track>
              </Progress.Root>

              {sessaoAtiva.totalClipes > 1 && (
                <Text fontSize="xs" color="fg.subtle">
                  Clipe {Math.max(1, sessaoAtiva.clipeAtual)} de {sessaoAtiva.totalClipes}
                </Text>
              )}
            </VStack>

            <Text fontSize="xs" color="fg.muted">
              A renderização acontece em segundo plano no servidor. Você pode fechar este modal e
              acompanhar o progresso pelo cabeçalho.
            </Text>

            <HStack justify="flex-end" pt={2} borderTopWidth="1px" borderColor="border.subtle">
              <Button size="sm" variant="outline" borderRadius="lg" onClick={onFechar}>
                Minimizar
              </Button>
            </HStack>
          </VStack>
        ) : (
          <VStack gap={4} align="stretch">
            <HStack
              p={3}
              borderRadius="xl"
              bg="bg.canvas"
              borderWidth="1px"
              borderColor="border.subtle"
              justify="space-between"
              flexWrap="wrap"
              gap={2}
            >
              <HStack gap={2}>
                <Scissors size={15} />
                <Text fontSize="xs" fontWeight="medium" color="fg">
                  {modo === 'unir'
                    ? `1 vídeo unido (${quantidadeTrechos} ${quantidadeTrechos === 1 ? 'trecho' : 'trechos'})`
                    : `${quantidadeTrechos} clipes separados em MP4`}
                </Text>
              </HStack>
              <Badge size="xs" colorPalette="brand" borderRadius="md">
                Duração final: {formatarTempoCurto(duracaoFinalSegundos)}
              </Badge>
            </HStack>

            {erroRender && (
              <HStack
                p={3}
                borderRadius="xl"
                bg="cirqueira.red.500/12"
                borderWidth="1px"
                borderColor="cirqueira.red.500/30"
                gap={2}
              >
                <AlertCircle size={16} />
                <Text fontSize="xs" color="cirqueira.red.400">
                  {erroRender}
                </Text>
              </HStack>
            )}

            {upload.status === 'enviando' && (
              <VStack
                gap={2}
                align="stretch"
                p={3.5}
                borderRadius="xl"
                bg="cirqueira.blue.500/10"
                borderWidth="1px"
                borderColor="cirqueira.blue.500/25"
              >
                <HStack justify="space-between" fontSize="xs">
                  <HStack gap={2}>
                    <Spinner size="xs" color="cirqueira.blue.400" />
                    <Text fontWeight="medium" color="fg">
                      Enviando vídeo (parte {upload.parteAtual} de {upload.totalPartes})
                    </Text>
                  </HStack>
                  <Text fontFamily="mono" fontWeight="bold" color="cirqueira.blue.400">
                    {porcentagemUploadExata.toFixed(1)}%
                  </Text>
                </HStack>
                <Progress.Root value={porcentagemUpload} colorPalette="blue" size="sm">
                  <Progress.Track borderRadius="full">
                    <Progress.Range borderRadius="full" />
                  </Progress.Track>
                </Progress.Root>
                <HStack justify="space-between" fontSize="11px" color="fg.subtle" flexWrap="wrap">
                  <Text fontFamily="mono">
                    {formatarTamanhoArquivo(upload.bytesEnviados)} /{' '}
                    {formatarTamanhoArquivo(upload.totalBytes)}
                    {textoVelocidade ? ` · ${textoVelocidade}` : ''}
                    {textoRestante ? ` · ${textoRestante}` : ''}
                  </Text>
                  <Button
                    size="xs"
                    variant="ghost"
                    colorPalette="red"
                    h="20px"
                    px={2}
                    onClick={onCancelarUpload}
                  >
                    Cancelar envio
                  </Button>
                </HStack>
              </VStack>
            )}

            <Field.Root>
              <Field.Label fontSize="xs" color="fg.muted">
                {modo === 'unir' ? 'Nome do vídeo' : 'Nome base dos clipes'}
              </Field.Label>
              <Input
                size="sm"
                borderRadius="lg"
                value={nomeBase}
                onChange={(evento) => setNomeBase(evento.target.value)}
              />
            </Field.Root>

            <VStack gap={2} align="stretch">
              <HStack justify="space-between" align="center" flexWrap="wrap" gap={2}>
                <HStack gap={1.5}>
                  <CalendarClock size={14} />
                  <Text fontSize="xs" fontWeight="medium" color="fg.muted">
                    {podeGoogleFotos
                      ? 'Data e horário (Google Fotos / Galeria)'
                      : 'Data e horário do vídeo'}
                  </Text>
                </HStack>
                <HStack gap={1}>
                  <Button
                    size="xs"
                    variant="ghost"
                    borderRadius="lg"
                    onClick={() => aplicarAtalhoData(0)}
                  >
                    Agora
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    borderRadius="lg"
                    onClick={() => aplicarAtalhoData(-1, '12:00')}
                  >
                    Ontem
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    borderRadius="lg"
                    onClick={() => setDataCaptura(origem.dataSugeridaIso)}
                  >
                    Original
                  </Button>
                </HStack>
              </HStack>

              <SimpleGrid columns={modo === 'separar' && quantidadeTrechos > 1 ? 2 : 1} gap={2.5}>
                <Input
                  size="sm"
                  type="datetime-local"
                  borderRadius="lg"
                  value={dataCaptura}
                  onChange={(evento) => setDataCaptura(evento.target.value)}
                />
                {modo === 'separar' && quantidadeTrechos > 1 && (
                  <Field.Root>
                    <Input
                      size="sm"
                      type="number"
                      min={0}
                      max={1440}
                      borderRadius="lg"
                      placeholder="Minutos entre clipes"
                      value={intervaloMinutos}
                      onChange={(evento) => setIntervaloMinutos(Number(evento.target.value) || 0)}
                    />
                    <Field.HelperText fontSize="11px">
                      +{intervaloMinutos} min entre cada clipe
                    </Field.HelperText>
                  </Field.Root>
                )}
              </SimpleGrid>
            </VStack>

            {podeCategorizar && (
              <VStack gap={1.5} align="stretch">
                <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                  Categoria e destino
                </Text>
                <VStack
                  gap={0.5}
                  align="stretch"
                  maxH="200px"
                  overflowY="auto"
                  borderWidth="1px"
                  borderColor="border.subtle"
                  borderRadius="xl"
                  p={1}
                >
                  <OpcaoCategoriaDestino
                    nome="Sem categoria"
                    descricao="Salva na biblioteca para categorizar depois."
                    selecionada={categoriaId === VALOR_SEM_CATEGORIA}
                    onSelecionar={() => setCategoriaId(VALOR_SEM_CATEGORIA)}
                  />
                  {categoriasOrdenadas.map((categoria) => (
                    <OpcaoCategoriaDestino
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
                disabled={enviandoExportacao}
                onClick={confirmarExportacao}
              >
                {enviandoExportacao ? (
                  <Spinner size="xs" />
                ) : (
                  enviaAoGoogleFotos && <Images size={14} />
                )}
                {upload.status === 'enviando'
                  ? `Enviando (${porcentagemUploadExata.toFixed(1)}%)...`
                  : enviaAoGoogleFotos
                    ? 'Exportar e enviar ao Google Fotos'
                    : 'Exportar e salvar'}
              </Button>
            </HStack>
          </VStack>
        )}
      </Dialog.Body>
    </>
  )
}

interface OpcaoCategoriaDestinoProps {
  nome: string
  descricao?: string
  temAlbumGoogleFotos?: boolean
  selecionada: boolean
  onSelecionar: () => void
}

function OpcaoCategoriaDestino({
  nome,
  descricao,
  temAlbumGoogleFotos = false,
  selecionada,
  onSelecionar,
}: OpcaoCategoriaDestinoProps) {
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
      bg={selecionada ? 'cirqueira.brand.500/12' : 'transparent'}
      _hover={{ bg: selecionada ? 'cirqueira.brand.500/18' : 'bg.muted' }}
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
