import { useSEO } from '@/shared/hooks'
import { Box, Button, Link, SimpleGrid, Text, VStack, Wrap } from '@chakra-ui/react'
import { memo, useMemo } from 'react'
import { CartaoServicoExterno, ListaMarcada } from './components'
import { SERVICOS_SEM_INSTALACAO, montarServicosExternos } from './utils/servicosExternos'

export function Component() {
  return <ServicosExternosView />
}

export const ServicosExternos = Component

const ServicosExternosView = memo(function ServicosExternosView() {
  useSEO({
    title: 'Serviços externos',
    description:
      'Extensões, programas e serviços que você instala nos seus computadores para usar o CirqueiraX.',
    keywords: 'extensão, applet, agente, linux, instalar, cirqueirax',
  })

  const servicos = useMemo(() => montarServicosExternos(window.location.origin), [])

  return (
    <Box w="full" maxW="5xl" mx="auto" py={{ base: 4, md: 8 }} px={{ base: 4, md: 8 }}>
      <VStack w="full" gap={6} align="stretch">
        <VStack align="stretch" gap={2}>
          <Text
            as="h1"
            fontSize={{ base: 'xl', md: '2xl' }}
            fontWeight="black"
            color="fg"
            letterSpacing="tight"
          >
            Serviços externos
          </Text>
          <Text fontSize="sm" color="fg.muted">
            Tudo o que o CirqueiraX oferece para instalar nos seus computadores: o que é, como
            funciona, onde baixar e como instalar, atualizar e remover.
          </Text>
        </VStack>

        <Wrap gap={2}>
          {servicos.map((servico) => (
            <Button
              key={servico.id}
              asChild
              size="xs"
              borderRadius="full"
              variant="outline"
              borderColor="border.subtle"
              color="fg.muted"
              _hover={{ color: 'cirqueira.brand.400' }}
            >
              <Link href={`#${servico.id}`}>{servico.nome}</Link>
            </Button>
          ))}
        </Wrap>

        <VStack align="stretch" gap={5}>
          {servicos.map((servico) => (
            <CartaoServicoExterno key={servico.id} servico={servico} />
          ))}
        </VStack>

        <VStack align="stretch" gap={3} pt={2}>
          <VStack align="stretch" gap={1}>
            <Text as="h2" fontSize="lg" fontWeight="bold" color="fg">
              Sem nada para baixar aqui
            </Text>
            <Text fontSize="sm" color="fg.muted">
              Fazem parte do sistema, mas não têm pacote neste site.
            </Text>
          </VStack>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            {SERVICOS_SEM_INSTALACAO.map((servico) => (
              <VStack
                key={servico.id}
                id={servico.id}
                align="stretch"
                gap={2}
                p={4}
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
    </Box>
  )
})
