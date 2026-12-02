import {
  Badge,
  Box,
  Button,
  Checkbox,
  HStack,
  Input,
  Popover,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ChevronDown, Search } from 'lucide-react'
import { memo, useState } from 'react'
import type { OpcaoFiltro } from '../types'
import { normalizarTextoBusca } from '../utils'

const MINIMO_OPCOES_COM_BUSCA = 7
const NOMES_NO_BOTAO = 2

export interface SeletorMultiploAzureDevopsProps {
  rotulo: string
  textoTodos: string
  opcoes: OpcaoFiltro[]
  selecionados: string[]
  formatar?: (valor: string) => string
  onMudar: (selecionados: string[]) => void
}

function resumirSelecao(
  selecionados: string[],
  textoTodos: string,
  formatar: (valor: string) => string
): string {
  if (selecionados.length === 0) return textoTodos
  if (selecionados.length <= NOMES_NO_BOTAO) return selecionados.map(formatar).join(', ')
  return `${selecionados.length} selecionados`
}

export const SeletorMultiploAzureDevops = memo(function SeletorMultiploAzureDevops({
  rotulo,
  textoTodos,
  opcoes,
  selecionados,
  formatar = (valor) => valor,
  onMudar,
}: SeletorMultiploAzureDevopsProps) {
  const [busca, setBusca] = useState('')
  const termo = normalizarTextoBusca(busca.trim())
  const visiveis =
    termo === ''
      ? opcoes
      : opcoes.filter((opcao) => normalizarTextoBusca(formatar(opcao.valor)).includes(termo))
  const ativo = selecionados.length > 0
  const vazio = opcoes.length === 0

  function alternar(valor: string) {
    onMudar(
      selecionados.includes(valor)
        ? selecionados.filter((atual) => atual !== valor)
        : [...selecionados, valor]
    )
  }

  return (
    <VStack align="stretch" gap={1} minW={0}>
      <Text fontSize="2xs" fontWeight="semibold" color="fg.subtle" textTransform="uppercase">
        {rotulo}
      </Text>
      <Popover.Root
        positioning={{ placement: 'bottom-start', sameWidth: true }}
        lazyMount
        unmountOnExit
        onOpenChange={({ open }) => {
          if (!open) setBusca('')
        }}
      >
        <Popover.Trigger asChild>
          <Button
            size="sm"
            variant="outline"
            justifyContent="space-between"
            fontWeight="normal"
            fontSize="xs"
            bg="bg.muted"
            borderRadius="8px"
            borderColor={ativo ? 'cirqueira.blue.500' : 'border.subtle'}
            color={ativo ? 'fg' : 'fg.muted'}
            disabled={vazio}
            minW={0}
          >
            <Text as="span" truncate>
              {vazio
                ? 'Nenhum valor nos itens'
                : resumirSelecao(selecionados, textoTodos, formatar)}
            </Text>
            <HStack as="span" gap={1} flexShrink={0}>
              {ativo && (
                <Badge size="xs" colorPalette="blue" variant="solid" borderRadius="full">
                  {selecionados.length}
                </Badge>
              )}
              <ChevronDown size={14} />
            </HStack>
          </Button>
        </Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Content minW="240px" borderRadius="lg" bg="bg.panel">
              <Popover.Body p={2}>
                <VStack align="stretch" gap={2}>
                  {opcoes.length >= MINIMO_OPCOES_COM_BUSCA && (
                    <HStack
                      gap={2}
                      px={2}
                      bg="bg.muted"
                      borderRadius="6px"
                      color="fg.subtle"
                      borderWidth="1px"
                      borderColor="border.subtle"
                    >
                      <Search size={13} />
                      <Input
                        size="xs"
                        border="none"
                        px={0}
                        placeholder={`Procurar ${rotulo.toLowerCase()}`}
                        value={busca}
                        onChange={(evento) => setBusca(evento.target.value)}
                        aria-label={`Procurar ${rotulo.toLowerCase()}`}
                      />
                    </HStack>
                  )}
                  <HStack justify="space-between" px={1}>
                    <Button
                      size="2xs"
                      variant="ghost"
                      color="fg.muted"
                      onClick={() =>
                        onMudar([
                          ...new Set([...selecionados, ...visiveis.map((opcao) => opcao.valor)]),
                        ])
                      }
                    >
                      Marcar {termo === '' ? 'todos' : 'os encontrados'}
                    </Button>
                    <Button
                      size="2xs"
                      variant="ghost"
                      color="fg.muted"
                      disabled={!ativo}
                      onClick={() => onMudar([])}
                    >
                      Limpar
                    </Button>
                  </HStack>
                  <Box maxH="260px" overflowY="auto">
                    {visiveis.length === 0 && (
                      <Text fontSize="xs" color="fg.subtle" px={2} py={3} textAlign="center">
                        Nada encontrado
                      </Text>
                    )}
                    {visiveis.map((opcao) => (
                      <Checkbox.Root
                        key={opcao.valor}
                        size="sm"
                        colorPalette="blue"
                        w="full"
                        px={2}
                        py={1.5}
                        borderRadius="6px"
                        _hover={{ bg: 'bg.muted' }}
                        checked={selecionados.includes(opcao.valor)}
                        onCheckedChange={() => alternar(opcao.valor)}
                      >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                        <Checkbox.Label flex={1} minW={0} fontSize="xs" fontWeight="normal">
                          <HStack as="span" justify="space-between" gap={2}>
                            <Text as="span" truncate>
                              {formatar(opcao.valor)}
                            </Text>
                            <Text as="span" color="fg.subtle" flexShrink={0}>
                              {opcao.total}
                            </Text>
                          </HStack>
                        </Checkbox.Label>
                      </Checkbox.Root>
                    ))}
                  </Box>
                </VStack>
              </Popover.Body>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </VStack>
  )
})
