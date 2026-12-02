import { Box, Button, IconButton, Menu, Portal, Text, VStack } from '@chakra-ui/react'
import { Braces, ClipboardCopy, Copy, FileText, List, Sheet, Type } from 'lucide-react'
import { type ReactNode, memo } from 'react'
import { type FormatoCopia, OPCOES_FORMATO_COPIA } from '../utils'

const ICONES_FORMATO: Record<FormatoCopia, ReactNode> = {
  markdown: <FileText size={14} />,
  texto: <Type size={14} />,
  json: <Braces size={14} />,
  tabela: <Sheet size={14} />,
  lista: <List size={14} />,
}

export interface MenuCopiarAzureDevopsProps {
  variante: 'botao' | 'icone'
  rotulo: string
  descricao: string
  desabilitado?: boolean
  onCopiar: (formato: FormatoCopia) => void
}

export const MenuCopiarAzureDevops = memo(function MenuCopiarAzureDevops({
  variante,
  rotulo,
  descricao,
  desabilitado = false,
  onCopiar,
}: MenuCopiarAzureDevopsProps) {
  return (
    <Box display="inline-flex" flexShrink={0} onClick={(evento) => evento.stopPropagation()}>
      <Menu.Root positioning={{ placement: 'bottom-end' }} lazyMount unmountOnExit>
        <Menu.Trigger asChild>
          {variante === 'icone' ? (
            <IconButton
              aria-label={rotulo}
              title={rotulo}
              size="2xs"
              variant="ghost"
              color="fg.subtle"
              opacity={0.35}
              _groupHover={{ opacity: 1 }}
              _focusVisible={{ opacity: 1 }}
              _expanded={{ opacity: 1, color: 'cirqueira.blue.400' }}
              _hover={{ color: 'cirqueira.blue.400' }}
            >
              <Copy size={13} />
            </IconButton>
          ) : (
            <Button size="xs" variant="outline" borderRadius="full" disabled={desabilitado}>
              <ClipboardCopy size={13} />
              {rotulo}
            </Button>
          )}
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="260px" p={1.5} borderRadius="lg" bg="bg.panel">
              <Text fontSize="2xs" color="fg.subtle" px={2} py={1}>
                {descricao}
              </Text>
              {OPCOES_FORMATO_COPIA.map((opcao) => (
                <Menu.Item
                  key={opcao.formato}
                  value={opcao.formato}
                  alignItems="flex-start"
                  py={1.5}
                  onClick={() => onCopiar(opcao.formato)}
                >
                  <Box pt={0.5} color="fg.muted">
                    {ICONES_FORMATO[opcao.formato]}
                  </Box>
                  <VStack align="start" gap={0}>
                    <Text fontSize="sm">{opcao.rotulo}</Text>
                    <Text fontSize="2xs" color="fg.subtle">
                      {opcao.detalhe}
                    </Text>
                  </VStack>
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
})
