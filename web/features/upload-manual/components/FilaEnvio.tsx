import { addToast } from '@/shared/components/ui/toaster'
import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  NativeSelect,
  Progress,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  CalendarClock,
  CheckSquare,
  CloudUpload,
  FileImage,
  FileVideo,
  FolderPlus,
  PauseCircle,
  RotateCcw,
  Square,
  Trash2,
  X,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { estaConcluido, podeEnviar } from '../hooks/useUploadManual'
import type { ArquivoFilaUpload, FiltroTipoFila, ItemUploadEstado, ResumoEnvioFila } from '../types'
import { formatarDuracao, formatarTamanhoBytes } from '../utils/arquivosUpload'
import { ItemFilaEnvio } from './ItemFilaEnvio'
import type { ItemDuplicadoConfirmacao } from './ModalConfirmarSincronizacaoDuplicado'
import { ModalDataHorarioFila } from './ModalDataHorarioFila'

const ITENS_POR_PAGINA = 60

type FiltroSituacao = 'todas' | 'aguardando' | 'andamento' | 'concluidos' | 'erros'

const SITUACOES: Record<FiltroSituacao, { rotulo: string; estados: ItemUploadEstado[] | null }> = {
  todas: { rotulo: 'Todas', estados: null },
  aguardando: { rotulo: 'Na fila', estados: ['pendente', 'cancelado'] },
  andamento: { rotulo: 'Enviando', estados: ['enviando', 'processando'] },
  concluidos: { rotulo: 'Enviados', estados: ['sucesso', 'duplicado'] },
  erros: { rotulo: 'Com erro', estados: ['erro'] },
}

type OrdemFila = 'entrada' | 'data' | 'dataDesc' | 'nome' | 'tamanho'

const COMPARADORES: Record<
  Exclude<OrdemFila, 'entrada'>,
  (a: ArquivoFilaUpload, b: ArquivoFilaUpload) => number
> = {
  data: (a, b) => a.dataCaptura.localeCompare(b.dataCaptura),
  dataDesc: (a, b) => b.dataCaptura.localeCompare(a.dataCaptura),
  nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }),
  tamanho: (a, b) => b.tamanhoBytes - a.tamanhoBytes,
}

export interface FilaEnvioProps {
  fila: ArquivoFilaUpload[]
  resumo: ResumoEnvioFila
  estaProcessando: boolean
  categorias: Array<{ uuid: string; nome: string }>
  podeCategorizar?: boolean
  onEnviarTodos: () => void
  onEnviarItens: (ids: string[]) => void
  onParar: () => void
  onAplicarCategoria: (ids: string[] | null, categoriaId: string | null) => void
  onAtualizarCategoriaItem: (id: string, categoriaId: string | null) => void
  onRemoverArquivos: (ids: string[]) => void
  onLimparConcluidos: () => void
  onReenviarItem: (id: string) => void
  onCancelarItem: (id: string) => void
  onDefinirDatas: (datas: Record<string, string>) => void
  onAbrirConfirmacaoDuplicado?: (confirmacao: ItemDuplicadoConfirmacao) => void
}

export const FilaEnvio = memo(function FilaEnvio({
  fila,
  resumo,
  estaProcessando,
  categorias,
  podeCategorizar = true,
  onEnviarTodos,
  onEnviarItens,
  onParar,
  onAplicarCategoria,
  onAtualizarCategoriaItem,
  onRemoverArquivos,
  onLimparConcluidos,
  onReenviarItem,
  onCancelarItem,
  onDefinirDatas,
  onAbrirConfirmacaoDuplicado,
}: FilaEnvioProps) {
  const [ordem, setOrdem] = useState<OrdemFila>('entrada')
  const [modalDataAberto, setModalDataAberto] = useState(false)
  const [ultimoClicado, setUltimoClicado] = useState<string | null>(null)
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipoFila>('todos')
  const [filtroSituacao, setFiltroSituacao] = useState<FiltroSituacao>('todas')
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [categoriaLote, setCategoriaLote] = useState('')
  const [limite, setLimite] = useState(ITENS_POR_PAGINA)

  const contagem = useMemo(() => {
    const fotos = fila.filter((f) => f.tipo === 'foto').length
    return {
      fotos,
      videos: fila.length - fotos,
      paraEnviar: fila.filter(podeEnviar).length,
      erros: fila.filter((f) => f.status === 'erro').length,
      concluidos: fila.filter(estaConcluido).length,
      semCategoria: fila.filter((f) => podeEnviar(f) && !f.categoriaId).length,
    }
  }, [fila])

  const visiveis = useMemo(() => {
    const estados = SITUACOES[filtroSituacao].estados
    const filtrados = fila.filter(
      (f) =>
        (filtroTipo === 'todos' || f.tipo === filtroTipo) &&
        (estados === null || estados.includes(f.status))
    )
    return ordem === 'entrada' ? filtrados : [...filtrados].sort(COMPARADORES[ordem])
  }, [fila, filtroTipo, filtroSituacao, ordem])

  const idsSelecionados = useMemo(
    () => fila.filter((f) => selecionados.has(f.id)).map((f) => f.id),
    [fila, selecionados]
  )
  const alvoAcao = idsSelecionados.length > 0 ? idsSelecionados : visiveis.map((f) => f.id)
  const descricaoAlvo =
    idsSelecionados.length > 0
      ? `${idsSelecionados.length} selecionado(s)`
      : `${visiveis.length} ${filtroTipo === 'video' ? 'vídeo(s)' : filtroTipo === 'foto' ? 'foto(s)' : 'arquivo(s)'} visível(is)`
  const todosVisiveisSelecionados =
    visiveis.length > 0 && visiveis.every((f) => selecionados.has(f.id))

  const alternarSelecao = (id: string, comShift = false) => {
    const indiceAtual = visiveis.findIndex((f) => f.id === id)
    const indiceAnterior = ultimoClicado ? visiveis.findIndex((f) => f.id === ultimoClicado) : -1
    setUltimoClicado(id)
    if (comShift && indiceAnterior >= 0 && indiceAtual >= 0) {
      const [de, ate] = [
        Math.min(indiceAnterior, indiceAtual),
        Math.max(indiceAnterior, indiceAtual),
      ]
      setSelecionados((anterior) => {
        const novo = new Set(anterior)
        for (const item of visiveis.slice(de, ate + 1)) novo.add(item.id)
        return novo
      })
      return
    }
    setSelecionados((anterior) => {
      const novo = new Set(anterior)
      if (novo.has(id)) {
        novo.delete(id)
        return novo
      }
      novo.add(id)
      return novo
    })
  }

  const selecionarPorTipo = (tipo: FiltroTipoFila) => {
    setSelecionados(
      new Set(fila.filter((f) => tipo === 'todos' || f.tipo === tipo).map((f) => f.id))
    )
  }

  const alternarVisiveis = () => {
    setSelecionados(todosVisiveisSelecionados ? new Set() : new Set(visiveis.map((f) => f.id)))
  }

  const aplicarCategoriaNoAlvo = (categoriaId: string | null) => {
    onAplicarCategoria(alvoAcao, categoriaId)
    setSelecionados(new Set())
  }

  const percentualTotal =
    resumo.bytesTotais > 0 ? Math.floor((resumo.bytesEnviados * 100) / resumo.bytesTotais) : 0
  const paraEnviarNoAlvo = fila.filter((f) => alvoAcao.includes(f.id) && podeEnviar(f)).length
  const itensParaData = useMemo(
    () =>
      visiveis
        .filter((f) => alvoAcao.includes(f.id) && podeEnviar(f))
        .map((f) => ({
          id: f.id,
          nome: f.nome,
          dataCaptura: f.dataCaptura,
          miniaturaUrl: f.tipoMime.startsWith('image/') ? f.previewUrl : null,
          videoUrl: f.tipoMime.startsWith('video/') ? f.previewUrl : null,
          ehVideo: f.tipoMime.startsWith('video/'),
        })),
    [visiveis, alvoAcao]
  )

  return (
    <VStack w="full" gap={3} align="stretch">
      <Box bg="bg.panel" p={3.5} borderRadius="8px" borderWidth="1px" borderColor="border.subtle">
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          gap={3}
          align={{ base: 'stretch', md: 'center' }}
        >
          <VStack align="stretch" gap={1.5} flex={1} minW={0}>
            <HStack gap={2} flexWrap="wrap">
              <Text fontWeight="bold" fontSize="sm">
                Fila de envio
              </Text>
              <Badge colorPalette="brand" size="sm">
                {fila.length} arquivo(s) · {formatarTamanhoBytes(resumo.bytesTotais)}
              </Badge>
              {podeCategorizar && contagem.semCategoria > 0 && (
                <Badge colorPalette="amber" variant="subtle" size="sm">
                  {contagem.semCategoria} sem categoria
                </Badge>
              )}
              {contagem.erros > 0 && (
                <Badge colorPalette="red" variant="subtle" size="sm">
                  {contagem.erros} com erro
                </Badge>
              )}
            </HStack>
            {(estaProcessando || resumo.bytesEnviados > 0) && (
              <VStack align="stretch" gap={1}>
                <Progress.Root value={percentualTotal} size="sm" colorPalette="brand">
                  <Progress.Track bg="bg.muted" borderRadius="full">
                    <Progress.Range borderRadius="full" />
                  </Progress.Track>
                </Progress.Root>
                <HStack gap={2} fontSize="11px" color="fg.subtle" flexWrap="wrap">
                  <Text as="span">
                    {formatarTamanhoBytes(resumo.bytesEnviados)} de{' '}
                    {formatarTamanhoBytes(resumo.bytesTotais)} ({percentualTotal}%)
                  </Text>
                  {estaProcessando && resumo.velocidadeBps > 0 && (
                    <>
                      <Text as="span">•</Text>
                      <Text as="span">{formatarTamanhoBytes(resumo.velocidadeBps)}/s</Text>
                      <Text as="span">•</Text>
                      <Text as="span">
                        faltam ~{formatarDuracao(resumo.segundosRestantes ?? 0)}
                      </Text>
                    </>
                  )}
                </HStack>
              </VStack>
            )}
          </VStack>

          <HStack gap={2} flexWrap="wrap" justify="flex-end">
            {contagem.concluidos > 0 && (
              <Button size="xs" variant="ghost" onClick={onLimparConcluidos} borderRadius="full">
                <Trash2 size={13} />
                Limpar enviados
              </Button>
            )}
            {contagem.erros > 0 && !estaProcessando && (
              <Button
                size="sm"
                colorPalette="red"
                variant="subtle"
                borderRadius="full"
                onClick={() =>
                  onEnviarItens(fila.filter((f) => f.status === 'erro').map((f) => f.id))
                }
              >
                <RotateCcw size={13} />
                Tentar falhas de novo ({contagem.erros})
              </Button>
            )}
            {estaProcessando ? (
              <Button
                size="sm"
                colorPalette="red"
                variant="outline"
                borderRadius="full"
                onClick={onParar}
              >
                <PauseCircle size={14} />
                Parar envio
              </Button>
            ) : (
              <Button
                size="sm"
                colorPalette="brand"
                borderRadius="full"
                fontWeight="bold"
                disabled={contagem.paraEnviar === 0}
                onClick={onEnviarTodos}
              >
                <CloudUpload size={14} />
                Enviar todos ({contagem.paraEnviar})
              </Button>
            )}
          </HStack>
        </Flex>
      </Box>

      <Box
        bg="cirqueira.brand.500/8"
        p={3}
        borderRadius="8px"
        borderWidth="1px"
        borderColor="cirqueira.brand.500/20"
      >
        <VStack align="stretch" gap={2.5}>
          <Flex gap={2} flexWrap="wrap" justify="space-between" align="center">
            <HStack gap={1} bg="bg.muted" p={1} borderRadius="8px">
              {(
                [
                  ['todos', `Todos (${fila.length})`],
                  ['foto', `Fotos (${contagem.fotos})`],
                  ['video', `Vídeos (${contagem.videos})`],
                ] as const
              ).map(([valor, rotulo]) => (
                <Button
                  key={valor}
                  size="xs"
                  variant={filtroTipo === valor ? 'solid' : 'ghost'}
                  colorPalette={filtroTipo === valor ? 'brand' : undefined}
                  borderRadius="full"
                  onClick={() => {
                    setFiltroTipo(valor)
                    setLimite(ITENS_POR_PAGINA)
                  }}
                >
                  {valor === 'foto' && <FileImage size={12} />}
                  {valor === 'video' && <FileVideo size={12} />}
                  {rotulo}
                </Button>
              ))}
            </HStack>

            <NativeSelect.Root size="xs" w="40">
              <NativeSelect.Field
                value={filtroSituacao}
                onChange={(e) => {
                  setFiltroSituacao(e.target.value as FiltroSituacao)
                  setLimite(ITENS_POR_PAGINA)
                }}
                bg="bg.panel"
                borderRadius="8px"
                fontSize="11px"
                h={7}
              >
                {(Object.keys(SITUACOES) as FiltroSituacao[]).map((chave) => (
                  <option key={chave} value={chave}>
                    {SITUACOES[chave].rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Flex>

          <HStack gap={1.5} flexWrap="wrap">
            <Button size="xs" variant="ghost" borderRadius="full" onClick={alternarVisiveis}>
              {todosVisiveisSelecionados ? <CheckSquare size={13} /> : <Square size={13} />}
              {todosVisiveisSelecionados ? 'Desmarcar visíveis' : 'Selecionar visíveis'}
            </Button>
            <Button
              size="xs"
              variant="ghost"
              borderRadius="full"
              onClick={() => selecionarPorTipo('foto')}
              disabled={contagem.fotos === 0}
            >
              <FileImage size={12} />
              Só as fotos
            </Button>
            <Button
              size="xs"
              variant="ghost"
              borderRadius="full"
              onClick={() => selecionarPorTipo('video')}
              disabled={contagem.videos === 0}
            >
              <FileVideo size={12} />
              Só os vídeos
            </Button>
            {idsSelecionados.length > 0 && (
              <Button
                size="xs"
                variant="ghost"
                borderRadius="full"
                onClick={() => setSelecionados(new Set())}
              >
                <X size={12} />
                Limpar seleção ({idsSelecionados.length})
              </Button>
            )}
          </HStack>

          <Flex gap={2} flexWrap="wrap" align="center">
            {podeCategorizar && (
              <>
                <HStack gap={1.5} fontSize="xs" fontWeight="bold" color="cirqueira.brand.400">
                  <FolderPlus size={14} />
                  <Text as="span">Para {descricaoAlvo}:</Text>
                </HStack>
                <NativeSelect.Root size="xs" w="44">
                  <NativeSelect.Field
                    value={categoriaLote}
                    onChange={(e) => setCategoriaLote(e.target.value)}
                    bg="bg.panel"
                    borderRadius="8px"
                    fontSize="11px"
                    h={7}
                  >
                    <option value="">Escolher categoria...</option>
                    <option value="__nenhuma">Sem categoria</option>
                    {categorias.map((cat) => (
                      <option key={cat.uuid} value={cat.uuid}>
                        {cat.nome}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button
                  size="xs"
                  colorPalette="brand"
                  borderRadius="full"
                  h={7}
                  disabled={!categoriaLote || alvoAcao.length === 0}
                  onClick={() => {
                    aplicarCategoriaNoAlvo(categoriaLote === '__nenhuma' ? null : categoriaLote)
                    setCategoriaLote('')
                  }}
                >
                  Aplicar categoria
                </Button>
              </>
            )}
            <Button
              size="xs"
              variant="subtle"
              borderRadius="full"
              h={7}
              disabled={itensParaData.length === 0}
              onClick={() => setModalDataAberto(true)}
              title="Mesma data, distribuir horários ou adiantar/atrasar"
            >
              <CalendarClock size={12} />
              Data e horário
            </Button>
            <NativeSelect.Root size="xs" w="36">
              <NativeSelect.Field
                value={ordem}
                onChange={(e) => setOrdem(e.target.value as OrdemFila)}
                bg="bg.panel"
                borderRadius="8px"
                fontSize="11px"
                h={7}
                aria-label="Ordenar a fila"
              >
                <option value="entrada">Ordem de entrada</option>
                <option value="data">Data (mais antiga)</option>
                <option value="dataDesc">Data (mais nova)</option>
                <option value="nome">Nome</option>
                <option value="tamanho">Maiores primeiro</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
            {!estaProcessando &&
              paraEnviarNoAlvo > 0 &&
              (idsSelecionados.length > 0 || filtroTipo !== 'todos') && (
                <Button
                  size="xs"
                  variant="subtle"
                  colorPalette="brand"
                  borderRadius="full"
                  h={7}
                  onClick={() => onEnviarItens(alvoAcao)}
                >
                  <CloudUpload size={12} />
                  Enviar só esses ({paraEnviarNoAlvo})
                </Button>
              )}
            {idsSelecionados.length > 0 && (
              <Button
                size="xs"
                variant="ghost"
                colorPalette="red"
                borderRadius="full"
                h={7}
                onClick={() => {
                  onRemoverArquivos(idsSelecionados)
                  setSelecionados(new Set())
                }}
              >
                <Trash2 size={12} />
                Tirar da fila
              </Button>
            )}
          </Flex>

          {podeCategorizar && categorias.length > 0 && (
            <HStack gap={1.5} flexWrap="wrap">
              <Text as="span" fontSize="11px" color="fg.subtle">
                Atalho:
              </Text>
              {categorias.map((cat) => (
                <Button
                  key={cat.uuid}
                  size="xs"
                  variant="subtle"
                  colorPalette="brand"
                  borderRadius="full"
                  h={6}
                  fontSize="11px"
                  disabled={alvoAcao.length === 0}
                  onClick={() => aplicarCategoriaNoAlvo(cat.uuid)}
                >
                  {cat.nome}
                </Button>
              ))}
            </HStack>
          )}
        </VStack>
      </Box>

      {visiveis.length === 0 ? (
        <Text fontSize="xs" color="fg.subtle" textAlign="center" py={6}>
          Nenhum arquivo da fila com esses filtros.
        </Text>
      ) : (
        <VStack align="stretch" gap={2}>
          {visiveis.slice(0, limite).map((item) => (
            <ItemFilaEnvio
              key={item.id}
              item={item}
              selecionado={selecionados.has(item.id)}
              categorias={categorias}
              podeCategorizar={podeCategorizar}
              onAlternarSelecao={alternarSelecao}
              onMudarCategoria={onAtualizarCategoriaItem}
              onMudarData={(id, data) => onDefinirDatas({ [id]: data })}
              onReenviar={onReenviarItem}
              onCancelar={onCancelarItem}
              onRemover={(id) => onRemoverArquivos([id])}
              onAbrirConfirmacaoDuplicado={onAbrirConfirmacaoDuplicado}
            />
          ))}
          {visiveis.length > limite && (
            <Button
              size="sm"
              variant="outline"
              borderRadius="full"
              alignSelf="center"
              onClick={() => setLimite((l) => l + ITENS_POR_PAGINA)}
            >
              Mostrar mais ({visiveis.length - limite} restantes)
            </Button>
          )}
        </VStack>
      )}

      <ModalDataHorarioFila
        aberto={modalDataAberto}
        itens={itensParaData}
        onFechar={() => setModalDataAberto(false)}
        onAplicar={(datas) => {
          onDefinirDatas(datas)
          addToast({
            title: `Data ajustada em ${Object.keys(datas).length} arquivo(s)`,
            type: 'success',
          })
        }}
      />
    </VStack>
  )
})
