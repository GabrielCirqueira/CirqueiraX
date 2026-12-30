import { useTheme } from '@/contexts'
import { useSair } from '@/features/auth/hooks'
import {
  funcionalidadeDaRota,
  usuarioEhAdministrador,
  usuarioPossuiPermissao,
} from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores/useAuthStore'
import { Box, Center, Flex, HStack, IconButton, Text, VStack } from '@chakra-ui/react'
import {
  AudioLines,
  BookOpen,
  Clapperboard,
  Code2,
  DownloadCloud,
  House,
  Images,
  Languages,
  Layers,
  LogOut,
  Moon,
  Music,
  Network,
  Puzzle,
  Radio,
  ScanText,
  Sun,
  User,
  Users,
  WandSparkles,
  X,
} from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'

interface SidebarProps {
  isMobile?: boolean
  onClose?: () => void
}

const navItems = [
  { href: '/musica', label: 'Música', icon: Radio, cor: 'cirqueira.musica.verde' },
  { href: '/central-midias', label: 'Central de Mídias', icon: Layers, cor: 'cirqueira.cyan.300' },
  { href: '/downloads', label: 'Downloads', icon: DownloadCloud, cor: 'cirqueira.blue.400' },
  { href: '/downloads-mp3', label: 'Downloads MP3', icon: Music, cor: 'cirqueira.purple.300' },
  { href: '/livros-audio', label: 'Livros em Áudio', icon: BookOpen, cor: 'cirqueira.emerald.400' },
  { href: '/transcricoes', label: 'Transcrições', icon: AudioLines, cor: 'cirqueira.teal.300' },
  {
    href: '/editor-midias',
    label: 'Editor de mídias',
    icon: WandSparkles,
    cor: 'cirqueira.rose.300',
  },
  {
    href: '/conversor-video',
    label: 'Compressor de Vídeo',
    icon: Clapperboard,
    cor: 'cirqueira.orange.400',
  },
  { href: '/extrair-texto', label: 'Extrair Texto', icon: ScanText, cor: 'cirqueira.purple.400' },
  { href: '/pronuncia', label: 'Inglês & Pronúncia', icon: Languages, cor: 'cirqueira.cyan.400' },
  { href: '/azure-devops', label: 'Azure DevOps', icon: Network, cor: 'cirqueira.indigo.400' },
  { href: '/google-fotos', label: 'Google Fotos', icon: Images, cor: 'cirqueira.blue.300' },
  { href: '/usuarios', label: 'Usuários', icon: Users, cor: 'cirqueira.brand.300' },
]

export const Sidebar = memo(function Sidebar({ isMobile = false, onClose }: SidebarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const usuario = useAuthStore((s) => s.usuario)
  const sair = useSair()
  const { theme, toggleTheme } = useTheme()

  const itensVisiveis = usuarioEhAdministrador(usuario)
    ? navItems
    : navItems.filter((item) => {
        if (item.href === '/central-midias') {
          return (
            usuarioPossuiPermissao(usuario, 'central_midias') ||
            usuarioPossuiPermissao(usuario, 'upload_manual') ||
            usuarioPossuiPermissao(usuario, 'prints')
          )
        }
        if (item.href === '/editor-midias') {
          return (
            usuarioPossuiPermissao(usuario, 'editor_imagem') ||
            usuarioPossuiPermissao(usuario, 'editor_video')
          )
        }
        const funcionalidade = funcionalidadeDaRota(item.href)
        if (!funcionalidade) return true
        return usuarioPossuiPermissao(usuario, funcionalidade)
      })

  const atalhosTopo = [
    ...(usuarioPossuiPermissao(usuario, 'dashboard')
      ? [{ href: '/dashboard', label: 'Dashboard', icon: House, cor: 'cirqueira.brand.400' }]
      : []),
    {
      href: '/servicos-externos',
      label: 'Serviços externos',
      icon: Puzzle,
      cor: 'cirqueira.teal.400',
    },
  ]

  function handleLogout() {
    sair()
    navigate('/login')
  }

  function handleItemClick() {
    if (isMobile && onClose) {
      onClose()
    }
  }

  return (
    <Flex
      direction="column"
      h="100%"
      w="full"
      justify="space-between"
      bg="bg.canvas"
      borderRight="1px solid"
      borderColor="border.subtle"
      p={3.5}
    >
      <VStack gap={5} align="stretch" w="full">
        <HStack justify="space-between" align="center" px={2} pt={1}>
          <RouterLink to="/dashboard" onClick={handleItemClick}>
            <HStack gap={3}>
              <Center
                boxSize={8}
                borderRadius="full"
                bg="cirqueira.brand.500"
                color="cirqueira.grey.0"
                shadow="sm"
              >
                <Code2 size={18} strokeWidth={2.5} />
              </Center>
              <Box>
                <HStack gap={1.5} align="center">
                  <Text
                    as="span"
                    fontWeight="900"
                    fontSize="sm"
                    letterSpacing="tight"
                    fontFamily="heading"
                    color="fg"
                  >
                    Cirqueira
                    <Text as="span" color="cirqueira.brand.400">
                      X
                    </Text>
                  </Text>
                </HStack>
              </Box>
            </HStack>
          </RouterLink>

          <HStack gap={0.5} ms="auto">
            {atalhosTopo.map((atalho) => {
              const Icone = atalho.icon
              const ativo = pathname === atalho.href || pathname.startsWith(`${atalho.href}/`)
              return (
                <IconButton
                  key={atalho.href}
                  asChild
                  aria-label={atalho.label}
                  title={atalho.label}
                  variant="ghost"
                  size="xs"
                  borderRadius="full"
                  color={ativo ? atalho.cor : 'fg.muted'}
                  bg={ativo ? 'bg.muted' : undefined}
                  _hover={{ color: atalho.cor, bg: 'bg.muted' }}
                >
                  <RouterLink to={atalho.href} onClick={handleItemClick}>
                    <Icone size={16} />
                  </RouterLink>
                </IconButton>
              )
            })}
          </HStack>

          {isMobile && onClose && (
            <IconButton
              aria-label="Fechar menu"
              variant="ghost"
              size="xs"
              borderRadius="full"
              color="fg.muted"
              _hover={{ color: 'fg', bg: 'bg.muted' }}
              onClick={onClose}
            >
              <X size={18} />
            </IconButton>
          )}
        </HStack>

        <VStack gap={1} align="stretch" w="full">
          <Text
            px={3}
            mb={1}
            fontSize="10px"
            fontWeight="bold"
            textTransform="uppercase"
            letterSpacing="wider"
            color="fg.subtle"
          >
            Navegação
          </Text>

          {itensVisiveis.map((item) => {
            const Icone = item.icon
            const ativo =
              pathname === item.href ||
              (item.href === '/central-midias' &&
                /^\/(todas-midias|upload-manual|prints)/.test(pathname)) ||
              (item.href === '/editor-midias' && /^\/editor-(imagem|video)/.test(pathname)) ||
              (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`))

            return (
              <Box key={item.href} w="full">
                <RouterLink to={item.href} onClick={handleItemClick} style={{ width: '100%' }}>
                  <HStack
                    w="full"
                    px={3}
                    py={2.5}
                    borderRadius="8px"
                    gap={3}
                    transition="all 0.15s ease"
                    bg={ativo ? 'bg.panel' : 'transparent'}
                    color={ativo ? 'fg' : 'fg.muted'}
                    border="1px solid"
                    borderColor={ativo ? 'border.subtle' : 'transparent'}
                    _hover={{
                      bg: ativo ? 'bg.panel' : 'bg.muted',
                      color: 'fg',
                    }}
                  >
                    <Box
                      color={ativo ? item.cor : 'fg.subtle'}
                      display="inline-flex"
                      alignItems="center"
                      transition="color 0.15s ease"
                    >
                      <Icone size={18} strokeWidth={ativo ? 2.2 : 1.8} />
                    </Box>
                    <Text
                      as="span"
                      fontSize="sm"
                      fontWeight={ativo ? 'semibold' : 'medium'}
                      flex={1}
                    >
                      {item.label}
                    </Text>
                    {ativo && (
                      <Box
                        boxSize={1.5}
                        borderRadius="full"
                        bg={item.cor}
                        shadow={`0 0 6px ${item.cor}`}
                      />
                    )}
                  </HStack>
                </RouterLink>
              </Box>
            )
          })}
        </VStack>
      </VStack>

      <VStack
        gap={3}
        align="stretch"
        w="full"
        pt={3}
        borderTop="1px solid"
        borderColor="border.subtle"
      >
        <HStack
          p={2.5}
          borderRadius="8px"
          bg="bg.panel"
          border="1px solid"
          borderColor="border.subtle"
          justify="space-between"
          align="center"
        >
          <RouterLink
            to="/perfil"
            onClick={handleItemClick}
            style={{ minWidth: 0, flex: 1, textDecoration: 'none' }}
          >
            <HStack gap={2.5} minW={0}>
              <Center
                boxSize={8}
                borderRadius="full"
                bg="brand.subtle"
                color="cirqueira.brand.300"
                flexShrink={0}
              >
                <User size={16} />
              </Center>
              <VStack gap={0} align="flex-start" minW={0}>
                <Text fontSize="xs" fontWeight="semibold" color="fg" truncate maxW="110px">
                  {usuario?.nomeCompleto || usuario?.username || 'Usuário'}
                </Text>
                <Text fontSize="10px" color="fg.subtle" truncate maxW="110px">
                  {usuarioEhAdministrador(usuario) ? 'Administrador' : 'Operador'}
                </Text>
              </VStack>
            </HStack>
          </RouterLink>

          <HStack gap={1}>
            <IconButton
              size="xs"
              variant="ghost"
              borderRadius="full"
              onClick={toggleTheme}
              aria-label="Alternar tema"
              color="fg.muted"
              _hover={{ color: 'fg', bg: 'bg.muted' }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </IconButton>

            <IconButton
              size="xs"
              variant="ghost"
              borderRadius="full"
              onClick={handleLogout}
              aria-label="Sair da conta"
              color="fg.muted"
              _hover={{ color: 'cirqueira.red.400', bg: 'red.subtle' }}
            >
              <LogOut size={15} />
            </IconButton>
          </HStack>
        </HStack>
      </VStack>
    </Flex>
  )
})
