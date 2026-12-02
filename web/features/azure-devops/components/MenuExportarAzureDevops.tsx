import { Button, Menu, Portal, Text } from '@chakra-ui/react'
import { ClipboardCopy, Download, FileJson, FileSpreadsheet, FileText } from 'lucide-react'
import { memo } from 'react'
import type { FormatoExportacao } from '../utils'

export interface MenuExportarAzureDevopsProps {
  total: number
  onExportar: (formato: FormatoExportacao) => void
  onCopiarLista: () => void
}

export const MenuExportarAzureDevops = memo(function MenuExportarAzureDevops({
  total,
  onExportar,
  onCopiarLista,
}: MenuExportarAzureDevopsProps) {
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button size="xs" variant="outline" borderRadius="full" disabled={total === 0}>
          <Download size={13} />
          Exportar
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="240px" p={1.5} borderRadius="lg" bg="bg.panel">
            <Text fontSize="2xs" color="fg.subtle" px={2} py={1}>
              {total === 1 ? '1 item' : `${total} itens`} (respeita os filtros)
            </Text>
            <Menu.Item value="csv" onClick={() => onExportar('csv')}>
              <FileSpreadsheet size={14} />
              Planilha (CSV, abre no Excel)
            </Menu.Item>
            <Menu.Item value="markdown" onClick={() => onExportar('markdown')}>
              <FileText size={14} />
              Markdown com descrições
            </Menu.Item>
            <Menu.Item value="json" onClick={() => onExportar('json')}>
              <FileJson size={14} />
              JSON
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="copiar" onClick={onCopiarLista}>
              <ClipboardCopy size={14} />
              Copiar como lista com links
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
})
