import { useMountEffect, useUpdateEffect } from '@/shared/hooks'
import { useRef, useState } from 'react'
import type { FotoLote } from '../types'
import { carregarPreviaFoto } from '../utils/loteImagens'
import type { FonteComTamanho } from '../utils/processamentoImagem'

interface PreviaCarregada {
  id: string
  arquivo: File
  fonte: FonteComTamanho & { fonte: ImageBitmap }
}

export function usePreviaFotoLote(foto: FotoLote | null) {
  const [previa, setPrevia] = useState<PreviaCarregada | null>(null)
  const pedidoRef = useRef(0)
  const previaRef = useRef<PreviaCarregada | null>(null)

  function trocar(proxima: PreviaCarregada | null) {
    previaRef.current?.fonte.fonte.close()
    previaRef.current = proxima
    setPrevia(proxima)
  }

  function carregar() {
    const pedido = ++pedidoRef.current
    if (!foto || foto.situacao !== 'pronta') {
      trocar(null)
      return
    }
    if (previaRef.current?.id === foto.id && previaRef.current.arquivo === foto.arquivo) return
    const { id, arquivo } = foto
    carregarPreviaFoto(foto.arquivo)
      .then(({ bitmap, largura, altura }) => {
        if (pedido !== pedidoRef.current) {
          bitmap.close()
          return
        }
        trocar({ id, arquivo, fonte: { fonte: bitmap, largura, altura } })
      })
      .catch(() => {
        if (pedido === pedidoRef.current) trocar(null)
      })
  }

  useMountEffect(() => {
    carregar()
    return () => {
      pedidoRef.current += 1
      previaRef.current?.fonte.fonte.close()
      previaRef.current = null
    }
  })

  useUpdateEffect(carregar, [foto?.id, foto?.situacao, foto?.arquivo])

  return previa && previa.id === foto?.id ? previa.fonte : null
}
