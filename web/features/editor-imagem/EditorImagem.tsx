import { useCategorias } from '@/features/downloads-video/hooks/useDownloadsVideo'
import { useMountEffect, useSEO } from '@/shared/hooks'
import { Box, Button, Flex, Tabs, Text, VStack } from '@chakra-ui/react'
import {
  Frame,
  ImageOff,
  Layers,
  MousePointerClick,
  SlidersHorizontal,
  SunMedium,
} from 'lucide-react'
import { type ChangeEvent, type DragEvent, memo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AreaEdicaoCanvas } from './components/AreaEdicaoCanvas'
import { BarraEstiloRapido } from './components/BarraEstiloRapido'
import { BarraFerramentasEditor } from './components/BarraFerramentasEditor'
import { CabecalhoEditor } from './components/CabecalhoEditor'
import { ControleZoom } from './components/ControleZoom'
import { ListaCamadas } from './components/ListaCamadas'
import { ModalEscolhaImagemColada } from './components/ModalEscolhaImagemColada'
import { ModalHistoricoProjetos } from './components/ModalHistoricoProjetos'
import { type DadosSalvarEdicao, ModalSalvarEdicao } from './components/ModalSalvarEdicao'
import { PainelAjustesImagem } from './components/PainelAjustesImagem'
import { PainelPropriedades } from './components/PainelPropriedades'
import { PainelTela } from './components/PainelTela'
import { ZonaColarImagem } from './components/ZonaColarImagem'
import { useAtalhosEditor } from './hooks/useAtalhosEditor'
import { useCoresRecentes } from './hooks/useCoresRecentes'
import { useEditorImagem } from './hooks/useEditorImagem'
import {
  type ProjetoCarregado,
  useAbrirProjetoImagem,
  useImagemDaMidia,
  useProjetosImagem,
  useSalvarEdicao,
  useSalvarProjetoImagem,
} from './hooks/useEditorImagemApi'
import { useExportacaoEdicao } from './hooks/useExportacaoEdicao'
import { useZoomEditor } from './hooks/useZoomEditor'
import type { AlteracaoAnotacao, Anotacao, ComandoAtalho, ImagemPendenteEscolha } from './types'
import { contarAjustesAtivos } from './utils/ajustesImagem'
import { extrairImagemDaTransferencia } from './utils/areaTransferencia'
import { descreverImagem, prepararPreviaImagemColada } from './utils/carregamentoImagem'
import {
  type FormatoExportacao,
  gerarImagemEditada,
  gerarMiniaturaProjeto,
  sanitizarNomeArquivo,
  sugerirNomeArquivo,
} from './utils/exportacaoImagem'
import './utils/fontesEditor'
import {
  coletarCamadasNovasParaEnvio,
  gerarTituloPadraoProjeto,
  montarEstadoCena,
} from './utils/projetosImagem'
import { ROTULO_TIPO_ANOTACAO, temPropriedade } from './utils/propriedadesPainel'

const PARAMETRO_MIDIA = 'midia'
const PARAMETRO_PROJETO = 'projeto'
const TIPOS_ACEITOS = 'image/png,image/jpeg,image/webp,image/gif'

type AbaPainel = 'estilo' | 'ajustes' | 'camadas' | 'tela'

interface ProjetoAtivo {
  uuid: string
  titulo: string
}

const ALTURA_CABECALHO_APP = '56px'
const FUNDO_AREA_TRABALHO =
  'radial-gradient(circle, color-mix(in srgb, var(--chakra-colors-fg) 14%, transparent) 1px, transparent 1px) 0 0 / 18px 18px'

export function Component() {
  return <EditorImagemView />
}

const EditorImagemView = memo(function EditorImagemView() {
  useSEO({
    title: 'Editor de Imagem',
    description:
      'Cole imagens, junte camadas, adicione formas e textos, salve no histórico e reedite quando quiser.',
    keywords: 'editor de imagem, anotar print, criar imagem, camadas, projetos, cirqueirax',
  })

  const [parametros, setParametros] = useSearchParams()
  const midiaUuid = parametros.get(PARAMETRO_MIDIA)
  const projetoUrlUuid = parametros.get(PARAMETRO_PROJETO)
  const consultaMidia = useImagemDaMidia(midiaUuid)
  const consultaProjetosResumo = useProjetosImagem(1, 1, '')
  const editor = useEditorImagem(consultaMidia.data ?? null)
  const exportacao = useExportacaoEdicao()
  const { coresRecentes, registrarCor } = useCoresRecentes()
  const { data: categorias = [] } = useCategorias()
  const salvarEdicao = useSalvarEdicao(categorias)
  const salvarProjeto = useSalvarProjetoImagem()
  const abrirProjeto = useAbrirProjetoImagem()

  const [modalSalvarAberto, setModalSalvarAberto] = useState(false)
  const [modalHistoricoAberto, setModalHistoricoAberto] = useState(false)
  const [imagemPendente, setImagemPendente] = useState<ImagemPendenteEscolha | null>(null)
  const [projetoAtual, setProjetoAtual] = useState<ProjetoAtivo | null>(null)
  const [abrindoProjetoUuid, setAbrindoProjetoUuid] = useState<string | null>(null)
  const [arrastandoArquivo, setArrastandoArquivo] = useState(false)
  const [aba, setAba] = useState<AbaPainel>('estilo')
  const [ultimaSelecionadaId, setUltimaSelecionadaId] = useState<string | null>(null)

  const seletorArquivoRef = useRef<HTMLInputElement>(null)
  const seletorCamadaImagemRef = useRef<HTMLInputElement>(null)
  const camadasNoServidorRef = useRef<Set<string>>(new Set())
  const baseNoServidorIdRef = useRef<string | null>(null)

  const { imagem, recorte, selecionada } = editor
  const zoom = useZoomEditor(recorte?.largura ?? 0, recorte?.altura ?? 0)

  const selecionadaId = selecionada?.id ?? null
  if (selecionadaId !== ultimaSelecionadaId) {
    setUltimaSelecionadaId(selecionadaId)
    if (selecionadaId) setAba('estilo')
  }

  function selecionarPelaLista(id: string) {
    setUltimaSelecionadaId(id)
    editor.selecionarAnotacao(id)
  }

  function limparVinculoProjetoAtual() {
    setProjetoAtual(null)
    camadasNoServidorRef.current = new Set()
    baseNoServidorIdRef.current = null
  }

  function aplicarProjetoCarregado(carregado: ProjetoCarregado) {
    editor.carregarProjetoSalvo(
      carregado.imagem,
      carregado.anotacoes,
      carregado.recursos,
      carregado.ajustes
    )
    setProjetoAtual({ uuid: carregado.projeto.uuid, titulo: carregado.projeto.titulo })
    camadasNoServidorRef.current = new Set(carregado.projeto.camadasImagemIds)
    baseNoServidorIdRef.current = carregado.projeto.temImagemBase ? carregado.imagem.id : null
    setParametros({ [PARAMETRO_PROJETO]: carregado.projeto.uuid }, { replace: true })
    setModalHistoricoAberto(false)
  }

  function abrirProjetoDoHistorico(uuid: string) {
    setAbrindoProjetoUuid(uuid)
    abrirProjeto.mutate(uuid, {
      onSuccess: (carregado) => aplicarProjetoCarregado(carregado),
      onError: () => {
        if (!imagem) editor.novaTela()
      },
      onSettled: () => setAbrindoProjetoUuid(null),
    })
  }

  useMountEffect(() => {
    if (projetoUrlUuid) {
      abrirProjetoDoHistorico(projetoUrlUuid)
      return
    }
    if (!midiaUuid) editor.novaTela()
  })

  function descartarImagemPendente() {
    if (imagemPendente) URL.revokeObjectURL(imagemPendente.urlPrevia)
    setImagemPendente(null)
  }

  function substituirComArquivo(arquivo: File) {
    if (midiaUuid || projetoUrlUuid) setParametros({}, { replace: true })
    limparVinculoProjetoAtual()
    editor.carregarArquivoColado(arquivo)
  }

  async function solicitarEscolhaImagem(arquivo: File) {
    if (!imagem) {
      substituirComArquivo(arquivo)
      return
    }
    try {
      const previa = await prepararPreviaImagemColada(arquivo)
      if (imagemPendente) URL.revokeObjectURL(imagemPendente.urlPrevia)
      setImagemPendente(previa)
    } catch {
      substituirComArquivo(arquivo)
    }
  }

  function confirmarColocarImagemNaTela() {
    if (!imagemPendente) return
    const { arquivo, urlPrevia } = imagemPendente
    URL.revokeObjectURL(urlPrevia)
    setImagemPendente(null)
    editor.adicionarImagemColadaNaTela(arquivo)
  }

  function confirmarSubstituirTela() {
    if (!imagemPendente) return
    const { arquivo, urlPrevia } = imagemPendente
    URL.revokeObjectURL(urlPrevia)
    setImagemPendente(null)
    substituirComArquivo(arquivo)
  }

  function comecarDoZero() {
    if (midiaUuid || projetoUrlUuid) setParametros({}, { replace: true })
    limparVinculoProjetoAtual()
    editor.novaTela()
  }

  function copiar() {
    if (!imagem) return
    exportacao.copiar(
      imagem,
      editor.obterAnotacoesConfirmadas(),
      editor.obterRecursosImagem(),
      editor.obterAjustes()
    )
  }

  function baixar(formato: FormatoExportacao) {
    if (!imagem) return
    exportacao.baixar(
      imagem,
      editor.obterAnotacoesConfirmadas(),
      formato,
      editor.obterRecursosImagem(),
      editor.obterAjustes()
    )
  }

  function abrirModalSalvar() {
    if (!imagem) return
    editor.confirmarTexto()
    setModalSalvarAberto(true)
  }

  async function persistirNoHistorico(titulo: string, projetoUuidAlvo: string | null) {
    if (!imagem) return
    const anotacoes = editor.obterAnotacoesConfirmadas()
    const recursos = editor.obterRecursosImagem()
    const ajustes = editor.obterAjustes()
    const miniatura = await gerarMiniaturaProjeto(imagem, anotacoes, recursos, ajustes)
    const estadoCena = montarEstadoCena(imagem, anotacoes, titulo, ajustes)
    const mesmoProjeto = Boolean(projetoUuidAlvo && projetoUuidAlvo === projetoAtual?.uuid)
    const camadasJaEnviadas = mesmoProjeto ? camadasNoServidorRef.current : new Set<string>()
    const camadasNovas = coletarCamadasNovasParaEnvio(anotacoes, recursos, camadasJaEnviadas)
    const manterImagemBase = mesmoProjeto && baseNoServidorIdRef.current === imagem.id
    const imagemBase = !imagem.tela && !manterImagemBase ? imagem.blobOriginal : null

    const salvo = await salvarProjeto.mutateAsync({
      projetoUuid: projetoUuidAlvo,
      titulo,
      estadoCena,
      mediaItemOrigemUuid: imagem.mediaItemOrigemUuid,
      manterImagemBase,
      miniatura,
      imagemBase,
      camadasNovas,
    })

    setProjetoAtual({ uuid: salvo.uuid, titulo: salvo.titulo })
    camadasNoServidorRef.current = new Set(salvo.camadasImagemIds)
    baseNoServidorIdRef.current = salvo.temImagemBase ? imagem.id : null
    setParametros({ [PARAMETRO_PROJETO]: salvo.uuid }, { replace: true })
  }

  async function salvarRapidoProjetoAtual() {
    if (!projetoAtual) return
    await persistirNoHistorico(projetoAtual.titulo, projetoAtual.uuid)
  }

  async function salvar(dados: DadosSalvarEdicao) {
    if (!imagem) return
    try {
      if (dados.salvarNoHistorico) {
        const destinoUuid = dados.salvarComoNovoProjeto ? null : (projetoAtual?.uuid ?? null)
        await persistirNoHistorico(dados.tituloProjeto, destinoUuid)
      }
      if (dados.enviarParaCentralMidias) {
        const arquivo = await gerarImagemEditada(
          imagem,
          editor.obterAnotacoesConfirmadas(),
          'png',
          editor.obterRecursosImagem(),
          editor.obterAjustes()
        )
        await salvarEdicao.mutateAsync({
          arquivo,
          nomeArquivo: sanitizarNomeArquivo(dados.nomeArquivo),
          categoriaId: dados.categoriaId,
          mediaItemOrigemUuid: imagem.mediaItemOrigemUuid,
        })
      }
      setModalSalvarAberto(false)
    } catch {
      return
    }
  }

  function selecionarCor(cor: string) {
    registrarCor(cor)
    editor.selecionarCor(cor)
  }

  function confirmarAlteracao(alteracao: AlteracaoAnotacao) {
    if (alteracao.cor) registrarCor(alteracao.cor)
    if (alteracao.corPreenchimento) registrarCor(alteracao.corPreenchimento)
    editor.confirmarAlteracao(alteracao)
  }

  function executarComando(comando: ComandoAtalho) {
    if (imagemPendente || modalSalvarAberto || modalHistoricoAberto) return
    if (comando.tipo === 'ferramenta') editor.selecionarFerramenta(comando.ferramenta)
    if (comando.tipo === 'desfazer') editor.desfazer()
    if (comando.tipo === 'refazer') editor.refazer()
    if (comando.tipo === 'cancelar') editor.cancelarAcaoAtual()
    if (comando.tipo === 'copiar') copiar()
    if (comando.tipo === 'salvar') abrirModalSalvar()
    if (comando.tipo === 'excluir') editor.excluirSelecionada()
    if (comando.tipo === 'duplicar') editor.duplicarSelecionada()
    if (comando.tipo === 'deslocar') editor.deslocarSelecionada(comando.dx, comando.dy)
    if (comando.tipo === 'camada') editor.moverCamada(comando.direcao)
    if (comando.tipo === 'ajustarTamanho') editor.ajustarTamanhoSelecionada(comando.passo)
    if (comando.tipo === 'zoom') zoom.aplicar(comando.acao)
    if (comando.tipo === 'travarFerramenta') editor.alternarTravarFerramenta()
  }

  function colarAnotacao(anotacao: Anotacao | null): boolean {
    if (!imagem) return false
    return editor.colarAnotacao(anotacao)
  }

  function colarTexto(texto: string) {
    if (imagem) editor.colarTexto(texto)
  }

  useAtalhosEditor({
    aoColarImagem: solicitarEscolhaImagem,
    aoExecutarComando: executarComando,
    aoCopiarSelecao: (recortar) =>
      recortar ? editor.recortarSelecionada() : editor.copiarSelecionada(),
    aoColarAnotacao: colarAnotacao,
    aoColarTexto: colarTexto,
  })

  function copiarItemPeloBotao() {
    try {
      if (document.execCommand('copy')) return
    } catch {
      editor.copiarSelecionada()
      return
    }
    editor.copiarSelecionada()
  }

  function aoSoltarArquivo(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault()
    setArrastandoArquivo(false)
    const arquivo = extrairImagemDaTransferencia(evento.dataTransfer)
    if (arquivo) solicitarEscolhaImagem(arquivo)
  }

  function aoArrastarSobre(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault()
    if (!arrastandoArquivo) setArrastandoArquivo(true)
  }

  function aoEscolherArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (arquivo) solicitarEscolhaImagem(arquivo)
  }

  function aoEscolherImagemCamada(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (arquivo) editor.adicionarImagemColadaNaTela(arquivo)
  }

  function aoProjetoApagado(uuid: string) {
    if (projetoAtual?.uuid !== uuid) return
    limparVinculoProjetoAtual()
    setParametros({}, { replace: true })
  }

  function aoProjetoRenomeado(uuid: string, titulo: string) {
    if (projetoAtual?.uuid !== uuid) return
    setProjetoAtual({ uuid, titulo })
  }

  const carregando = editor.carregandoImagem || consultaMidia.isLoading || abrirProjeto.isPending
  const alvo = editor.alvoPainel
  const totalCamadas = editor.historico.anotacoes.filter((item) => item.tipo !== 'recorte').length
  const totalAjustes = contarAjustesAtivos(editor.ajustes)
  const totalProjetosSalvos = consultaProjetosResumo.data?.total ?? 0
  const salvandoGeral = salvarProjeto.isPending || salvarEdicao.isPending

  const areaVazia = consultaMidia.isError ? (
    <VStack gap={3} color="fg.subtle" textAlign="center" m="auto">
      <ImageOff size={32} strokeWidth={1.5} />
      <Text fontSize="sm">Não foi possível abrir essa mídia. Cole outra imagem.</Text>
      <Button size="sm" variant="outline" borderRadius="lg" onClick={comecarDoZero}>
        Começar do zero
      </Button>
    </VStack>
  ) : (
    <Box m="auto">
      <ZonaColarImagem
        carregando={carregando || !imagem}
        onEscolherArquivo={() => seletorArquivoRef.current?.click()}
      />
    </Box>
  )

  return (
    <Flex
      direction="column"
      w="full"
      h={{ base: 'auto', lg: `calc(100dvh - ${ALTURA_CABECALHO_APP})` }}
      minH={{ base: `calc(100dvh - ${ALTURA_CABECALHO_APP})`, lg: 0 }}
      overflow={{ base: 'visible', lg: 'hidden' }}
      onDragOver={aoArrastarSobre}
      onDragLeave={() => setArrastandoArquivo(false)}
      onDrop={aoSoltarArquivo}
    >
      <input
        ref={seletorArquivoRef}
        type="file"
        accept={TIPOS_ACEITOS}
        onChange={aoEscolherArquivo}
        style={{ display: 'none' }}
      />
      <input
        ref={seletorCamadaImagemRef}
        type="file"
        accept={TIPOS_ACEITOS}
        onChange={aoEscolherImagemCamada}
        style={{ display: 'none' }}
      />

      <CabecalhoEditor
        descricaoImagem={imagem ? descreverImagem(imagem, recorte) : null}
        tituloProjetoAtual={projetoAtual?.titulo ?? null}
        totalProjetosSalvos={totalProjetosSalvos}
        salvandoProjeto={salvarProjeto.isPending}
        temImagem={Boolean(imagem)}
        copiando={exportacao.copiando}
        podeDesfazer={editor.podeDesfazer}
        podeRefazer={editor.podeRefazer}
        temAnotacoes={editor.temAnotacoes}
        onDesfazer={editor.desfazer}
        onRefazer={editor.refazer}
        onLimpar={editor.limpar}
        onAbrirArquivo={() => seletorArquivoRef.current?.click()}
        onNovaTela={comecarDoZero}
        onAbrirHistorico={() => setModalHistoricoAberto(true)}
        onBaixar={baixar}
        onSalvar={abrirModalSalvar}
        onSalvarRapido={projetoAtual ? salvarRapidoProjetoAtual : undefined}
        onCopiar={copiar}
      />

      <Flex direction={{ base: 'column', lg: 'row' }} flex="1" minH={0}>
        {imagem && (
          <BarraFerramentasEditor
            ferramenta={editor.ferramenta}
            travarFerramenta={editor.travarFerramenta}
            onSelecionarFerramenta={editor.selecionarFerramenta}
            onAlternarTravar={editor.alternarTravarFerramenta}
            onInserirImagem={() => seletorCamadaImagemRef.current?.click()}
          />
        )}

        <Box
          position="relative"
          flex="1"
          minW={0}
          minH={{ base: '60dvh', lg: 0 }}
          bg={arrastandoArquivo ? 'cirqueira.brand.500/8' : 'bg.subtle'}
          outline={arrastandoArquivo ? '2px dashed' : 'none'}
          outlineColor="cirqueira.brand.500"
          outlineOffset="-8px"
          transition="background 0.15s ease"
        >
          <Box
            ref={zoom.registrarArea}
            position="absolute"
            inset={0}
            display="flex"
            overflow="auto"
            p={{ base: 4, md: 6 }}
            pt={imagem ? { base: 16, md: 16 } : undefined}
            style={{ background: FUNDO_AREA_TRABALHO }}
          >
            {imagem && !carregando && recorte ? (
              <AreaEdicaoCanvas
                imagem={imagem}
                larguraTela={recorte.largura}
                zoom={zoom.zoom}
                ferramenta={editor.ferramenta}
                textoEmEdicao={editor.textoEmEdicao}
                registrarCanvasBase={editor.registrarCanvasBase}
                registrarCanvasSobreposicao={editor.registrarCanvasSobreposicao}
                onIniciarDesenho={editor.iniciarDesenho}
                onMoverDesenho={editor.moverDesenho}
                onFinalizarDesenho={editor.finalizarDesenho}
                onDuploClique={editor.editarTextoComDuploClique}
                onAtualizarTexto={editor.atualizarTexto}
                onConfirmarTexto={editor.confirmarTexto}
                onCancelarTexto={editor.cancelarAcaoAtual}
              />
            ) : (
              areaVazia
            )}
          </Box>

          {imagem && (
            <Flex
              position="absolute"
              top={3}
              left={3}
              right={3}
              justify="center"
              pointerEvents="none"
              zIndex={2}
            >
              <Box pointerEvents="auto" maxW="full">
                <BarraEstiloRapido
                  estilo={editor.estilo}
                  coresRecentes={coresRecentes}
                  rotuloAlvo={selecionada ? ROTULO_TIPO_ANOTACAO[selecionada.tipo] : null}
                  semAlvo={!alvo}
                  temSelecao={Boolean(selecionada)}
                  bloqueada={Boolean(selecionada?.bloqueada)}
                  mostrarEspessura={Boolean(alvo && temPropriedade(alvo.tipo, 'espessura'))}
                  onSelecionarCor={selecionarCor}
                  onSelecionarEspessura={editor.selecionarEspessura}
                  onCopiar={copiarItemPeloBotao}
                  onDuplicar={editor.duplicarSelecionada}
                  onExcluir={editor.excluirSelecionada}
                />
              </Box>
            </Flex>
          )}

          {imagem && (
            <Box position="absolute" right={3} bottom={3} zIndex={2}>
              <ControleZoom zoom={zoom.zoom} ajustado={zoom.ajustado} onAplicar={zoom.aplicar} />
            </Box>
          )}
        </Box>

        {imagem && (
          <Flex
            as="aside"
            direction="column"
            w={{ base: 'full', lg: '320px' }}
            flexShrink={0}
            bg="bg.panel"
            borderColor="border.subtle"
            borderTopWidth={{ base: '1px', lg: 0 }}
            borderLeftWidth={{ base: 0, lg: '1px' }}
            minH={0}
          >
            <Tabs.Root
              value={aba}
              onValueChange={({ value }) => setAba(value as AbaPainel)}
              variant="line"
              size="sm"
              colorPalette="brand"
              display="flex"
              flexDirection="column"
              flex="1"
              minH={0}
            >
              <Tabs.List px={2} flexShrink={0}>
                <Tabs.Trigger value="estilo" flex="1" justifyContent="center">
                  <SlidersHorizontal size={14} />
                  Estilo
                </Tabs.Trigger>
                <Tabs.Trigger value="ajustes" flex="1" justifyContent="center">
                  <SunMedium size={14} />
                  Ajustes
                  {totalAjustes > 0 && (
                    <Box
                      as="span"
                      px={1.5}
                      borderRadius="full"
                      bg="cirqueira.brand.500/15"
                      fontSize="2xs"
                      color="cirqueira.brand.400"
                    >
                      {totalAjustes}
                    </Box>
                  )}
                </Tabs.Trigger>
                <Tabs.Trigger value="camadas" flex="1" justifyContent="center">
                  <Layers size={14} />
                  Camadas
                  {totalCamadas > 0 && (
                    <Box
                      as="span"
                      px={1.5}
                      borderRadius="full"
                      bg="bg.muted"
                      fontSize="2xs"
                      color="fg.muted"
                    >
                      {totalCamadas}
                    </Box>
                  )}
                </Tabs.Trigger>
                <Tabs.Trigger value="tela" flex="1" justifyContent="center">
                  <Frame size={14} />
                  {imagem.tela ? 'Tela' : 'Imagem'}
                </Tabs.Trigger>
              </Tabs.List>

              <Box flex="1" minH={0} overflowY="auto">
                <Tabs.Content value="estilo" p={4}>
                  {alvo ? (
                    <PainelPropriedades
                      alvo={alvo}
                      coresRecentes={coresRecentes}
                      onPrevisualizar={editor.previsualizarAlteracao}
                      onCancelarPrevisualizacao={editor.cancelarPrevisualizacao}
                      onConfirmar={confirmarAlteracao}
                      onEditarTexto={editor.editarTextoSelecionado}
                      onDuplicar={editor.duplicarSelecionada}
                      onExcluir={editor.excluirSelecionada}
                      onMoverCamada={editor.moverCamada}
                      onAlinhar={editor.alinharSelecionada}
                      onAjustarImagemNaTela={editor.ajustarImagemSelecionadaNaTela}
                      onRestaurarProporcaoImagem={editor.restaurarProporcaoImagemSelecionada}
                    />
                  ) : (
                    <VStack gap={3} py={8} color="fg.subtle" textAlign="center">
                      <MousePointerClick size={26} strokeWidth={1.5} />
                      <Text fontSize="sm" color="fg.muted" fontWeight="medium">
                        Nada selecionado
                      </Text>
                      <Text fontSize="xs" maxW="240px">
                        Clique num item para mover, esticar pelas alças e trocar cor, tamanho e
                        preenchimento. Ou cole imagens com Ctrl + V para montar sua composição.
                      </Text>
                    </VStack>
                  )}
                </Tabs.Content>
                <Tabs.Content value="ajustes" p={4}>
                  <PainelAjustesImagem
                    ajustes={editor.ajustes}
                    fonteMiniatura={editor.fonteMiniaturaAjustes}
                    modoTela={Boolean(imagem.tela)}
                    coresRecentes={coresRecentes}
                    onPrevisualizar={editor.previsualizarAjustes}
                    onAplicar={editor.aplicarAjustes}
                    onRestaurar={editor.restaurarAjustes}
                    onComparar={editor.compararComOriginal}
                  />
                </Tabs.Content>
                <Tabs.Content value="camadas" p={3}>
                  <ListaCamadas
                    anotacoes={editor.historico.anotacoes}
                    selecionadaId={selecionadaId}
                    onSelecionar={selecionarPelaLista}
                    onMover={editor.moverCamada}
                    onExcluir={editor.excluirAnotacao}
                    onAlternarVisibilidade={editor.alternarVisibilidade}
                    onAlternarBloqueio={editor.alternarBloqueio}
                  />
                </Tabs.Content>
                <Tabs.Content value="tela" p={4}>
                  <PainelTela
                    imagem={imagem}
                    coresRecentes={coresRecentes}
                    onConfigurar={editor.configurarTela}
                    onNovaTela={comecarDoZero}
                  />
                </Tabs.Content>
              </Box>
            </Tabs.Root>
          </Flex>
        )}
      </Flex>

      <ModalEscolhaImagemColada
        pendente={imagemPendente}
        temCamadasAtuais={totalCamadas > 0}
        onColocarNaTela={confirmarColocarImagemNaTela}
        onSubstituirTela={confirmarSubstituirTela}
        onCancelar={descartarImagemPendente}
      />

      <ModalHistoricoProjetos
        aberto={modalHistoricoAberto}
        projetoAtualUuid={projetoAtual?.uuid ?? null}
        abrindoUuid={abrindoProjetoUuid}
        onFechar={() => setModalHistoricoAberto(false)}
        onAbrirProjeto={abrirProjetoDoHistorico}
        onProjetoApagado={aoProjetoApagado}
        onProjetoRenomeado={aoProjetoRenomeado}
      />

      {imagem && (
        <ModalSalvarEdicao
          aberto={modalSalvarAberto}
          tituloSugerido={projetoAtual?.titulo ?? gerarTituloPadraoProjeto(imagem)}
          nomeSugerido={sugerirNomeArquivo(imagem)}
          projetoAtualUuid={projetoAtual?.uuid ?? null}
          categorias={categorias}
          mantemDataOriginal={Boolean(imagem.mediaItemOrigemUuid)}
          salvando={salvandoGeral}
          onFechar={() => setModalSalvarAberto(false)}
          onSalvar={salvar}
        />
      )}
    </Flex>
  )
})

export default EditorImagemView
