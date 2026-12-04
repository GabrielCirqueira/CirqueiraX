import { useMountEffect, useUpdateEffect } from '@/shared/hooks'
import { useRef, useState } from 'react'
import type { FonteMiniaturaAjustes } from '../types'

export function useBitmapDoBlob(blob: Blob | null): FonteMiniaturaAjustes | null {
  const [fonte, setFonte] = useState<FonteMiniaturaAjustes | null>(null)
  const pedidoRef = useRef(0)
  const atualRef = useRef<FonteMiniaturaAjustes | null>(null)

  function trocar(proxima: FonteMiniaturaAjustes | null) {
    atualRef.current?.fonte.close()
    atualRef.current = proxima
    setFonte(proxima)
  }

  function carregar() {
    const pedido = ++pedidoRef.current
    if (!blob) {
      trocar(null)
      return
    }
    createImageBitmap(blob)
      .then((bitmap) => {
        if (pedido !== pedidoRef.current) {
          bitmap.close()
          return
        }
        trocar({ fonte: bitmap, largura: bitmap.width, altura: bitmap.height })
      })
      .catch(() => undefined)
  }

  useMountEffect(() => {
    carregar()
    return () => {
      pedidoRef.current += 1
      atualRef.current?.fonte.close()
      atualRef.current = null
    }
  })

  useUpdateEffect(carregar, [blob])

  return fonte
}
