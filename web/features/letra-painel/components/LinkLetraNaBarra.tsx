import { usuarioPossuiPermissao } from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import { Link } from '@chakra-ui/react'
import { PanelTop } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ANCORA_LETRA_PAINEL } from '../utils/letraPainel'

export const LinkLetraNaBarra = memo(function LinkLetraNaBarra() {
  const usuario = useAuthStore((estado) => estado.usuario)

  if (!usuarioPossuiPermissao(usuario, 'musica')) return null

  return (
    <Link
      asChild
      fontSize="xs"
      color="fg.subtle"
      display="inline-flex"
      alignItems="center"
      gap={1}
      _hover={{ color: 'cirqueira.brand.400' }}
    >
      <RouterLink to={`/musica/gerenciar#${ANCORA_LETRA_PAINEL}`}>
        <PanelTop size={12} />
        Ver na barra de tarefas (Linux)
      </RouterLink>
    </Link>
  )
})
