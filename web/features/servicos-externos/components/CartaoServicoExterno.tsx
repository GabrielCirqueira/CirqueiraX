import {
  Badge,
  Box,
  Button,
  Center,
  HStack,
  Link,
  Tabs,
  Text,
  VStack,
  Wrap,
} from '@chakra-ui/react'
import { Download, ExternalLink } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { ServicoExterno } from '../types'
import { ListaMarcada } from './ListaMarcada'
import { PassosInstalacao } from './PassosInstalacao'

interface CartaoServicoExternoProps {
  servico: ServicoExterno
}

function TituloSecao({ children }: { children: string }) {
  return (
    <Text fontSize="xs" fontWeight="bold" color="fg.subtle" textTransform="uppercase">
      {children}
    </Text>
  )
}

export const CartaoServicoExterno = memo(function CartaoServicoExterno({
  servico,
}: CartaoServicoExternoProps) {
  const Icone = servico.icone

  return (
    <VStack
      id={servico.id}
      align="stretch"
      gap={4}
      p={{ base: 4, md: 5 }}
      borderRadius="xl"
      bg="bg.panel"
      border="1px solid"
      borderColor="border.subtle"
      scrollMarginTop="80px"
    >
      <HStack align="flex-start" gap={3}>
        <Center
          boxSize={11}
          borderRadius="xl"
          bg="brand.subtle"
          color="cirqueira.brand.300"
          flexShrink={0}
        >
          <Icone size={22} />
        </Center>
        <VStack align="flex-start" gap={1.5} minW={0} flex="1">
          <HStack gap={2} flexWrap="wrap">
            <Text as="h2" fontSize="lg" fontWeight="bold" color="fg" letterSpacing="tight">
              {servico.nome}
            </Text>
            <Badge colorPalette="teal" variant="subtle">
              v{servico.versao}
            </Badge>
          </HStack>
          <Text fontSize="xs" color="fg.subtle">
            {servico.categoria}
          </Text>
          <Wrap gap={1.5}>
            {servico.plataformas.map((plataforma) => (
              <Badge
                key={plataforma}
                variant="outline"
                color="fg.muted"
                borderColor="border.subtle"
              >
                {plataforma}
              </Badge>
            ))}
          </Wrap>
        </VStack>
      </HStack>

      <Text fontSize="sm" color="fg.muted">
        {servico.resumo}
      </Text>

      <HStack gap={2} flexWrap="wrap">
        {servico.downloads.map((download) => (
          <Button
            key={download.url}
            asChild
            size="sm"
            borderRadius="full"
            bg="cirqueira.brand.500"
            color="cirqueira.grey.0"
            _hover={{ bg: 'cirqueira.brand.400' }}
          >
            <Link href={download.url} download>
              <Download size={14} />
              {download.rotulo}
            </Link>
          </Button>
        ))}
        {servico.ligacao && (
          <Button
            asChild
            size="sm"
            borderRadius="full"
            variant="outline"
            borderColor="border.subtle"
          >
            <RouterLink to={servico.ligacao.rota}>
              <ExternalLink size={14} />
              {servico.ligacao.rotulo}
            </RouterLink>
          </Button>
        )}
      </HStack>

      <Tabs.Root defaultValue="funciona" variant="line" size="sm" w="full" lazyMount>
        <Tabs.List borderColor="border.subtle" overflowX="auto">
          <Tabs.Trigger value="funciona">Como funciona</Tabs.Trigger>
          <Tabs.Trigger value="instalar">Como instalar</Tabs.Trigger>
          <Tabs.Trigger value="manter">Atualizar e remover</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="funciona" pt={4}>
          <VStack align="stretch" gap={4}>
            <VStack align="stretch" gap={2}>
              {servico.comoFunciona.map((paragrafo) => (
                <Text key={paragrafo} fontSize="sm" color="fg.muted">
                  {paragrafo}
                </Text>
              ))}
            </VStack>
            <VStack align="stretch" gap={2}>
              <TituloSecao>O que ele faz</TituloSecao>
              <ListaMarcada itens={servico.recursos} />
            </VStack>
          </VStack>
        </Tabs.Content>

        <Tabs.Content value="instalar" pt={4}>
          <VStack align="stretch" gap={5}>
            <VStack align="stretch" gap={2}>
              <TituloSecao>O que você precisa</TituloSecao>
              <ListaMarcada itens={servico.requisitos} />
            </VStack>
            {servico.roteiros.map((roteiro) => (
              <PassosInstalacao key={roteiro.titulo} roteiro={roteiro} />
            ))}
            {servico.avisos.length > 0 && (
              <Box p={3} borderRadius="lg" bg="bg.muted">
                <ListaMarcada itens={servico.avisos} />
              </Box>
            )}
          </VStack>
        </Tabs.Content>

        <Tabs.Content value="manter" pt={4}>
          <VStack align="stretch" gap={4}>
            <VStack align="stretch" gap={2}>
              <TituloSecao>Atualizar</TituloSecao>
              <ListaMarcada itens={servico.atualizar} />
            </VStack>
            <VStack align="stretch" gap={2}>
              <TituloSecao>Remover</TituloSecao>
              <ListaMarcada itens={servico.remover} />
            </VStack>
          </VStack>
        </Tabs.Content>
      </Tabs.Root>
    </VStack>
  )
})
