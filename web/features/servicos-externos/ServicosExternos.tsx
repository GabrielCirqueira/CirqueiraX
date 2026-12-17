import { useSEO } from '@/shared/hooks'
import { Badge, Box, HStack, Image, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { memo, useMemo, useState } from 'react'
import { CartaoServicoExterno, DetalhesServicoExterno, ListaMarcada } from './components'
import { SERVICOS_SEM_INSTALACAO, montarServicosExternos } from './utils/servicosExternos'

const COLUNAS_GRADE = { base: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }

export function Component() {
  return <ServicosExternosView />
}

export const ServicosExternos = Component

function idDaUrl(): string | null {
  const id = window.location.hash.replace('#', '')
  return id || null
}

interface TituloGrupoProps {
  titulo: string
  descricao: string
}

function TituloGrupo({ titulo, descricao }: TituloGrupoProps) {
  return (
    <VStack align="stretch" gap={0.5}>
      <Text as="h2" fontSize="lg" fontWeight="bold" color="fg">
        {titulo}
      </Text>
      <Text fontSize="sm" color="fg.muted">
        {descricao}
      </Text>
    </VStack>
  )
}

const ServicosExternosView = memo(function ServicosExternosView() {
  useSEO({
    title: 'Serviços externos',
    description:
      'Programas, extensões e serviços do ecossistema CirqueiraX que você instala nos seus computadores.',
    keywords: 'extensão, applet, agente, linux, windows, mixerx, instalar, cirqueirax',
  })

  const servicos = useMemo(() => montarServicosExternos(window.location.origin), [])
  const [abertoId, setAbertoId] = useState<string | null>(idDaUrl)

  const programas = servicos.filter((servico) => !servico.categoria.startsWith('Extensão'))
  const extensoes = servicos.filter((servico) => servico.categoria.startsWith('Extensão'))
  const aberto = servicos.find((servico) => servico.id === abertoId) ?? null

  function abrir(id: string) {
    window.history.replaceState(null, '', `#${id}`)
    setAbertoId(id)
  }

  function fechar() {
    window.history.replaceState(null, '', window.location.pathname)
    setAbertoId(null)
  }

  return (
    <Box w="full" maxW="6xl" mx="auto" py={{ base: 4, md: 8 }} px={{ base: 4, md: 8 }}>
      <VStack w="full" gap={8} align="stretch">
        <HStack
          gap={5}
          p={{ base: 5, md: 7 }}
          borderRadius="2xl"
          border="1px solid"
          borderColor="border.subtle"
          bg="linear-gradient(135deg, rgba(0, 186, 156, 0.12) 0%, rgba(22, 23, 23, 0) 60%)"
          flexWrap={{ base: 'wrap', md: 'nowrap' }}
        >
          <Image
            src="/favicon.svg"
            alt=""
            boxSize={{ base: '56px', md: '72px' }}
            borderRadius="2xl"
            flexShrink={0}
          />
          <VStack align="flex-start" gap={2}>
            <Text
              as="h1"
              fontSize={{ base: '2xl', md: '3xl' }}
              fontWeight="black"
              color="fg"
              letterSpacing="tight"
              lineHeight="1.1"
            >
              Serviços externos
            </Text>
            <Text fontSize="sm" color="fg.muted" maxW="2xl">
              O CirqueiraX é o centro, e estes programas e extensões trabalham ao redor dele nos
              seus computadores. Todos usam o mesmo símbolo e as mesmas cores. Escolha um para ver o
              que faz, baixar e instalar.
            </Text>
            <HStack gap={2} flexWrap="wrap">
              <Badge colorPalette="teal" variant="subtle">
                {programas.length} programas
              </Badge>
              <Badge colorPalette="teal" variant="subtle">
                {extensoes.length} extensões
              </Badge>
              <Badge variant="outline" color="fg.muted" borderColor="border.subtle">
                Windows, Linux e Chrome
              </Badge>
            </HStack>
          </VStack>
        </HStack>

        <VStack align="stretch" gap={4}>
          <TituloGrupo
            titulo="Programas"
            descricao="Aplicativos e serviços que rodam no seu computador."
          />
          <SimpleGrid templateColumns={COLUNAS_GRADE} gap={4}>
            {programas.map((servico) => (
              <CartaoServicoExterno key={servico.id} servico={servico} onDetalhes={abrir} />
            ))}
          </SimpleGrid>
        </VStack>

        <VStack align="stretch" gap={4}>
          <TituloGrupo
            titulo="Extensões do navegador"
            descricao="Instaladas no Chrome, Edge ou Brave, sem passar pela loja."
          />
          <SimpleGrid templateColumns={COLUNAS_GRADE} gap={4}>
            {extensoes.map((servico) => (
              <CartaoServicoExterno key={servico.id} servico={servico} onDetalhes={abrir} />
            ))}
          </SimpleGrid>
        </VStack>

        <VStack align="stretch" gap={4}>
          <TituloGrupo
            titulo="Sem nada para baixar aqui"
            descricao="Fazem parte do sistema, mas não têm pacote neste site."
          />
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            {SERVICOS_SEM_INSTALACAO.map((servico) => (
              <VStack
                key={servico.id}
                id={servico.id}
                align="stretch"
                gap={2}
                p={5}
                borderRadius="xl"
                bg="bg.panel"
                border="1px solid"
                borderColor="border.subtle"
              >
                <Text as="h3" fontSize="md" fontWeight="bold" color="fg">
                  {servico.nome}
                </Text>
                <Text fontSize="sm" color="fg.muted">
                  {servico.resumo}
                </Text>
                <ListaMarcada itens={servico.detalhes} />
              </VStack>
            ))}
          </SimpleGrid>
        </VStack>
      </VStack>

      <DetalhesServicoExterno servico={aberto} onFechar={fechar} />
    </Box>
  )
})
