import { tempoRelativo } from '@/shared/utils'
import { Box, Button, HStack, IconButton, Input, Text, VStack } from '@chakra-ui/react'
import { History, Search, X } from 'lucide-react'
import { type FormEvent, memo, useState } from 'react'
import type { BuscaRecenteAzureDevops } from '../types'
import { SeloTipo } from './PecasAzureDevops'

export interface BuscaItemAzureDevopsProps {
  buscando: boolean
  recentes: BuscaRecenteAzureDevops[]
  onBuscar: (referencia: string) => void
  onRemoverRecente: (id: number) => void
}

export const BuscaItemAzureDevops = memo(function BuscaItemAzureDevops({
  buscando,
  recentes,
  onBuscar,
  onRemoverRecente,
}: BuscaItemAzureDevopsProps) {
  const [referencia, setReferencia] = useState('')

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (referencia.trim() === '') return
    onBuscar(referencia.trim())
  }

  return (
    <VStack align="stretch" gap={3}>
      <Box
        as="form"
        onSubmit={enviar}
        display="flex"
        gap={2}
        p={2}
        bg="bg.panel"
        borderRadius="12px"
        borderWidth="1px"
        borderColor="border.subtle"
        _focusWithin={{ borderColor: 'cirqueira.blue.500' }}
        transition="border-color 0.2s"
      >
        <HStack flex={1} gap={2} ps={2} color="fg.subtle">
          <Search size={16} />
          <Input
            variant="flushed"
            border="none"
            size="md"
            placeholder="Cole o link do item (…/_workitems/edit/38485) ou digite o número"
            value={referencia}
            onChange={(evento) => setReferencia(evento.target.value)}
            aria-label="Link ou número do item"
          />
        </HStack>
        <Button
          type="submit"
          colorPalette="blue"
          size="md"
          borderRadius="8px"
          loading={buscando}
          loadingText="Buscando..."
          disabled={referencia.trim() === ''}
        >
          Explorar
        </Button>
      </Box>

      {recentes.length > 0 && (
        <HStack gap={2} flexWrap="wrap">
          <HStack gap={1} color="fg.subtle">
            <History size={13} />
            <Text fontSize="2xs" fontWeight="semibold" textTransform="uppercase">
              Recentes
            </Text>
          </HStack>
          {recentes.map((busca) => (
            <HStack
              key={busca.id}
              gap={1.5}
              ps={1.5}
              pe={0.5}
              py={0.5}
              bg="bg.panel"
              borderWidth="1px"
              borderColor="border.subtle"
              borderRadius="full"
              maxW={{ base: 'full', md: '260px' }}
              minW={0}
              overflow="hidden"
              _hover={{ borderColor: 'cirqueira.blue.500/60' }}
              transition="border-color 0.2s"
            >
              <Button
                variant="plain"
                size="xs"
                h="auto"
                p={0}
                gap={1.5}
                minW={0}
                flex="1"
                overflow="hidden"
                justifyContent="flex-start"
                onClick={() => {
                  setReferencia(String(busca.id))
                  onBuscar(String(busca.id))
                }}
                title={`#${busca.id} ${busca.titulo} · ${busca.total} itens · ${tempoRelativo(busca.buscadoEm)}`}
              >
                <SeloTipo tipo={busca.tipo} compacto />
                <Text fontSize="xs" color="fg" minW={0} truncate>
                  #{busca.id} {busca.titulo}
                </Text>
              </Button>
              <IconButton
                aria-label={`Remover #${busca.id} das recentes`}
                variant="ghost"
                size="2xs"
                borderRadius="full"
                color="fg.subtle"
                onClick={() => onRemoverRecente(busca.id)}
              >
                <X size={12} />
              </IconButton>
            </HStack>
          ))}
        </HStack>
      )}
    </VStack>
  )
})
