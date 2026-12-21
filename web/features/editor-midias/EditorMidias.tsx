import { useCategorias } from '@/features/downloads-video/hooks/useDownloadsVideo'
import { PainelAjustesImagem } from '@/features/editor-imagem/components/PainelAjustesImagem'
import { BotaoMelhorar } from '@/features/editor-imagem/components/lote/BotaoMelhorar'
import { VisualizadorFotoLote } from '@/features/editor-imagem/components/lote/VisualizadorFotoLote'
import { useBitmapDoBlob } from '@/features/editor-imagem/hooks/useBitmapDoBlob'
import { useCoresRecentes } from '@/features/editor-imagem/hooks/useCoresRecentes'
import { useExportacaoLote } from '@/features/editor-imagem/hooks/useExportacaoLote'
import { useLoteImagens } from '@/features/editor-imagem/hooks/useLoteImagens'
import { usePreviaFotoLote } from '@/features/editor-imagem/hooks/usePreviaFotoLote'
import type { AjustesImagem, ProgressoExportacaoLote } from '@/features/editor-imagem/types'
import {
  AJUSTES_PADRAO_IMAGEM,
  normalizarAjustesImagem,
  temAjustesAtivos,
} from '@/features/editor-imagem/utils/ajustesImagem'
import type { AjustesVideo } from '@/features/editor-video/types'
import { ModalDataHorarioFila } from '@/features/upload-manual/components/ModalDataHorarioFila'
import { lerArquivosDoDrop } from '@/features/upload-manual/utils/arquivosUpload'
import { addToast } from '@/shared/components/ui/toaster'
import { useMountEffect, useSEO, useUpdateEffect } from '@/shared/hooks'
import { usuarioPossuiPermissao } from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import { Box, Button, Flex, HStack, Spinner, Text, VStack } from '@chakra-ui/react'
import { MousePointerClick, Target } from 'lucide-react'
import { type ChangeEvent, type DragEvent, memo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AreaSoltarMidias } from './components/AreaSoltarMidias'
import { CabecalhoMidias } from './components/CabecalhoMidias'
import { GradeMidias } from './components/GradeMidias'
import { type AbrangenciaExportacao, ModalExportarMidias } from './components/ModalExportarMidias'
import { VisualizadorVideoLote } from './components/VisualizadorVideoLote'
import { useExportacaoVideos } from './hooks/useExportacaoVideos'
import { ehArquivoDeVideo, useLoteVideos } from './hooks/useLoteVideos'
import { UUID_PROJETO_NOVO, useProjetoMidias } from './hooks/useProjetoMidias'
import type { FiltroTipoMidia } from './types'
import {
  ajustesImagemDeVideo,
  aplicarParcialNoVideo,
  contarAjustesComunsAtivos,
} from './utils/ajustesComuns'
import { montarRotaProjetoMidias } from './utils/rotas'

const ALTURA_CABECALHO_APP = '56px'
const TIPOS_ACEITOS = 'image/*,video/*,.heic,.heif,.mkv,.avi,.3gp'

function ehCampoDeTexto(alvo: EventTarget | null): boolean {
  return (
    alvo instanceof HTMLElement &&
    (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))
  )
}

export function Component() {
  const { uuid = UUID_PROJETO_NOVO } = useParams()
  return <EditorMidiasView uuid={uuid} />
}

const EditorMidiasView = memo(function EditorMidiasView({ uuid }: { uuid: string }) {
  useSEO({
    title: 'Editor de mídias',
    description:
      'Ajuste fotos e vídeos juntos, corte vídeos e envie tudo para o Google Fotos de uma vez.',
  })

  const navigate = useNavigate()
  const usuario = useAuthStore((s) => s.usuario)
  const podeImagem = usuarioPossuiPermissao(usuario, 'editor_imagem')
  const podeVideo = usuarioPossuiPermissao(usuario, 'editor_video')
  const lote = useLoteImagens()
  const vid = useLoteVideos()
  const expFotos = useExportacaoLote()
  const expVideos = useExportacaoVideos()
  const { data: categorias = [] } = useCategorias()
  const { coresRecentes } = useCoresRecentes()
  const [filtro, setFiltro] = useState<FiltroTipoMidia>('todas')
  const [arrastando, setArrastando] = useState(false)
  const [comparando, setComparando] = useState(false)
  const [ajustesPrevia, setAjustesPrevia] = useState<AjustesImagem | null>(null)
  const [ajustesVideoPrevia, setAjustesVideoPrevia] = useState<AjustesVideo | null>(null)
  const [modalDatasAberto, setModalDatasAberto] = useState(false)
  const [modalExportarAberto, setModalExportarAberto] = useState(false)
  const seletorArquivosRef = useRef<HTMLInputElement | null>(null)
  const seletorPastaRef = useRef<HTMLInputElement | null>(null)

  const { fotos, selecionadas, focada } = lote
  const { videos, selecionados, focado } = vid
  const projeto = useProjetoMidias({
    uuidRota: uuid,
    fotos,
    videos,
    restaurarFotos: lote.restaurarFotos,
    restaurarVideos: vid.restaurarVideos,
    aoCriarProjeto: (novoUuid) => navigate(montarRotaProjetoMidias(novoUuid), { replace: true }),
  })
  const total = fotos.length + videos.length
  const fotosSelecionadas = fotos.filter((foto) => selecionadas.has(foto.id))
  const videosSelecionados = videos.filter((video) => selecionados.has(video.id))
  const semSelecao = fotosSelecionadas.length + videosSelecionados.length === 0
  const fotosAlvo = focada ? [focada] : focado ? [] : semSelecao ? fotos : fotosSelecionadas
  const videosAlvo = focado ? [focado] : focada ? [] : semSelecao ? videos : videosSelecionados
  const idsFotosAlvo = fotosAlvo.map((foto) => foto.id)
  const idsVideosAlvo = videosAlvo.map((video) => video.id)
  const referenciaFoto = focada ?? fotosAlvo.find((foto) => foto.situacao === 'pronta') ?? null
  const referenciaVideo = focado ?? videosAlvo.find((video) => video.situacao === 'pronto') ?? null
  const ajustesReferencia = referenciaFoto
    ? referenciaFoto.ajustes
    : referenciaVideo
      ? ajustesImagemDeVideo(referenciaVideo.ajustes)
      : AJUSTES_PADRAO_IMAGEM
  const fontePrevia = usePreviaFotoLote(focada)
  const blobMiniatura = focada
    ? null
    : (referenciaFoto?.miniaturaBase ?? referenciaVideo?.miniatura ?? null)
  const fonteMiniaturaGrade = useBitmapDoBlob(blobMiniatura)
  const fonteMiniatura = fontePrevia ?? fonteMiniaturaGrade
  const totalComAjustes =
    fotos.filter((foto) => temAjustesAtivos(foto.ajustes)).length +
    videos.filter((video) => contarAjustesComunsAtivos(video.ajustes) > 0).length

  let rotuloAlvo = `tudo (${total})`
  if (focada) rotuloAlvo = 'esta foto'
  if (focado) rotuloAlvo = 'este vídeo'
  if (!focada && !focado && !semSelecao) {
    rotuloAlvo = `as ${fotosSelecionadas.length + videosSelecionados.length} selecionadas`
  }

  useUpdateEffect(() => {
    setAjustesPrevia(null)
    setAjustesVideoPrevia(null)
    setComparando(false)
  }, [focada?.id, focado?.id])

  function adicionar(arquivos: File[]) {
    const dosVideos = arquivos.filter(ehArquivoDeVideo)
    const dasImagens = arquivos.filter((arquivo) => !ehArquivoDeVideo(arquivo))
    const semPermissao = (!podeVideo ? dosVideos.length : 0) + (!podeImagem ? dasImagens.length : 0)
    const resImagens = podeImagem ? lote.adicionarArquivos(dasImagens) : null
    const resVideos = podeVideo ? vid.adicionarArquivos(dosVideos) : null
    const adicionadas = (resImagens?.adicionadas ?? 0) + (resVideos?.adicionados ?? 0)
    const ignorados = (resImagens?.ignorados ?? 0) + (resVideos?.ignorados ?? 0) + semPermissao
    const excedentes = (resImagens?.excedentes ?? 0) + (resVideos?.excedentes ?? 0)
    const avisos = [
      ignorados > 0 &&
        `${ignorados} arquivo(s) ficaram de fora (formato não aceito, repetidos ou sem permissão)`,
      excedentes > 0 && `${excedentes} passaram do limite do lote`,
    ].filter(Boolean)
    if (adicionadas === 0 && avisos.length === 0) return
    addToast({
      title: adicionadas > 0 ? `${adicionadas} arquivo(s) adicionados` : 'Nada foi adicionado',
      description: avisos.length > 0 ? `${avisos.join('. ')}.` : undefined,
      color: adicionadas > 0 ? 'success' : 'warning',
    })
  }

  function abrirFoto(id: string) {
    vid.setFocadoId(null)
    lote.setFocadaId(id)
  }

  function abrirVideo(id: string) {
    lote.setFocadaId(null)
    vid.setFocadoId(id)
  }

  function sairDoFoco() {
    lote.setFocadaId(null)
    vid.setFocadoId(null)
  }

  function vizinhoVideo(passo: number) {
    if (!focado || videos.length === 0) return
    const indice = videos.findIndex((video) => video.id === focado.id)
    const proximo = videos[(indice + passo + videos.length) % videos.length]
    if (proximo) vid.setFocadoId(proximo.id)
  }

  const atalhosRef = useRef<(evento: KeyboardEvent) => void>(() => undefined)
  atalhosRef.current = (evento: KeyboardEvent) => {
    if (ehCampoDeTexto(evento.target)) return
    const comando = evento.ctrlKey || evento.metaKey
    const tecla = evento.key.toLowerCase()
    if (comando && tecla === 'z' && !evento.shiftKey) {
      evento.preventDefault()
      lote.desfazer()
      return
    }
    if (comando && (tecla === 'y' || (tecla === 'z' && evento.shiftKey))) {
      evento.preventDefault()
      lote.refazer()
      return
    }
    if (comando && tecla === 'a' && !focada && !focado && total > 0) {
      evento.preventDefault()
      lote.selecionarTodas()
      vid.selecionarTodos()
      return
    }
    if (evento.key === 'Escape') sairDoFoco()
    if (focada && evento.key === 'ArrowLeft') lote.focarVizinha(-1)
    if (focada && evento.key === 'ArrowRight') lote.focarVizinha(1)
  }

  useMountEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => atalhosRef.current(evento)
    const aoColar = (evento: ClipboardEvent) => {
      if (ehCampoDeTexto(evento.target)) return
      const arquivos = Array.from(evento.clipboardData?.files ?? [])
      if (arquivos.length === 0) return
      evento.preventDefault()
      adicionarRef.current(arquivos)
    }
    window.addEventListener('keydown', aoTeclar)
    window.addEventListener('paste', aoColar)
    return () => {
      window.removeEventListener('keydown', aoTeclar)
      window.removeEventListener('paste', aoColar)
    }
  })
  const adicionarRef = useRef<(arquivos: File[]) => void>(() => undefined)
  adicionarRef.current = adicionar

  function aoEscolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(evento.target.files ?? [])
    evento.target.value = ''
    if (arquivos.length > 0) adicionar(arquivos)
  }

  function aoArrastarSobre(evento: DragEvent) {
    if (!evento.dataTransfer.types.includes('Files')) return
    evento.preventDefault()
    setArrastando(true)
  }

  async function aoSoltar(evento: DragEvent) {
    if (!evento.dataTransfer.types.includes('Files')) return
    evento.preventDefault()
    setArrastando(false)
    adicionar(await lerArquivosDoDrop(evento.dataTransfer))
  }

  function previsualizar(parcial: Partial<AjustesImagem>) {
    if (focada) setAjustesPrevia(normalizarAjustesImagem({ ...focada.ajustes, ...parcial }))
    if (focado) setAjustesVideoPrevia(aplicarParcialNoVideo(focado.ajustes, parcial))
  }

  function aplicar(parcial: Partial<AjustesImagem>) {
    setAjustesPrevia(null)
    setAjustesVideoPrevia(null)
    if (idsFotosAlvo.length > 0) lote.aplicarParcial(idsFotosAlvo, parcial)
    if (idsVideosAlvo.length > 0) vid.aplicarParcial(idsVideosAlvo, parcial)
  }

  function restaurar() {
    if (idsFotosAlvo.length > 0) lote.definirAjustes(idsFotosAlvo, AJUSTES_PADRAO_IMAGEM)
    if (idsVideosAlvo.length > 0) vid.restaurarAjustes(idsVideosAlvo)
  }

  function copiarAjustesFoto(destino: 'todas' | 'selecionadas') {
    if (!focada) return
    const ids =
      destino === 'todas' ? fotos.map((foto) => foto.id) : fotosSelecionadas.map((foto) => foto.id)
    lote.definirAjustes(ids, focada.ajustes)
    addToast({ title: `Ajustes copiados para ${ids.length} foto(s)`, color: 'success' })
  }

  function copiarAjustesVideo(destino: 'todos' | 'selecionados') {
    if (!focado) return
    const ids =
      destino === 'todos'
        ? videos.map((video) => video.id)
        : videosSelecionados.map((video) => video.id)
    vid.copiarAjustes(focado.ajustes, ids)
    addToast({ title: `Ajustes copiados para ${ids.length} vídeo(s)`, color: 'success' })
  }

  function limparTudo() {
    if (
      !window.confirm(
        `Apagar as ${total} mídias deste projeto? Os arquivos e ajustes delas serão apagados do servidor.`
      )
    )
      return
    lote.limparTudo()
    vid.limparTudo()
  }

  function aplicarDatas(datas: Record<string, string>) {
    const idsVideos = new Set(videos.map((video) => video.id))
    const dasFotos: Record<string, string> = {}
    for (const [id, data] of Object.entries(datas)) {
      if (idsVideos.has(id)) vid.definirData(id, data)
      else dasFotos[id] = data
    }
    if (Object.keys(dasFotos).length > 0) lote.definirDatas(dasFotos)
    setModalDatasAberto(false)
  }

  function exportar(
    destino: ProgressoExportacaoLote['destino'],
    abrangencia: AbrangenciaExportacao,
    categoriaId: string | null
  ) {
    const fotosBase =
      abrangencia === 'foco'
        ? focada
          ? [focada]
          : []
        : abrangencia === 'selecionadas'
          ? fotosSelecionadas
          : fotos
    const videosBase =
      abrangencia === 'foco'
        ? focado
          ? [focado]
          : []
        : abrangencia === 'selecionadas'
          ? videosSelecionados
          : videos
    const fotosEscolhidas = fotosBase.filter((foto) => foto.situacao === 'pronta')
    const videosEscolhidos = videosBase.filter((video) => video.situacao === 'pronto')
    if (destino === 'zip') {
      if (fotosEscolhidas.length > 0) expFotos.exportarZip(fotosEscolhidas)
      if (videosEscolhidos.length > 0) expVideos.baixar(videosEscolhidos)
      return
    }
    if (fotosEscolhidas.length > 0) expFotos.enviarParaCategoria(fotosEscolhidas, categoriaId)
    if (videosEscolhidos.length > 0) expVideos.enviarParaCategoria(videosEscolhidos, categoriaId)
  }

  const exportando = expFotos.emAndamento || expVideos.emAndamento

  function fecharExportacao() {
    if (exportando) return
    expFotos.fechar()
    expVideos.fechar()
    setModalExportarAberto(false)
  }

  function cancelarExportacao() {
    expFotos.cancelar()
    expVideos.cancelar()
  }

  const itensDatas = [
    ...fotosAlvo.map((foto) => ({
      id: foto.id,
      nome: foto.nome,
      dataCaptura: foto.dataCaptura,
      miniaturaUrl: foto.miniaturaUrl,
    })),
    ...videosAlvo.map((video) => ({
      id: video.id,
      nome: video.nome,
      dataCaptura: video.dataCaptura,
      miniaturaUrl: video.miniaturaUrl,
      ehVideo: true,
    })),
  ]

  const conteudoPrincipal = (() => {
    if (projeto.erroCarregamento) {
      return (
        <VStack h="full" justify="center" gap={3} p={6}>
          <Text fontSize="sm" color="fg.muted" textAlign="center">
            {projeto.erroCarregamento}
          </Text>
          <Button
            size="sm"
            variant="outline"
            borderRadius="lg"
            onClick={() => navigate('/editor-midias')}
          >
            Ver meus projetos
          </Button>
        </VStack>
      )
    }
    if (projeto.carregamento) {
      return (
        <VStack h="full" justify="center" gap={3} p={6}>
          <Spinner size="lg" color="cirqueira.brand.400" />
          <Text fontSize="sm" color="fg.muted">
            Abrindo o projeto
            {projeto.carregamento.total > 0 &&
              `: ${projeto.carregamento.baixados} de ${projeto.carregamento.total} fotos`}
          </Text>
        </VStack>
      )
    }
    if (total === 0) {
      return (
        <AreaSoltarMidias
          arrastando={arrastando}
          onEscolherArquivos={() => seletorArquivosRef.current?.click()}
          onEscolherPasta={() => seletorPastaRef.current?.click()}
        />
      )
    }
    if (focada) {
      return (
        <VisualizadorFotoLote
          foto={focada}
          fotos={fotos}
          fonte={fontePrevia}
          ajustesExibidos={ajustesPrevia ?? focada.ajustes}
          comparando={comparando}
          totalSelecionadas={fotosSelecionadas.length}
          onVoltar={sairDoFoco}
          onFocar={abrirFoto}
          onVizinha={lote.focarVizinha}
          onCopiarAjustes={copiarAjustesFoto}
          onDefinirData={(id, data) => lote.definirDatas({ [id]: data })}
          onRestaurarData={(id) => lote.restaurarDatas([id])}
          onLimpar={lote.limparManchas}
          onRestaurarArquivo={lote.restaurarArquivo}
        />
      )
    }
    if (focado) {
      return (
        <VisualizadorVideoLote
          video={focado}
          videos={videos}
          ajustesExibidos={ajustesVideoPrevia ?? focado.ajustes}
          comparando={comparando}
          totalSelecionados={videosSelecionados.length}
          onVoltar={sairDoFoco}
          onVizinho={vizinhoVideo}
          onDefinirCorte={vid.definirCorte}
          onDefinirData={vid.definirData}
          onCopiarAjustes={copiarAjustesVideo}
        />
      )
    }
    return (
      <GradeMidias
        fotos={fotos}
        videos={videos}
        selecionadasFotos={selecionadas}
        selecionadosVideos={selecionados}
        filtro={filtro}
        rotuloAlvo={rotuloAlvo}
        comparando={comparando}
        onFiltrar={setFiltro}
        onAbrirFoto={abrirFoto}
        onAbrirVideo={abrirVideo}
        onAlternarFoto={lote.alternarSelecao}
        onAlternarVideo={vid.alternarSelecao}
        onSelecionarImagens={() => {
          vid.limparSelecao()
          lote.selecionarTodas()
        }}
        onSelecionarVideos={() => {
          lote.limparSelecao()
          vid.selecionarTodos()
        }}
        onSelecionarTudo={() => {
          lote.selecionarTodas()
          vid.selecionarTodos()
        }}
        onLimparSelecao={() => {
          lote.limparSelecao()
          vid.limparSelecao()
        }}
        onAplicarAjustes={aplicar}
        onEditarDatas={() => setModalDatasAberto(true)}
        onRemoverSelecionadas={() => {
          lote.remover(fotosSelecionadas.map((foto) => foto.id))
          vid.remover(videosSelecionados.map((video) => video.id))
        }}
      />
    )
  })()

  return (
    <Flex
      direction="column"
      w="full"
      h={{ base: 'auto', lg: `calc(100dvh - ${ALTURA_CABECALHO_APP})` }}
      minH={{ base: `calc(100dvh - ${ALTURA_CABECALHO_APP})`, lg: 0 }}
      overflow={{ base: 'visible', lg: 'hidden' }}
      onDragOver={aoArrastarSobre}
      onDragLeave={() => setArrastando(false)}
      onDrop={aoSoltar}
    >
      <input
        ref={seletorArquivosRef}
        type="file"
        accept={TIPOS_ACEITOS}
        multiple
        onChange={aoEscolher}
        style={{ display: 'none' }}
      />
      <input
        ref={(elemento) => {
          seletorPastaRef.current = elemento
          elemento?.setAttribute('webkitdirectory', '')
        }}
        type="file"
        multiple
        onChange={aoEscolher}
        style={{ display: 'none' }}
      />

      <CabecalhoMidias
        titulo={projeto.titulo}
        resumoSincronizacao={projeto.resumo}
        onRenomear={projeto.renomear}
        onReenviar={projeto.reenviarFalhas}
        totalFotos={fotos.length}
        totalVideos={videos.length}
        totalComAjustes={totalComAjustes}
        podeDesfazer={lote.podeDesfazer}
        podeRefazer={lote.podeRefazer}
        exportando={exportando}
        podeImagem={podeImagem}
        podeVideo={podeVideo}
        onDesfazer={lote.desfazer}
        onRefazer={lote.refazer}
        onEscolherArquivos={() => seletorArquivosRef.current?.click()}
        onEscolherPasta={() => seletorPastaRef.current?.click()}
        onLimparTudo={limparTudo}
        onExportar={() => setModalExportarAberto(true)}
      />

      <Flex flex="1" minH={0} direction={{ base: 'column', lg: 'row' }}>
        <Box
          flex="1"
          minW={0}
          minH={{ base: '60vh', lg: 0 }}
          bg="bg.canvas"
          outline={arrastando && total > 0 ? '2px dashed' : undefined}
          outlineColor="cirqueira.brand.500"
          outlineOffset="-6px"
        >
          {conteudoPrincipal}
        </Box>

        {total > 0 && (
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
            overflowY="auto"
          >
            <Box p={4}>
              {fotosAlvo.length > 0 && (
                <BotaoMelhorar fotos={fotosAlvo} onAplicar={lote.aplicarPorFoto} />
              )}
              <PainelAjustesImagem
                ajustes={ajustesReferencia}
                fonteMiniatura={fonteMiniatura}
                modoTela={false}
                coresRecentes={coresRecentes}
                onPrevisualizar={previsualizar}
                onAplicar={aplicar}
                onRestaurar={restaurar}
                onComparar={setComparando}
                aviso={
                  <HStack
                    gap={2}
                    p={2.5}
                    borderRadius="lg"
                    bg="cirqueira.brand.500/8"
                    borderWidth="1px"
                    borderColor="cirqueira.brand.500/25"
                    alignItems="flex-start"
                  >
                    <Box color="cirqueira.brand.400" pt={0.5}>
                      {focada || focado ? <Target size={14} /> : <MousePointerClick size={14} />}
                    </Box>
                    <Text fontSize="11px" color="fg.muted" lineHeight="1.45">
                      Os ajustes valem para{' '}
                      <Text as="strong" color="fg">
                        {rotuloAlvo}
                      </Text>
                      , fotos e vídeos.
                      {!focada && !focado && ' Clique numa mídia para ajustar só ela.'}
                    </Text>
                  </HStack>
                }
              />
            </Box>
          </Flex>
        )}
      </Flex>

      <ModalDataHorarioFila
        aberto={modalDatasAberto}
        itens={itensDatas}
        onFechar={() => setModalDatasAberto(false)}
        onAplicar={aplicarDatas}
      />

      <ModalExportarMidias
        aberto={modalExportarAberto}
        totalFotos={fotos.filter((foto) => foto.situacao === 'pronta').length}
        totalVideos={videos.filter((video) => video.situacao === 'pronto').length}
        selecionadasFotos={fotosSelecionadas.filter((foto) => foto.situacao === 'pronta').length}
        selecionadosVideos={
          videosSelecionados.filter((video) => video.situacao === 'pronto').length
        }
        midiaEmFoco={
          focada?.situacao === 'pronta'
            ? { tipo: 'imagem', nome: focada.nome }
            : focado?.situacao === 'pronto'
              ? { tipo: 'video', nome: focado.nome }
              : null
        }
        categorias={categorias}
        progressoFotos={expFotos.progresso}
        progressoVideos={expVideos.progresso}
        onFechar={fecharExportacao}
        onExportar={exportar}
        onCancelar={cancelarExportacao}
      />
    </Flex>
  )
})

export default EditorMidiasView
