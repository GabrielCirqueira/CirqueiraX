import { paraDate } from '@/features/upload-manual/utils/dataCaptura'
import { mensagemDoErro } from '@/features/upload-manual/utils/envioEmPartes'
import { useMountEffect } from '@/shared/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { downloadZip, makeZip } from 'client-zip'
import { useRef, useState } from 'react'
import { salvarEdicaoImagem } from '../api'
import type { FotoLote, ProgressoExportacaoLote } from '../types'
import { baixarBlob, gerarArquivoFinal, nomeSaida, nomesUnicos } from '../utils/loteImagens'

const ENVIOS_SIMULTANEOS = 2
const CHAVES_INVALIDADAS = [['prints'], ['central-midias'], ['media-itens']]
const TIPO_ZIP = 'application/zip'

interface JanelaComSalvarArquivo {
  showSaveFilePicker?: (opcoes: {
    suggestedName: string
    types: Array<{ description: string; accept: Record<string, string[]> }>
  }) => Promise<FileSystemFileHandle>
}

class ExportacaoCanceladaError extends Error {}

function nomeZip(): string {
  const agora = new Date()
  const dia = agora.toISOString().slice(0, 10)
  const hora = `${String(agora.getHours()).padStart(2, '0')}${String(agora.getMinutes()).padStart(2, '0')}`
  return `fotos_editadas_${dia}_${hora}.zip`
}

export function useExportacaoLote() {
  const queryClient = useQueryClient()
  const [progresso, setProgresso] = useState<ProgressoExportacaoLote | null>(null)
  const controladorRef = useRef<AbortController | null>(null)

  useMountEffect(() => () => controladorRef.current?.abort())

  function iniciar(destino: ProgressoExportacaoLote['destino'], total: number): AbortSignal {
    controladorRef.current?.abort()
    const controlador = new AbortController()
    controladorRef.current = controlador
    setProgresso({
      destino,
      total,
      concluidas: 0,
      falhas: [],
      atualNome: null,
      finalizada: false,
      cancelada: false,
    })
    return controlador.signal
  }

  function registrarAtual(nome: string) {
    setProgresso((atual) => (atual ? { ...atual, atualNome: nome } : atual))
  }

  function registrarSucesso() {
    setProgresso((atual) => (atual ? { ...atual, concluidas: atual.concluidas + 1 } : atual))
  }

  function registrarFalha(foto: FotoLote, erro: unknown) {
    setProgresso((atual) =>
      atual
        ? {
            ...atual,
            falhas: [...atual.falhas, { id: foto.id, nome: foto.nome, erro: mensagemDoErro(erro) }],
          }
        : atual
    )
  }

  function finalizar(cancelada: boolean) {
    setProgresso((atual) =>
      atual ? { ...atual, finalizada: true, cancelada, atualNome: null } : atual
    )
  }

  async function exportarZip(fotos: FotoLote[]) {
    const salvar = (window as unknown as JanelaComSalvarArquivo).showSaveFilePicker
    const nome = nomeZip()
    let destino: FileSystemWritableFileStream | null = null
    if (salvar) {
      try {
        const arquivo = await salvar({
          suggestedName: nome,
          types: [{ description: 'Arquivo ZIP', accept: { [TIPO_ZIP]: ['.zip'] } }],
        })
        destino = await arquivo.createWritable()
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'AbortError') return
        destino = null
      }
    }

    const signal = iniciar('zip', fotos.length)
    const nomes = nomesUnicos(fotos.map(nomeSaida))

    async function* entradas() {
      for (const [indice, foto] of fotos.entries()) {
        if (signal.aborted) throw new ExportacaoCanceladaError()
        registrarAtual(foto.nome)
        try {
          const conteudo = await gerarArquivoFinal(foto)
          registrarSucesso()
          yield {
            name: nomes[indice] ?? nomeSaida(foto),
            lastModified: paraDate(foto.dataCaptura),
            input: conteudo,
          }
        } catch (erro) {
          registrarFalha(foto, erro)
        }
      }
    }

    try {
      if (destino) {
        await makeZip(entradas()).pipeTo(destino, { signal })
        finalizar(false)
        return
      }
      const zip = await downloadZip(entradas()).blob()
      if (signal.aborted) throw new ExportacaoCanceladaError()
      baixarBlob(new Blob([zip], { type: TIPO_ZIP }), nome)
      finalizar(false)
    } catch {
      finalizar(signal.aborted)
    }
  }

  async function enviarParaCategoria(fotos: FotoLote[], categoriaId: string | null) {
    const signal = iniciar('categoria', fotos.length)
    const fila = [...fotos]

    async function trabalhador() {
      for (;;) {
        const foto = fila.shift()
        if (!foto || signal.aborted) return
        registrarAtual(foto.nome)
        try {
          const arquivo = await gerarArquivoFinal(foto)
          await salvarEdicaoImagem({
            arquivo,
            nomeArquivo: nomeSaida(foto),
            categoriaId,
            mediaItemOrigemUuid: null,
            dataCaptura: foto.dataCaptura,
            signal,
          })
          registrarSucesso()
        } catch (erro) {
          if (signal.aborted) return
          registrarFalha(foto, erro)
        }
      }
    }

    await Promise.all(Array.from({ length: ENVIOS_SIMULTANEOS }, trabalhador))
    for (const chave of CHAVES_INVALIDADAS) queryClient.invalidateQueries({ queryKey: chave })
    finalizar(signal.aborted)
  }

  function cancelar() {
    controladorRef.current?.abort()
  }

  function fechar() {
    if (progresso && !progresso.finalizada) return
    setProgresso(null)
  }

  return {
    progresso,
    emAndamento: progresso !== null && !progresso.finalizada,
    exportarZip,
    enviarParaCategoria,
    cancelar,
    fechar,
  }
}
