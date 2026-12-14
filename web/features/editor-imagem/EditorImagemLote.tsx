import { useCategorias } from '@/features/downloads-video/hooks/useDownloadsVideo'
import { ModalDataHorarioFila } from '@/features/upload-manual/components/ModalDataHorarioFila'
import { lerArquivosDoDrop } from '@/features/upload-manual/utils/arquivosUpload'
import { addToast } from '@/shared/components/ui/toaster'
import { useMountEffect, useSEO, useUpdateEffect } from '@/shared/hooks'
import { Box, Flex, HStack, Text } from '@chakra-ui/react'
import { MousePointerClick, Target } from 'lucide-react'
import { type ChangeEvent, type DragEvent, memo, useRef, useState } from 'react'
import { PainelAjustesImagem } from './components/PainelAjustesImagem'
import { AreaSoltarFotosLote } from './components/lote/AreaSoltarFotosLote'
import { BotaoMelhorar } from './components/lote/BotaoMelhorar'
import { CabecalhoLote } from './components/lote/CabecalhoLote'
import { GradeFotosLote } from './components/lote/GradeFotosLote'
import { ModalExportarLote } from './components/lote/ModalExportarLote'
import { VisualizadorFotoLote } from './components/lote/VisualizadorFotoLote'
import { useBitmapDoBlob } from './hooks/useBitmapDoBlob'
import { useCoresRecentes } from './hooks/useCoresRecentes'
import { useExportacaoLote } from './hooks/useExportacaoLote'
import { type ResultadoAdicao, useLoteImagens } from './hooks/useLoteImagens'
import { usePreviaFotoLote } from './hooks/usePreviaFotoLote'
import type { AjustesImagem, FotoLote, ProgressoExportacaoLote } from './types'
import {
  AJUSTES_PADRAO_IMAGEM,
  normalizarAjustesImagem,
  temAjustesAtivos,
} from './utils/ajustesImagem'

const ALTURA_CABECALHO_APP = '56px'
const TIPOS_ACEITOS = 'image/*,.heic,.heif'

interface PedidoExportacao {
  destino: ProgressoExportacaoLote['destino']
  categoriaId: string | null
}

function ehCampoDeTexto(alvo: EventTarget | null): boolean {
  return (
    alvo instanceof HTMLElement &&
    (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))
  )
}

function avisarResultado({ adicionadas, ignorados, excedentes }: ResultadoAdicao) {
  const avisos = [
    ignorados > 0 &&
      `${ignorados} arquivo(s) ficaram de fora (não são fotos ou já estavam no lote)`,
    excedentes > 0 && `${excedentes} passaram do limite do lote`,
  ].filter(Boolean)
  if (adicionadas === 0 && avisos.length === 0) return
  addToast({
    title: adicionadas > 0 ? `${adicionadas} foto(s) adicionadas` : 'Nenhuma foto adicionada',
    description: avisos.length > 0 ? `${avisos.join('. ')}.` : undefined,
    color: adicionadas > 0 ? 'success' : 'warning',
  })
}

function escolherAlvos(
  focada: FotoLote | null,
  selecionadas: FotoLote[],
  todas: FotoLote[]
): FotoLote[] {
  if (focada) return [focada]
  return selecionadas.length > 0 ? selecionadas : todas
}

export function Component() {
  return <EditorImagemLoteView />
}

const EditorImagemLoteView = memo(function EditorImagemLoteView() {
  useSEO({
    title: 'Várias fotos · Editor de Imagem',
    description:
      'Ajuste várias fotos de uma vez, mude datas e exporte em ZIP ou para o Google Fotos.',
  })

  const lote = useLoteImagens()
  const exportacao = useExportacaoLote()
  const { data: categorias = [] } = useCategorias()
  const { coresRecentes } = useCoresRecentes()
  const [arrastando, setArrastando] = useState(false)
  const [comparando, setComparando] = useState(false)
  const [ajustesPrevia, setAjustesPrevia] = useState<AjustesImagem | null>(null)
  const [modalDatasAberto, setModalDatasAberto] = useState(false)
  const [modalExportarAberto, setModalExportarAberto] = useState(false)
  const ultimoPedidoRef = useRef<PedidoExportacao | null>(null)
  const seletorArquivosRef = useRef<HTMLInputElement | null>(null)
  const seletorPastaRef = useRef<HTMLInputElement | null>(null)

  const { fotos, selecionadas, focada } = lote
  const prontas = fotos.filter((foto) => foto.situacao === 'pronta')
  const selecionadasLista = fotos.filter((foto) => selecionadas.has(foto.id))
  const alvos = escolherAlvos(focada, selecionadasLista, fotos)
  const idsAlvo = alvos.map((foto) => foto.id)
  const referencia =
    focada ?? alvos.find((foto) => foto.situacao === 'pronta') ?? prontas[0] ?? null
  const fontePrevia = usePreviaFotoLote(focada)
  const fonteMiniaturaGrade = useBitmapDoBlob(focada ? null : (referencia?.miniaturaBase ?? null))
  const fonteMiniatura = fontePrevia ?? fonteMiniaturaGrade
  const totalComAjustes = fotos.filter((foto) => temAjustesAtivos(foto.ajustes)).length

  let rotuloAlvo = `todas as ${fotos.length} fotos`
  if (focada) rotuloAlvo = 'esta foto'
  if (!focada && selecionadasLista.length > 0) {
    rotuloAlvo = `as ${selecionadasLista.length} selecionadas`
  }

  useUpdateEffect(() => {
    setAjustesPrevia(null)
    setComparando(false)
  }, [focada?.id])

  useUpdateEffect(() => {
    if (fotos.length === 0) return
    const avisarAoSair = (evento: BeforeUnloadEvent) => evento.preventDefault()
    window.addEventListener('beforeunload', avisarAoSair)
    return () => window.removeEventListener('beforeunload', avisarAoSair)
  }, [fotos.length > 0])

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
    if (comando && tecla === 'a' && !focada && fotos.length > 0) {
      evento.preventDefault()
      lote.selecionarTodas()
      return
    }
    if (!focada) return
    if (evento.key === 'ArrowLeft') lote.focarVizinha(-1)
    if (evento.key === 'ArrowRight') lote.focarVizinha(1)
    if (evento.key === 'Escape') lote.setFocadaId(null)
  }

  useMountEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => atalhosRef.current(evento)
    const aoColar = (evento: ClipboardEvent) => {
      if (ehCampoDeTexto(evento.target)) return
      const arquivos = Array.from(evento.clipboardData?.files ?? [])
      if (arquivos.length === 0) return
      evento.preventDefault()
      avisarResultado(lote.adicionarArquivos(arquivos))
    }
    window.addEventListener('keydown', aoTeclar)
    window.addEventListener('paste', aoColar)
    return () => {
      window.removeEventListener('keydown', aoTeclar)
      window.removeEventListener('paste', aoColar)
    }
  })

  function aoEscolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(evento.target.files ?? [])
    evento.target.value = ''
    if (arquivos.length > 0) avisarResultado(lote.adicionarArquivos(arquivos))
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
    avisarResultado(lote.adicionarArquivos(await lerArquivosDoDrop(evento.dataTransfer)))
  }

  function previsualizar(parcial: Partial<AjustesImagem>) {
    if (!focada) return
    setAjustesPrevia(normalizarAjustesImagem({ ...focada.ajustes, ...parcial }))
  }

  function aplicar(parcial: Partial<AjustesImagem>) {
    setAjustesPrevia(null)
    lote.aplicarParcial(idsAlvo, parcial)
  }

  function copiarAjustes(destino: 'todas' | 'selecionadas') {
    if (!focada) return
    const ids =
      destino === 'todas' ? fotos.map((foto) => foto.id) : selecionadasLista.map((foto) => foto.id)
    lote.definirAjustes(ids, focada.ajustes)
    addToast({
      title: `Ajustes copiados para ${ids.length} foto(s)`,
      description: 'Dá para desfazer com Ctrl+Z.',
      color: 'success',
    })
  }

  function limparTudo() {
    if (
      !window.confirm(`Tirar as ${fotos.length} fotos do lote? Os ajustes delas serão perdidos.`)
    ) {
      return
    }
    lote.limparTudo()
  }

  function exportar(
    destino: ProgressoExportacaoLote['destino'],
    abrangencia: 'todas' | 'selecionadas',
    categoriaId: string | null
  ) {
    const escolhidas = (abrangencia === 'selecionadas' ? selecionadasLista : fotos).filter(
      (foto) => foto.situacao === 'pronta'
    )
    ultimoPedidoRef.current = { destino, categoriaId }
    executarExportacao(destino, escolhidas, categoriaId)
  }

  function executarExportacao(
    destino: ProgressoExportacaoLote['destino'],
    escolhidas: FotoLote[],
    categoriaId: string | null
  ) {
    if (destino === 'zip') {
      exportacao.exportarZip(escolhidas)
      return
    }
    exportacao.enviarParaCategoria(escolhidas, categoriaId)
  }

  function tentarFalhas() {
    const pedido = ultimoPedidoRef.current
    const progresso = exportacao.progresso
    if (!pedido || !progresso) return
    const idsFalhas = new Set(progresso.falhas.map((falha) => falha.id))
    executarExportacao(
      pedido.destino,
      fotos.filter((foto) => idsFalhas.has(foto.id)),
      pedido.categoriaId
    )
  }

  function fecharExportacao() {
    if (exportacao.emAndamento) return
    exportacao.fechar()
    setModalExportarAberto(false)
  }

  const conteudoPrincipal = (() => {
    if (fotos.length === 0) {
      return (
        <AreaSoltarFotosLote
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
          totalSelecionadas={selecionadasLista.length}
          onVoltar={() => lote.setFocadaId(null)}
          onFocar={lote.setFocadaId}
          onVizinha={lote.focarVizinha}
          onCopiarAjustes={copiarAjustes}
          onDefinirData={(id, data) => lote.definirDatas({ [id]: data })}
          onRestaurarData={(id) => lote.restaurarDatas([id])}
          onLimpar={lote.limparManchas}
          onRestaurarArquivo={lote.restaurarArquivo}
        />
      )
    }
    return (
      <GradeFotosLote
        fotos={fotos}
        selecionadas={selecionadas}
        rotuloAlvo={rotuloAlvo}
        comparando={comparando}
        onAbrir={lote.setFocadaId}
        onAlternarSelecao={lote.alternarSelecao}
        onSelecionarTodas={lote.selecionarTodas}
        onLimparSelecao={lote.limparSelecao}
        onAplicarAjustes={aplicar}
        onEditarDatas={() => setModalDatasAberto(true)}
        onRemoverSelecionadas={() => lote.remover(selecionadasLista.map((foto) => foto.id))}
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

      <CabecalhoLote
        totalFotos={fotos.length}
        totalComAjustes={totalComAjustes}
        podeDesfazer={lote.podeDesfazer}
        podeRefazer={lote.podeRefazer}
        exportando={exportacao.emAndamento}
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
          outline={arrastando && fotos.length > 0 ? '2px dashed' : undefined}
          outlineColor="cirqueira.brand.500"
          outlineOffset="-6px"
        >
          {conteudoPrincipal}
        </Box>

        {fotos.length > 0 && (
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
              <BotaoMelhorar
                fotos={focada ? [focada] : selecionadasLista.length > 0 ? selecionadasLista : fotos}
                onAplicar={lote.aplicarPorFoto}
              />
              <PainelAjustesImagem
                ajustes={referencia?.ajustes ?? AJUSTES_PADRAO_IMAGEM}
                fonteMiniatura={fonteMiniatura}
                modoTela={false}
                coresRecentes={coresRecentes}
                onPrevisualizar={previsualizar}
                onAplicar={aplicar}
                onRestaurar={() => lote.definirAjustes(idsAlvo, AJUSTES_PADRAO_IMAGEM)}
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
                      {focada ? <Target size={14} /> : <MousePointerClick size={14} />}
                    </Box>
                    <Text fontSize="11px" color="fg.muted" lineHeight="1.45">
                      Os ajustes valem para{' '}
                      <Text as="strong" color="fg">
                        {rotuloAlvo}
                      </Text>
                      .{!focada && ' Clique numa foto para ajustar só ela.'}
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
        itens={alvos}
        onFechar={() => setModalDatasAberto(false)}
        onAplicar={(datas) => {
          lote.definirDatas(datas)
          setModalDatasAberto(false)
        }}
      />

      <ModalExportarLote
        aberto={modalExportarAberto}
        totalFotos={prontas.length}
        totalSelecionadas={selecionadasLista.filter((foto) => foto.situacao === 'pronta').length}
        categorias={categorias}
        progresso={exportacao.progresso}
        onFechar={fecharExportacao}
        onExportar={exportar}
        onTentarFalhas={tentarFalhas}
        onCancelar={exportacao.cancelar}
      />
    </Flex>
  )
})

export default EditorImagemLoteView
