import { usuarioPossuiPermissao } from '@/shared/utils/funcionalidadesSistema'
import type { FuncionalidadeSistema } from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import { Box, Button, HStack } from '@chakra-ui/react'
import { Camera, Layers, UploadCloud } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

interface AbaCentral {
  rota: string
  rotulo: string
  icone: ComponentType<{ size?: number }>
  funcionalidade: FuncionalidadeSistema
  prefixos: string[]
}

const ABAS: AbaCentral[] = [
  {
    rota: '/central-midias',
    rotulo: 'Mídias',
    icone: Layers,
    funcionalidade: 'central_midias',
    prefixos: ['/central-midias', '/todas-midias'],
  },
  {
    rota: '/upload-manual',
    rotulo: 'Enviar arquivos',
    icone: UploadCloud,
    funcionalidade: 'upload_manual',
    prefixos: ['/upload-manual'],
  },
  {
    rota: '/prints',
    rotulo: 'Prints & Capturas',
    icone: Camera,
    funcionalidade: 'prints',
    prefixos: ['/prints'],
  },
]

export function LayoutCentralMidias() {
  const usuario = useAuthStore((s) => s.usuario)
  const { pathname } = useLocation()
  const abas = ABAS.filter((aba) => usuarioPossuiPermissao(usuario, aba.funcionalidade))

  return (
    <>
      {abas.length > 1 && (
        <Box w="full" maxW="1680px" mx="auto" pt={{ base: 4, md: 6 }} px={{ base: 3, md: 6 }}>
          <HStack
            as="nav"
            aria-label="Central de Mídias"
            gap={1.5}
            overflowX="auto"
            pb={2}
            borderBottomWidth="1px"
            borderColor="border.subtle"
          >
            {abas.map((aba) => {
              const ativa = aba.prefixos.some(
                (prefixo) => pathname === prefixo || pathname.startsWith(`${prefixo}/`)
              )
              const Icone = aba.icone
              return (
                <Button
                  key={aba.rota}
                  asChild
                  size="sm"
                  borderRadius="full"
                  flexShrink={0}
                  variant={ativa ? 'solid' : 'ghost'}
                  colorPalette={ativa ? 'brand' : undefined}
                  color={ativa ? undefined : 'fg.muted'}
                  aria-current={ativa ? 'page' : undefined}
                >
                  <Link to={aba.rota}>
                    <Icone size={15} />
                    {aba.rotulo}
                  </Link>
                </Button>
              )
            })}
          </HStack>
        </Box>
      )}
      <Outlet />
    </>
  )
}
