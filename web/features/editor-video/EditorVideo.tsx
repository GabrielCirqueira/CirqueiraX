import { useCategorias } from '@/features/downloads-video/hooks/useDownloadsVideo'
import { useSEO } from '@/shared/hooks'
import { Box, Flex } from '@chakra-ui/react'
import { type ChangeEvent, type KeyboardEvent, memo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CabecalhoEditorVideo } from './components/CabecalhoEditorVideo'
import { ModalEscolherMidiaVideo } from './components/ModalEscolherMidiaVideo'
import { ModalExportarVideo } from './components/ModalExportarVideo'
import { PainelAjustesVideo } from './components/PainelAjustesVideo'
import { PlayerPreviewVideo } from './components/PlayerPreviewVideo'
import { TimelineCortesVideo } from './components/TimelineCortesVideo'
import { ZonaAbrirVideo } from './components/ZonaAbrirVideo'
import { useMidiaInicialEditorVideo } from './hooks/useBibliotecaVideosEditor'
import { useEditorVideo } from './hooks/useEditorVideo'

const PARAMETRO_MIDIA = 'midia'
const ALTURA_CABECALHO_APP = '56px'
const TIPOS_VIDEO_ACEITOS =
  'video/mp4,video/quicktime,video/webm,video/x-matroska,video/x-msvideo,video/3gpp,.mp4,.mov,.webm,.mkv,.avi,.3gp,.m4v'

export function Component() {
  return <EditorVideoView />
}

const EditorVideoView = memo(function EditorVideoView() {
  useSEO({
    title: 'Editor de Vídeo',
    description:
      'Envie vídeos grandes, corte ou picote trechos, ajuste brilho, contraste e saturação, escolha o horário e envie ao Google Fotos.',
    keywords: 'editor de video, cortar video, filtros de video, google fotos, cirqueirax',
  })

  const [parametros, setParametros] = useSearchParams()
  const midiaUuidParam = parametros.get(PARAMETRO_MIDIA)
  const consultaMidiaInicial = useMidiaInicialEditorVideo(midiaUuidParam)
  const { data: categorias = [] } = useCategorias()
  const editor = useEditorVideo()

  const [modalBibliotecaAberto, setModalBibliotecaAberto] = useState(false)
  const [modalExportarAberto, setModalExportarAberto] = useState(false)
  const [ultimaMidiaInicialUuid, setUltimaMidiaInicialUuid] = useState<string | null>(null)
  const seletorArquivoRef = useRef<HTMLInputElement | null>(null)

  if (
    midiaUuidParam &&
    consultaMidiaInicial.data &&
    ultimaMidiaInicialUuid !== consultaMidiaInicial.data.uuid
  ) {
    setUltimaMidiaInicialUuid(consultaMidiaInicial.data.uuid)
    void editor.abrirMidiaExistente(consultaMidiaInicial.data)
  }

  function abrirSeletorArquivo() {
    seletorArquivoRef.current?.click()
  }

  function aoSelecionarArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    if (midiaUuidParam) setParametros({}, { replace: true })
    editor.abrirArquivoLocal(arquivo)
  }

  function aoSoltarArquivo(arquivo: File) {
    if (midiaUuidParam) setParametros({}, { replace: true })
    editor.abrirArquivoLocal(arquivo)
  }

  function aoTrocarVideo() {
    if (midiaUuidParam) setParametros({}, { replace: true })
    setUltimaMidiaInicialUuid(null)
    editor.trocarVideo()
  }

  function aoPressionarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (!editor.origem || modalExportarAberto || modalBibliotecaAberto) return
    const alvo = evento.target as HTMLElement | null
    if (
      alvo &&
      (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)
    ) {
      return
    }

    if (evento.code === 'Space') {
      evento.preventDefault()
      editor.alternarReproducao()
      return
    }
    if (evento.key === 'ArrowLeft') {
      evento.preventDefault()
      editor.pularSegundos(evento.shiftKey ? -1 : -5)
      return
    }
    if (evento.key === 'ArrowRight') {
      evento.preventDefault()
      editor.pularSegundos(evento.shiftKey ? 1 : 5)
      return
    }
    if (evento.key === 's' || evento.key === 'S') {
      evento.preventDefault()
      editor.dividirNoCursor()
      return
    }
    if (evento.key === 'i' || evento.key === 'I') {
      evento.preventDefault()
      editor.marcarInicioNoCursor()
      return
    }
    if (evento.key === 'o' || evento.key === 'O') {
      evento.preventDefault()
      editor.marcarFimNoCursor()
    }
  }

  return (
    <Flex
      direction="column"
      w="full"
      h={{ base: 'auto', lg: `calc(100dvh - ${ALTURA_CABECALHO_APP})` }}
      minH={`calc(100dvh - ${ALTURA_CABECALHO_APP})`}
      bg="bg.canvas"
      overflow={{ base: 'visible', lg: 'hidden' }}
      tabIndex={0}
      outline="none"
      onKeyDown={aoPressionarTecla}
    >
      <input
        ref={seletorArquivoRef}
        type="file"
        accept={TIPOS_VIDEO_ACEITOS}
        hidden
        onChange={aoSelecionarArquivo}
      />

      {!editor.origem ? (
        <ZonaAbrirVideo
          carregandoMidia={editor.carregandoMidia || consultaMidiaInicial.isLoading}
          onEscolherArquivo={abrirSeletorArquivo}
          onSoltarArquivo={aoSoltarArquivo}
          onAbrirBiblioteca={() => setModalBibliotecaAberto(true)}
        />
      ) : (
        <>
          <CabecalhoEditorVideo
            origem={editor.origem}
            duracaoOriginal={editor.duracaoSegundos}
            duracaoFinal={editor.duracaoFinalSegundos}
            dimensoes={editor.dimensoes}
            quantidadeTrechos={editor.trechos.length}
            upload={editor.upload}
            sessaoAtiva={editor.sessaoAtiva}
            comparandoOriginal={editor.comparandoOriginal}
            onAlternarComparacao={editor.setComparandoOriginal}
            onTrocarVideo={aoTrocarVideo}
            onAbrirBiblioteca={() => setModalBibliotecaAberto(true)}
            onRetentarUpload={editor.retentarUpload}
            onAbrirExportar={() => setModalExportarAberto(true)}
          />

          <Flex
            flex={1}
            minH={0}
            direction={{ base: 'column', lg: 'row' }}
            overflow={{ base: 'visible', lg: 'hidden' }}
          >
            <Flex direction="column" flex={1} minW={0} minH={{ base: '420px', lg: 0 }}>
              <PlayerPreviewVideo
                videoRef={editor.videoRef}
                urlPreview={editor.origem.urlPreview}
                ajustes={editor.ajustes}
                comparandoOriginal={editor.comparandoOriginal}
                tempoAtual={editor.tempoAtual}
                duracaoSegundos={editor.duracaoSegundos}
                reproduzindo={editor.reproduzindo}
                pularCortes={editor.pularCortes}
                onLoadedMetadata={editor.aoCarregarMetadataVideo}
                onTimeUpdate={editor.aoAtualizarTempoVideo}
                onPlayChange={editor.setReproduzindo}
                onAlternarPlay={editor.alternarReproducao}
                onPularSegundos={editor.pularSegundos}
                onAlternarMudo={() => editor.atualizarAjuste('mudo', !editor.ajustes.mudo)}
                onAlterarVelocidade={editor.alterarVelocidade}
                onAlterarPularCortes={editor.setPularCortes}
                onMarcarInicio={editor.marcarInicioNoCursor}
                onDividirNoCursor={editor.dividirNoCursor}
                onMarcarFim={editor.marcarFimNoCursor}
              />

              <Box flexShrink={0}>
                <TimelineCortesVideo
                  duracaoSegundos={editor.duracaoSegundos}
                  tempoAtual={editor.tempoAtual}
                  trechos={editor.trechos}
                  trechoSelecionadoId={editor.trechoSelecionadoId}
                  modo={editor.modo}
                  onSelecionarTrecho={editor.setTrechoSelecionadoId}
                  onIrParaTempo={editor.irParaTempo}
                  onAlterarLimite={editor.alterarLimiteTrecho}
                  onDividirNoCursor={editor.dividirNoCursor}
                  onAdicionarTrecho={editor.adicionarTrecho}
                  onRemoverTrecho={editor.removerTrecho}
                  onRestaurarTrechos={editor.restaurarTrechos}
                />
              </Box>
            </Flex>

            <PainelAjustesVideo
              ajustes={editor.ajustes}
              modo={editor.modo}
              trechos={editor.trechos}
              trechoSelecionadoId={editor.trechoSelecionadoId}
              duracaoSegundos={editor.duracaoSegundos}
              onAtualizarAjuste={editor.atualizarAjuste}
              onAplicarPreset={editor.aplicarPresetCor}
              onGirar90={editor.girarVideo90}
              onRestaurarAjustes={editor.restaurarAjustes}
              onAlterarModo={editor.setModo}
              onSelecionarTrecho={editor.setTrechoSelecionadoId}
              onReproduzirTrecho={editor.reproduzirTrecho}
              onAlterarLimiteTrecho={editor.alterarLimiteTrecho}
              onAtualizarDadosTrecho={editor.atualizarDadosTrecho}
              onAdicionarTrecho={editor.adicionarTrecho}
              onDuplicarTrecho={editor.duplicarTrecho}
              onRemoverTrecho={editor.removerTrecho}
            />
          </Flex>

          <ModalExportarVideo
            aberto={modalExportarAberto}
            origem={editor.origem}
            modo={editor.modo}
            quantidadeTrechos={editor.trechos.length}
            duracaoFinalSegundos={editor.duracaoFinalSegundos}
            categorias={categorias}
            upload={editor.upload}
            sessaoAtiva={editor.sessaoAtiva}
            enviandoExportacao={editor.enviandoExportacao}
            onFechar={() => setModalExportarAberto(false)}
            onExportar={editor.exportarVideo}
          />
        </>
      )}

      <ModalEscolherMidiaVideo
        aberto={modalBibliotecaAberto}
        onFechar={() => setModalBibliotecaAberto(false)}
        onSelecionar={(midia) => {
          setUltimaMidiaInicialUuid(midia.uuid)
          void editor.abrirMidiaExistente(midia)
        }}
      />
    </Flex>
  )
})

export default EditorVideoView
