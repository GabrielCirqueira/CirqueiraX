import { CabecalhoSecaoMusica } from '@/features/musica/components'
import { usuarioPossuiPermissao } from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import { VStack } from '@chakra-ui/react'
import { memo, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { ANCORA_LETRA_PAINEL } from '../utils/letraPainel'
import { SecaoLetraPainel } from './SecaoLetraPainel'

export const BlocoLetraPainelGerenciar = memo(function BlocoLetraPainelGerenciar() {
  const usuario = useAuthStore((estado) => estado.usuario)
  const { hash } = useLocation()
  const pedido = hash === `#${ANCORA_LETRA_PAINEL}`
  const rolarAteAqui = useCallback(
    (elemento: HTMLDivElement | null) => {
      if (elemento && pedido) elemento.scrollIntoView({ block: 'start' })
    },
    [pedido]
  )

  if (!usuarioPossuiPermissao(usuario, 'pronuncia')) return null

  return (
    <VStack
      ref={rolarAteAqui}
      id={ANCORA_LETRA_PAINEL}
      align="stretch"
      gap={4}
      scrollMarginTop="80px"
    >
      <CabecalhoSecaoMusica
        titulo="Lyrix (letra na barra de tarefas)"
        descricao="Para Linux: instale, gere o token do computador e escolha como a letra aparece."
      />
      <SecaoLetraPainel abertaDeInicio={pedido} />
    </VStack>
  )
})
