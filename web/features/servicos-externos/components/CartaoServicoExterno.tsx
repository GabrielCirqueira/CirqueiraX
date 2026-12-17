import { Badge, Button, HStack, Link, Text, VStack, Wrap } from '@chakra-ui/react'
import { ArrowUpRight, Download, Info } from 'lucide-react'
import { memo } from 'react'
import type { ServicoExterno } from '../types'
import { LogoServico } from './LogoServico'
import { NomeServico } from './NomeServico'

interface CartaoServicoExternoProps {
  servico: ServicoExterno
  onDetalhes: (id: string) => void
}

export const CartaoServicoExterno = memo(function CartaoServicoExterno({
  servico,
  onDetalhes,
}: CartaoServicoExternoProps) {
  const download = servico.downloads[0]

  return (
    <VStack
      id={servico.id}
      align="stretch"
      gap={4}
      p={5}
      borderRadius="xl"
      bg="bg.panel"
      border="1px solid"
      borderColor="border.subtle"
      scrollMarginTop="80px"
      transition="border-color 0.15s, transform 0.15s"
      _hover={{ borderColor: 'cirqueira.brand.500/50', transform: 'translateY(-2px)' }}
    >
      <HStack align="center" gap={4}>
        <LogoServico src={servico.logo} tamanho={64} />
        <VStack align="flex-start" gap={0.5} minW={0} flex="1">
          <NomeServico
            as="h2"
            nome={servico.nome}
            marca={servico.marca}
            fontSize="lg"
            lineHeight="1.2"
          />
          <Text fontSize="xs" color="fg.subtle">
            {servico.categoria}
          </Text>
          <Badge colorPalette="teal" variant="subtle" size="sm">
            v{servico.versao}
          </Badge>
        </VStack>
      </HStack>

      <Text fontSize="sm" color="fg.muted" flex="1" lineClamp={4}>
        {servico.resumo}
      </Text>

      <Wrap gap={1.5}>
        {servico.plataformas.map((plataforma) => (
          <Badge key={plataforma} variant="outline" color="fg.muted" borderColor="border.subtle">
            {plataforma}
          </Badge>
        ))}
      </Wrap>

      <HStack gap={2}>
        {download && (
          <Button
            asChild
            size="sm"
            flex="1"
            borderRadius="lg"
            bg="cirqueira.brand.500"
            color="cirqueira.grey.0"
            _hover={{ bg: 'cirqueira.brand.400' }}
          >
            {download.externo ? (
              <Link href={download.url} target="_blank" rel="noreferrer">
                <ArrowUpRight size={15} />
                Baixar
              </Link>
            ) : (
              <Link href={download.url} download>
                <Download size={15} />
                Baixar
              </Link>
            )}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          borderRadius="lg"
          borderColor="border.subtle"
          onClick={() => onDetalhes(servico.id)}
        >
          <Info size={15} />
          Detalhes
        </Button>
      </HStack>
    </VStack>
  )
})
