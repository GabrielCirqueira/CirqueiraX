import {
  Badge,
  Box,
  Button,
  CloseButton,
  Dialog,
  HStack,
  Link,
  Portal,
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
import { LogoServico } from './LogoServico'
import { NomeServico } from './NomeServico'
import { PassosInstalacao } from './PassosInstalacao'

interface DetalhesServicoExternoProps {
  servico: ServicoExterno | null
  onFechar: () => void
}

function TituloSecao({ children }: { children: string }) {
  return (
    <Text fontSize="xs" fontWeight="bold" color="fg.subtle" textTransform="uppercase">
      {children}
    </Text>
  )
}

export const DetalhesServicoExterno = memo(function DetalhesServicoExterno({
  servico,
  onFechar,
}: DetalhesServicoExternoProps) {
  return (
    <Dialog.Root
      open={servico !== null}
      onOpenChange={(evento) => !evento.open && onFechar()}
      size="lg"
      placement="center"
      scrollBehavior="inside"
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Dialog.Backdrop bg="rgba(0, 0, 0, 0.75)" />
        <Dialog.Positioner>
          {servico && (
            <Dialog.Content
              bg="bg.panel"
              borderRadius="2xl"
              border="1px solid"
              borderColor="border.subtle"
            >
              <Dialog.Header>
                <HStack gap={4} w="full" align="center">
                  <LogoServico src={servico.logo} tamanho={56} />
                  <VStack align="flex-start" gap={1} minW={0} flex="1">
                    <Dialog.Title asChild>
                      <NomeServico nome={servico.nome} marca={servico.marca} fontSize="xl" />
                    </Dialog.Title>
                    <Wrap gap={1.5}>
                      <Badge colorPalette="teal" variant="subtle">
                        v{servico.versao}
                      </Badge>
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
                <Dialog.CloseTrigger asChild>
                  <CloseButton size="sm" />
                </Dialog.CloseTrigger>
              </Dialog.Header>

              <Dialog.Body>
                <VStack align="stretch" gap={4}>
                  <Text fontSize="sm" color="fg.muted">
                    {servico.resumo}
                  </Text>

                  <HStack gap={2} flexWrap="wrap">
                    {servico.downloads.map((download) => (
                      <Button
                        key={download.url}
                        asChild
                        size="sm"
                        borderRadius="lg"
                        bg="cirqueira.brand.500"
                        color="cirqueira.grey.0"
                        _hover={{ bg: 'cirqueira.brand.400' }}
                      >
                        {download.externo ? (
                          <Link href={download.url} target="_blank" rel="noreferrer">
                            <ExternalLink size={14} />
                            {download.rotulo}
                          </Link>
                        ) : (
                          <Link href={download.url} download>
                            <Download size={14} />
                            {download.rotulo}
                          </Link>
                        )}
                      </Button>
                    ))}
                    {servico.ligacao && (
                      <Button
                        asChild
                        size="sm"
                        borderRadius="lg"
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
              </Dialog.Body>
            </Dialog.Content>
          )}
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
