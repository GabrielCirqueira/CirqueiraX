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
  FolderCheck,
  Images,
  Scissors,
} from 'lucide-react'
import { memo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baixarMidiaVideo, baixarSaidaProjetoVideo } from '../api'
import type {
  AjustesVideo,
  DadosExportacaoVideo,
  DestinoExportacaoVideo,
  ModoExportacaoVideo,
  OrigemVideoEditor,
  ProgressoUploadVideo,
  QualidadeSaidaVideo,
  ResolucaoSaidaVideo,
  SessaoEditorVideoServidor,
} from '../types'
import { OPCOES_QUALIDADE_SAIDA_VIDEO, OPCOES_RESOLUCAO_SAIDA_VIDEO } from '../utils/filtrosVideo'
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
  ajustes: AjustesVideo
  preferenciasExportacao: {
    destino: DestinoExportacaoVideo
    categoriaId: string | null
    intervaloMinutosClipes: number
  }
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
  ajustes,
  preferenciasExportacao,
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
      scrollBehavior="inside"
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
            maxH="90dvh"
          >
            <ConteudoModalExportarVideo
              origem={origem}
              modo={modo}
              ajustes={ajustes}
              preferenciasExportacao={preferenciasExportacao}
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
  ajustes,
  preferenciasExportacao,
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

  const [destino, setDestino] = useState<DestinoExportacaoVideo>(() =>
    podeCategorizar ? preferenciasExportacao.destino : 'apenas_baixar'
  )
  const [nomeBase, setNomeBase] = useState(() => sugerirNomeBaseVideo(origem.nome))
  const [dataCaptura, setDataCaptura] = useState(() => origem.dataSugeridaIso)
  const [intervaloMinutos, setIntervaloMinutos] = useState(
    () => preferenciasExportacao.intervaloMinutosClipes
  )
  const [categoriaId, setCategoriaId] = useState(
    () => preferenciasExportacao.categoriaId ?? VALOR_SEM_CATEGORIA
  )
  const [resolucaoSaida, setResolucaoSaida] = useState<ResolucaoSaidaVideo>(
    () => ajustes.resolucaoSaida
  )
  const [qualidadeSaida, setQualidadeSaida] = useState<QualidadeSaidaVideo>(
    () => ajustes.qualidadeSaida
  )

  const destinoEfetivo: DestinoExportacaoVideo = podeCategorizar ? destino : 'apenas_baixar'
  const categoriasOrdenadas = ordenarCategoriasParaEdicao(categorias)
  const categoriaEscolhida = categorias.find((item) => item.uuid === categoriaId)
  const enviaAoGoogleFotos =
    destinoEfetivo === 'salvar_biblioteca' &&
    podeCategorizar &&
    podeGoogleFotos &&
    Boolean(categoriaEscolhida?.googlePhotosAlbumId)

  const renderizando = sessaoAtiva?.status === 'na_fila' || sessaoAtiva?.status === 'renderizando'
  const possuiArquivosProntos =
    (sessaoAtiva?.arquivosGerados?.length ?? 0) > 0 || (sessaoAtiva?.midiasGeradas?.length ?? 0) > 0
  const concluido = sessaoAtiva?.status === 'concluido' && possuiArquivosProntos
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
      destino: destinoEfetivo,
      nomeBase: nomeBase.trim() || sugerirNomeBaseVideo(origem.nome),
      categoriaId: destinoEfetivo === 'salvar_biblioteca' ? categoriaId || null : null,
      dataCaptura,
      intervaloMinutosClipes: Math.max(0, Math.min(1440, intervaloMinutos)),
      resolucaoSaida,
      qualidadeSaida,
    })
  }

  const listaDownloads =
    sessaoAtiva && sessaoAtiva.arquivosGerados.length > 0
      ? sessaoAtiva.arquivosGerados.map((item) => ({
          chave: `${sessaoAtiva.projetoUuid ?? 'saida'}-${item.indice}`,
          nome: item.nomeArquivo,
          tamanho: item.tamanhoBytes,
          onBaixar: sessaoAtiva.projetoUuid
            ? () =>
                void baixarSaidaProjetoVideo(
                  sessaoAtiva.projetoUuid ?? '',
                  item.indice,
                  item.nomeArquivo
                )
            : item.mediaItemUuid
              ? () => void baixarMidiaVideo(item.mediaItemUuid ?? '', item.nomeArquivo)
              : null,
          naBiblioteca: Boolean(item.mediaItemUuid),
        }))
      : (sessaoAtiva?.midiasGeradas ?? []).map((midia, indice) => {
          const metadata = midia.metadata as Record<string, unknown> | undefined
          const nomeArquivo =
            typeof metadata?.nome_original === 'string'
              ? metadata.nome_original
              : `Clipe ${indice + 1}.mp4`
          return {
            chave: midia.uuid,
            nome: nomeArquivo,
            tamanho: typeof metadata?.tamanho_bytes === 'number' ? metadata.tamanho_bytes : 0,
            onBaixar: () => void baixarMidiaVideo(midia.uuid, nomeArquivo),
            naBiblioteca: true,
          }
        })

  const salvouNaBiblioteca = (sessaoAtiva?.midiasGeradas.length ?? 0) > 0

  return (
    <>
      <Dialog.Header p={0} mb={4}>
        <Dialog.Title fontSize="md" fontWeight="semibold">
          {concluido
            ? 'Exportação concluída'
            : renderizando
              ? 'Renderizando vídeo no servidor'
              : 'Exportar vídeo editado'}
        </Dialog.Title>
      </Dialog.Header>

      <Dialog.Body p={0} overflowY="auto">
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
                  {salvouNaBiblioteca
                    ? listaDownloads.length === 1
                      ? 'Vídeo pronto para baixar e salvo na biblioteca!'
                      : `${listaDownloads.length} clipes prontos e salvos na biblioteca!`
                    : listaDownloads.length === 1
                      ? 'Vídeo pronto para download!'
                      : `${listaDownloads.length} clipes prontos para download!`}
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  Salvo em "Meus vídeos editados" com todas as suas configurações para reeditar
                  depois.
                </Text>
              </VStack>
            </HStack>

            <VStack gap={2} align="stretch" maxH="240px" overflowY="auto">
              {listaDownloads.map((item) => (
                <HStack
                  key={item.chave}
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
                      {item.nome}
                    </Text>
                    <HStack gap={2} fontSize="11px" color="fg.subtle">
                      {item.tamanho > 0 && <Text>{formatarTamanhoArquivo(item.tamanho)}</Text>}
                      {item.naBiblioteca && (
                        <Badge size="xs" colorPalette="blue" borderRadius="md">
                          Na biblioteca
                        </Badge>
                      )}
                    </HStack>
                  </VStack>

                  {item.onBaixar && (
                    <Button
                      size="xs"
                      colorPalette="brand"
                      borderRadius="lg"
                      flexShrink={0}
                      onClick={item.onBaixar}
                    >
                      <Download size={13} />
                      Baixar MP4
                    </Button>
                  )}
                </HStack>
              ))}
            </VStack>

            <HStack
              justify="flex-end"
              gap={2}
              pt={3}
              borderTopWidth="1px"
              borderColor="border.subtle"
            >
              {salvouNaBiblioteca && podeCentralMidias && (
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
              <Button size="sm" variant="outline" borderRadius="lg" onClick={onFechar}>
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

            {podeCategorizar && (
              <VStack gap={1.5} align="stretch">
                <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                  Como deseja exportar?
                </Text>
                <SimpleGrid columns={2} gap={2}>
                  <Box
                    as="button"
                    p={3}
                    borderRadius="xl"
                    borderWidth="1.5px"
                    textAlign="left"
                    cursor="pointer"
                    borderColor={
                      destinoEfetivo === 'apenas_baixar' ? 'cirqueira.brand.500' : 'border.subtle'
                    }
                    bg={destinoEfetivo === 'apenas_baixar' ? 'cirqueira.brand.500/10' : 'bg.canvas'}
                    transition="all 0.14s ease"
                    onClick={() => setDestino('apenas_baixar')}
                  >
                    <HStack gap={2} mb={1}>
                      <Download size={15} />
                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color={destinoEfetivo === 'apenas_baixar' ? 'cirqueira.brand.400' : 'fg'}
                      >
                        Apenas baixar MP4
                      </Text>
                    </HStack>
                    <Text fontSize="11px" color="fg.subtle">
                      Sem categoria. Salva só em "Meus editados" para baixar e reeditar.
                    </Text>
                  </Box>

                  <Box
                    as="button"
                    p={3}
                    borderRadius="xl"
                    borderWidth="1.5px"
                    textAlign="left"
                    cursor="pointer"
                    borderColor={
                      destinoEfetivo === 'salvar_biblioteca'
                        ? 'cirqueira.brand.500'
                        : 'border.subtle'
                    }
                    bg={
                      destinoEfetivo === 'salvar_biblioteca'
                        ? 'cirqueira.brand.500/10'
                        : 'bg.canvas'
                    }
                    transition="all 0.14s ease"
                    onClick={() => setDestino('salvar_biblioteca')}
                  >
                    <HStack gap={2} mb={1}>
                      <FolderCheck size={15} />
                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color={
                          destinoEfetivo === 'salvar_biblioteca' ? 'cirqueira.brand.400' : 'fg'
                        }
                      >
                        {podeGoogleFotos ? 'Biblioteca / Google Fotos' : 'Salvar na biblioteca'}
                      </Text>
                    </HStack>
                    <Text fontSize="11px" color="fg.subtle">
                      Categoriza, aplica data e envia para a Central / Google Fotos.
                    </Text>
                  </Box>
                </SimpleGrid>
              </VStack>
            )}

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

            <SimpleGrid columns={2} gap={3}>
              <VStack gap={1.5} align="stretch">
                <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                  Resolução
                </Text>
                <SimpleGrid columns={2} gap={1.5}>
                  {OPCOES_RESOLUCAO_SAIDA_VIDEO.map((opcao) => (
                    <Button
                      key={opcao.valor}
                      size="xs"
                      variant={resolucaoSaida === opcao.valor ? 'solid' : 'outline'}
                      colorPalette={resolucaoSaida === opcao.valor ? 'brand' : undefined}
                      borderRadius="lg"
                      onClick={() => setResolucaoSaida(opcao.valor)}
                    >
                      {opcao.rotulo}
                    </Button>
                  ))}
                </SimpleGrid>
              </VStack>

              <VStack gap={1.5} align="stretch">
                <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                  Compressão
                </Text>
                <SimpleGrid columns={3} gap={1.5}>
                  {OPCOES_QUALIDADE_SAIDA_VIDEO.map((opcao) => (
                    <Button
                      key={opcao.valor}
                      size="xs"
                      variant={qualidadeSaida === opcao.valor ? 'solid' : 'outline'}
                      colorPalette={qualidadeSaida === opcao.valor ? 'brand' : undefined}
                      borderRadius="lg"
                      title={opcao.detalhe}
                      onClick={() => setQualidadeSaida(opcao.valor)}
                    >
                      {opcao.rotulo}
                    </Button>
                  ))}
                </SimpleGrid>
              </VStack>
            </SimpleGrid>

            {destinoEfetivo === 'salvar_biblioteca' && (
              <>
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

                  <SimpleGrid
                    columns={modo === 'separar' && quantidadeTrechos > 1 ? 2 : 1}
                    gap={2.5}
                  >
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
                          onChange={(evento) =>
                            setIntervaloMinutos(Number(evento.target.value) || 0)
                          }
                        />
                        <Field.HelperText fontSize="11px">
                          +{intervaloMinutos} min entre cada clipe
                        </Field.HelperText>
                      </Field.Root>
                    )}
                  </SimpleGrid>
                </VStack>

                <VStack gap={1.5} align="stretch">
                  <Text fontSize="xs" color="fg.muted" fontWeight="medium">
                    Categoria e destino
                  </Text>
                  <VStack
                    gap={0.5}
                    align="stretch"
                    maxH="180px"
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
              </>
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
                ) : destinoEfetivo === 'apenas_baixar' ? (
                  <Download size={14} />
                ) : (
                  enviaAoGoogleFotos && <Images size={14} />
                )}
                {upload.status === 'enviando'
                  ? `Enviando (${porcentagemUploadExata.toFixed(1)}%)...`
                  : destinoEfetivo === 'apenas_baixar'
                    ? 'Renderizar para baixar'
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
