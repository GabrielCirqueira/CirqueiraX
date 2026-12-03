import { useCategorias } from '@/features/downloads-video/hooks/useDownloadsVideo'
import { useSEO } from '@/shared/hooks'
import { Box, Flex } from '@chakra-ui/react'
import { type ChangeEvent, type KeyboardEvent, memo, useCallback, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AvisoPreviaCorVideo } from './components/AvisoPreviaCorVideo'
import { BarraFerramentasVideo } from './components/BarraFerramentasVideo'
import { CabecalhoEditorVideo } from './components/CabecalhoEditorVideo'
import { ModalEscolherMidiaVideo } from './components/ModalEscolherMidiaVideo'
import { ModalExportarVideo } from './components/ModalExportarVideo'
import { PainelAjustesVideo } from './components/PainelAjustesVideo'
import { PlayerPreviewVideo } from './components/PlayerPreviewVideo'
import { TimelineCortesVideo } from './components/TimelineCortesVideo'
import { ZonaAbrirVideo } from './components/ZonaAbrirVideo'
import { useMidiaInicialEditorVideo } from './hooks/useBibliotecaVideosEditor'
import { useEditorVideo } from './hooks/useEditorVideo'
import type { AbaFerramentaVideo } from './types'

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
      'Envie vídeos grandes, corte ou picote trechos, ajuste brilho, contraste, saturação e proporção, escolha o horário e envie ao Google Fotos.',
    keywords: 'editor de video, cortar video, filtros de video, google fotos, cirqueirax',
  })

  const [parametros, setParametros] = useSearchParams()
  const midiaUuidParam = parametros.get(PARAMETRO_MIDIA)
  const consultaMidiaInicial = useMidiaInicialEditorVideo(midiaUuidParam)
  const { data: categorias = [] } = useCategorias()
  const editor = useEditorVideo()

  const [abaAtiva, setAbaAtiva] = useState<AbaFerramentaVideo>('cor')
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

  const abrirSeletorArquivo = useCallback(() => {
    seletorArquivoRef.current?.click()
  }, [])

  const abrirBiblioteca = useCallback(() => {
    setModalBibliotecaAberto(true)
  }, [])

  const abrirExportar = useCallback(() => {
    setModalExportarAberto(true)
  }, [])

  const alternarMudo = useCallback(() => {
    editor.atualizarAjuste('mudo', !editor.ajustes.mudo, true)
  }, [editor])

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

  const aoTrocarVideo = useCallback(() => {
    if (midiaUuidParam) setParametros({}, { replace: true })
    setUltimaMidiaInicialUuid(null)
    editor.trocarVideo()
  }, [editor, midiaUuidParam, setParametros])

  function aoPressionarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (!editor.origem || modalExportarAberto || modalBibliotecaAberto) return
    const alvo = evento.target as HTMLElement | null
    if (
      alvo &&
      (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)
    ) {
      return
    }

    const ctrl = evento.ctrlKey || evento.metaKey
    if (ctrl && evento.key.toLowerCase() === 'z') {
      evento.preventDefault()
      if (evento.shiftKey) {
        editor.refazer()
        return
      }
      editor.desfazer()
      return
    }
    if (ctrl && evento.key.toLowerCase() === 'y') {
      evento.preventDefault()
      editor.refazer()
      return
    }
    if (ctrl && evento.key.toLowerCase() === 's') {
      evento.preventDefault()
      setModalExportarAberto(true)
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
    if (evento.key === ',') {
      evento.preventDefault()
      editor.avancarFrame(-1)
      return
    }
    if (evento.key === '.') {
      evento.preventDefault()
      editor.avancarFrame(1)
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
      return
    }
    if (evento.key === 'Delete' || evento.key === 'Backspace') {
      evento.preventDefault()
      editor.removerTrechosSelecionados()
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
          onAbrirBiblioteca={abrirBiblioteca}
          onSelecionarMidiaRecente={(midia) => {
            setUltimaMidiaInicialUuid(midia.uuid)
            void editor.abrirMidiaExistente(midia)
          }}
          onSelecionarProjeto={(projeto) => {
            setUltimaMidiaInicialUuid(null)
            void editor.abrirProjetoExistente(projeto)
          }}
        />
      ) : (
        <>
          <CabecalhoEditorVideo
            origem={editor.origem}
            duracaoOriginal={editor.duracaoSegundos}
            duracaoFinal={editor.duracaoFinalSegundos}
            dimensoes={editor.dimensoes}
            quantidadeTrechos={editor.trechos.length}
            podeDesfazer={editor.podeDesfazer}
            podeRefazer={editor.podeRefazer}
            upload={editor.upload}
            sessaoAtiva={editor.sessaoAtiva}
            projetoAtualUuid={editor.projetoAtualUuid}
            salvandoProjeto={editor.salvandoProjeto}
            comparandoOriginal={editor.comparandoOriginal}
            onDesfazer={editor.desfazer}
            onRefazer={editor.refazer}
            onIniciarPreEnvio={editor.iniciarPreEnvio}
            onSalvarProjeto={() => void editor.salvarProjetoAtual()}
            onCapturarFrame={editor.capturarFrameAtual}
            onAlternarComparacao={editor.setComparandoOriginal}
            onTrocarVideo={aoTrocarVideo}
            onAbrirBiblioteca={abrirBiblioteca}
            onAbrirExportar={abrirExportar}
          />

          <Flex
            flex={1}
            minH={0}
            direction={{ base: 'column', lg: 'row' }}
            overflow={{ base: 'visible', lg: 'hidden' }}
          >
            <BarraFerramentasVideo
              abaAtiva={abaAtiva}
              ajustes={editor.ajustes}
              quantidadeTrechos={editor.trechos.length}
              onSelecionarAba={setAbaAtiva}
            />

            <Flex direction="column" flex={1} minW={0} minH={{ base: '440px', lg: 0 }}>
              <AvisoPreviaCorVideo
                videoHdr={editor.videoHdr}
                previaCor={editor.previaCor}
                arquivoLocal={editor.origem.tipo === 'arquivo'}
                upload={editor.upload}
                onPrepararPrevia={editor.iniciarPreEnvio}
              />
              <PlayerPreviewVideo
                videoRef={editor.videoRef}
                relogio={editor.relogio}
                urlPreview={editor.urlPlayer}
                ajustes={editor.ajustes}
                comparandoOriginal={editor.comparandoOriginal}
                duracaoSegundos={editor.duracaoSegundos}
                reproduzindo={editor.reproduzindo}
                onLoadedMetadata={editor.aoCarregarMetadataVideo}
                onLoadedData={editor.aoCarregarQuadroVideo}
                onPlayChange={editor.aoMudarReproducao}
                onAlternarPlay={editor.alternarReproducao}
                onPularSegundos={editor.pularSegundos}
                onAvancarFrame={editor.avancarFrame}
                onAlternarMudo={alternarMudo}
                onAlterarVelocidade={editor.alterarVelocidade}
                onCapturarFrame={editor.capturarFrameAtual}
                dataCarimboIso={editor.origem.dataSugeridaIso}
              />

              <Box flexShrink={0}>
                <TimelineCortesVideo
                  relogio={editor.relogio}
                  duracaoSegundos={editor.duracaoSegundos}
                  trechos={editor.trechos}
                  trechoSelecionadoId={editor.trechoSelecionadoId}
                  trechosMarcadosIds={editor.trechosMarcadosIds}
                  modo={editor.modo}
                  pularCortes={editor.pularCortes}
                  quadrosFilmstrip={editor.quadrosFilmstrip}
                  onAlterarModo={editor.alterarModo}
                  onAlterarPularCortes={editor.setPularCortes}
                  onSelecionarTrecho={editor.selecionarTrecho}
                  onAlternarMarcacaoTrecho={editor.alternarMarcacaoTrecho}
                  onLimparMarcacoes={editor.limparMarcacoesTrechos}
                  onIrParaTempo={editor.irParaTempo}
                  onIniciarAlteracaoLimite={editor.registrarHistorico}
                  onAlterarLimite={editor.alterarLimiteTrecho}
                  onMarcarInicio={editor.marcarInicioNoCursor}
                  onDividirNoCursor={editor.dividirNoCursor}
                  onMarcarFim={editor.marcarFimNoCursor}
                  onAdicionarTrecho={editor.adicionarTrecho}
                  onRemoverTrecho={editor.removerTrecho}
                  onRemoverSelecionados={editor.removerTrechosSelecionados}
                  onRestaurarTrechos={editor.restaurarTrechos}
                />
              </Box>
            </Flex>

            <PainelAjustesVideo
              abaAtiva={abaAtiva}
              ajustes={editor.ajustes}
              modo={editor.modo}
              trechos={editor.trechos}
              trechoSelecionadoId={editor.trechoSelecionadoId}
              trechosMarcadosIds={editor.trechosMarcadosIds}
              duracaoSegundos={editor.duracaoSegundos}
              quadroReferencia={editor.quadroReferencia}
              onRegistrarHistorico={editor.registrarHistorico}
              onAtualizarAjuste={editor.atualizarAjuste}
              onAplicarPreset={editor.aplicarPresetCor}
              onGirar90={editor.girarVideo90}
              onRestaurarAjustes={editor.restaurarAjustes}
              onSelecionarTrecho={editor.selecionarTrecho}
              onAlternarMarcacaoTrecho={editor.alternarMarcacaoTrecho}
              onReproduzirTrecho={editor.reproduzirTrecho}
              onAlterarLimiteTrecho={editor.alterarLimiteTrecho}
              onAtualizarDadosTrecho={editor.atualizarDadosTrecho}
              onAdicionarTrecho={editor.adicionarTrecho}
              onDividirEmPartes={editor.dividirEmPartes}
              onDuplicarTrecho={editor.duplicarTrecho}
              onMoverTrecho={editor.moverTrecho}
              onRemoverTrecho={editor.removerTrecho}
              onRemoverSelecionados={editor.removerTrechosSelecionados}
            />
          </Flex>

          <ModalExportarVideo
            aberto={modalExportarAberto}
            origem={editor.origem}
            modo={editor.modo}
            ajustes={editor.ajustes}
            preferenciasExportacao={editor.preferenciasExportacao}
            quantidadeTrechos={editor.trechos.length}
            duracaoFinalSegundos={editor.duracaoFinalSegundos}
            categorias={categorias}
            upload={editor.upload}
            sessaoAtiva={editor.sessaoAtiva}
            enviandoExportacao={editor.enviandoExportacao}
            onFechar={() => setModalExportarAberto(false)}
            onCancelarUpload={editor.cancelarUpload}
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
        onSelecionarProjeto={(projeto) => {
          setUltimaMidiaInicialUuid(null)
          void editor.abrirProjetoExistente(projeto)
        }}
      />
    </Flex>
  )
})

export default EditorVideoView
