import { formatarDataHora } from '@/shared/utils'
import { Box, Button, Flex, HStack, Text, VStack } from '@chakra-ui/react'
import { Building2, KeyRound, LogOut, Network } from 'lucide-react'
import { memo } from 'react'
import type { StatusAzureDevops } from '../types'

export interface CabecalhoAzureDevopsProps {
  status: StatusAzureDevops | undefined
  desconectando: boolean
  onTrocarToken: () => void
  onDesconectar: () => void
}

export const CabecalhoAzureDevops = memo(function CabecalhoAzureDevops({
  status,
  desconectando,
  onTrocarToken,
  onDesconectar,
}: CabecalhoAzureDevopsProps) {
  return (
    <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} gap={4} wrap="wrap">
      <VStack align="start" gap={1} minW={0}>
        <HStack gap={2.5}>
          <Box
            p={2}
            borderRadius="8px"
            bgGradient="to-br"
            gradientFrom="cirqueira.blue.500/25"
            gradientTo="cirqueira.indigo.700/10"
            color="cirqueira.blue.400"
            display="inline-flex"
          >
            <Network size={22} strokeWidth={2.2} />
          </Box>
          <Text as="h1" fontSize={{ base: 'xl', md: '2xl' }} fontWeight="black" color="fg">
            Azure DevOps
          </Text>
        </HStack>
        <Text fontSize="xs" color="fg.subtle">
          Cole o link de um Epic, Feature ou qualquer item e veja tudo o que está abaixo dele, com
          filtros por pessoa, tipo, estado e sprint
        </Text>
      </VStack>

      {status?.conectada && (
        <HStack gap={2} flexWrap="wrap">
          <HStack
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="full"
            px={3}
            py={1.5}
            gap={2}
            title={
              status.ultimaBuscaEm
                ? `Última busca: ${formatarDataHora(status.ultimaBuscaEm)}`
                : undefined
            }
          >
            <Box color="cirqueira.blue.400" display="inline-flex">
              <Building2 size={14} />
            </Box>
            <Text fontSize="xs" fontWeight="semibold" color="fg">
              {status.organizacao}
            </Text>
            {status.nomeUsuario && (
              <Text fontSize="xs" color="fg.muted">
                · {status.nomeUsuario}
              </Text>
            )}
          </HStack>
          <Button size="xs" variant="ghost" borderRadius="full" onClick={onTrocarToken}>
            <KeyRound size={13} />
            Trocar token
          </Button>
          <Button
            size="xs"
            variant="ghost"
            borderRadius="full"
            color="fg.muted"
            _hover={{ color: 'cirqueira.red.400' }}
            loading={desconectando}
            onClick={onDesconectar}
          >
            <LogOut size={13} />
            Desconectar
          </Button>
        </HStack>
      )}
    </Flex>
  )
})
