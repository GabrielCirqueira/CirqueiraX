import { Button, Menu, Portal, Text } from '@chakra-ui/react'
import { Bookmark, ChevronDown, RotateCcw, Sparkles, Wand2 } from 'lucide-react'
import { memo } from 'react'
import { usePresetsAjuste } from '../../hooks/usePresetsAjuste'
import type { AjustesImagem } from '../../types'
import { AJUSTES_PADRAO_IMAGEM, ESTILOS_IMAGEM, ajustesDoEstilo } from '../../utils/ajustesImagem'

const ID_ESTILO_ORIGINAL = 'original'

export interface MenuAplicarAjustesLoteProps {
  rotuloAlvo: string
  desabilitado: boolean
  onAplicar: (ajustes: Partial<AjustesImagem>) => void
}

export const MenuAplicarAjustesLote = memo(function MenuAplicarAjustesLote({
  rotuloAlvo,
  desabilitado,
  onAplicar,
}: MenuAplicarAjustesLoteProps) {
  const { presets } = usePresetsAjuste()

  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" colorPalette="brand" borderRadius="lg" disabled={desabilitado}>
          <Wand2 size={15} />
          Aplicar ajustes
          <ChevronDown size={14} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="250px" maxH="420px" overflowY="auto">
            <Text px={2} pt={1} pb={1.5} fontSize="11px" color="fg.subtle">
              Vale para {rotuloAlvo}
            </Text>
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>Meus ajustes</Menu.ItemGroupLabel>
              {presets.length === 0 && (
                <Text px={2} py={1.5} fontSize="xs" color="fg.subtle">
                  Nenhum salvo ainda. Salve na aba ao lado, em “Meus ajustes”.
                </Text>
              )}
              {presets.map((preset) => (
                <Menu.Item
                  key={preset.uuid}
                  value={`preset-${preset.uuid}`}
                  onClick={() => onAplicar(preset.ajustes)}
                >
                  <Bookmark size={14} />
                  {preset.nome}
                </Menu.Item>
              ))}
            </Menu.ItemGroup>
            <Menu.Separator />
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>Estilos prontos</Menu.ItemGroupLabel>
              {ESTILOS_IMAGEM.filter((estilo) => estilo.id !== ID_ESTILO_ORIGINAL).map((estilo) => (
                <Menu.Item
                  key={estilo.id}
                  value={`estilo-${estilo.id}`}
                  onClick={() => onAplicar(ajustesDoEstilo(estilo))}
                >
                  <Sparkles size={14} />
                  {estilo.rotulo}
                </Menu.Item>
              ))}
            </Menu.ItemGroup>
            <Menu.Separator />
            <Menu.Item value="original" onClick={() => onAplicar(AJUSTES_PADRAO_IMAGEM)}>
              <RotateCcw size={14} />
              Tirar todos os ajustes
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
})
