import { addToast } from '@/shared/components/ui/toaster'
import { useState } from 'react'
import type { Anotacao, ImagemEditor, MapaRecursosImagem } from '../types'
import {
  baixarArquivo,
  copiarImagemParaAreaTransferencia,
  isAreaTransferenciaDisponivel,
} from '../utils/areaTransferencia'
import { TIPO_IMAGEM_EXPORTADA } from '../utils/constantesEditor'
import {
  type FormatoExportacao,
  gerarImagemEditada,
  sugerirNomeArquivo,
} from '../utils/exportacaoImagem'

export function useExportacaoEdicao() {
  const [copiando, setCopiando] = useState(false)

  async function copiar(
    imagem: ImagemEditor,
    anotacoes: Anotacao[],
    recursosImagem?: MapaRecursosImagem
  ) {
    if (!isAreaTransferenciaDisponivel()) {
      addToast({
        title: 'Seu navegador não liberou a área de transferência',
        description: 'A imagem foi baixada no lugar. Copiar exige HTTPS.',
        color: 'warning',
      })
      await baixar(imagem, anotacoes, 'png', recursosImagem)
      return
    }

    setCopiando(true)
    try {
      await copiarImagemParaAreaTransferencia(
        () => gerarImagemEditada(imagem, anotacoes, 'png', recursosImagem),
        TIPO_IMAGEM_EXPORTADA
      )
      addToast({
        title: 'Imagem copiada',
        description: 'É só colar com Ctrl + V.',
        color: 'success',
      })
    } catch {
      addToast({
        title: 'Não foi possível copiar a imagem',
        description: 'Tente baixar a imagem.',
        color: 'danger',
      })
    } finally {
      setCopiando(false)
    }
  }

  async function baixar(
    imagem: ImagemEditor,
    anotacoes: Anotacao[],
    formato: FormatoExportacao = 'png',
    recursosImagem?: MapaRecursosImagem
  ) {
    const conteudo = await gerarImagemEditada(imagem, anotacoes, formato, recursosImagem)
    baixarArquivo(conteudo, sugerirNomeArquivo(imagem, formato))
  }

  return { copiando, copiar, baixar }
}
