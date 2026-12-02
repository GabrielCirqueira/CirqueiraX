import { Box, Button, Dialog, HStack, Portal, Text } from '@chakra-ui/react'
import { AlertTriangle } from 'lucide-react'
import { memo } from 'react'

export interface ModalDesconectarAzureDevopsProps {
  aberto: boolean
  carregando: boolean
  onConfirmar: () => void
  onFechar: () => void
}

export const ModalDesconectarAzureDevops = memo(function ModalDesconectarAzureDevops({
  aberto,
  carregando,
  onConfirmar,
  onFechar,
}: ModalDesconectarAzureDevopsProps) {
  return (
    <Dialog.Root
      open={aberto}
      onOpenChange={(detalhes) => !detalhes.open && onFechar()}
      role="alertdialog"
    >
      <Portal>
        <Dialog.Backdrop backdropFilter="blur(4px)" />
        <Dialog.Positioner px={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="10px"
            p={6}
            maxW="md"
            w="full"
          >
            <Dialog.Header p={0} mb={4}>
              <HStack gap={3}>
                <Box p={2} borderRadius="full" bg="cirqueira.red.500/15" color="cirqueira.red.400">
                  <AlertTriangle size={20} />
                </Box>
                <Dialog.Title fontSize="lg" fontWeight="bold">
                  Desconectar o Azure DevOps?
                </Dialog.Title>
              </HStack>
            </Dialog.Header>
            <Dialog.Body p={0}>
              <Text fontSize="sm" color="fg.muted">
                O token guardado no servidor é apagado. Para buscar itens de novo, você vai precisar
                colar um token outra vez. Se não for mais usar, revogue o token também no Azure
                DevOps.
              </Text>
            </Dialog.Body>
            <Dialog.Footer p={0} mt={6} gap={3}>
              <Button variant="ghost" borderRadius="full" onClick={onFechar} disabled={carregando}>
                Cancelar
              </Button>
              <Button
                borderRadius="full"
                colorPalette="red"
                onClick={onConfirmar}
                loading={carregando}
              >
                Desconectar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
