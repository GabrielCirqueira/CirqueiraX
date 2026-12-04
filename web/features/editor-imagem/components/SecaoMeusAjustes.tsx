import {
  Box,
  Button,
  HStack,
  IconButton,
  Image,
  Input,
  Menu,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Bookmark, BookmarkPlus, Check, MoreVertical, Pencil, Save, Trash2, X } from 'lucide-react'
import { type FormEvent, memo, useMemo, useState } from 'react'
import { usePresetsAjuste } from '../hooks/usePresetsAjuste'
import type { AjustesImagem, FonteMiniaturaAjustes, PresetAjusteImagem } from '../types'
import { ajustesIguais, contarAjustesAtivos, temAjustesAtivos } from '../utils/ajustesImagem'
import { gerarAmostraAjustes, obterAmostraPadrao } from '../utils/processamentoImagem'

const LADO_MINIATURA_PRESET = 96
const TAMANHO_MAXIMO_NOME = 80

type Edicao = { tipo: 'novo' } | { tipo: 'renomear'; preset: PresetAjusteImagem }

export interface SecaoMeusAjustesProps {
  ajustes: AjustesImagem
  fonteMiniatura: FonteMiniaturaAjustes | null
  onAplicar: (ajustes: AjustesImagem) => void
}

export const SecaoMeusAjustes = memo(function SecaoMeusAjustes({
  ajustes,
  fonteMiniatura,
  onAplicar,
}: SecaoMeusAjustesProps) {
  const { presets, carregando, criar, atualizar, apagar } = usePresetsAjuste()
  const [edicao, setEdicao] = useState<Edicao | null>(null)
  const [nome, setNome] = useState('')
  const algumAjuste = temAjustesAtivos(ajustes)

  const miniaturas = useMemo(() => {
    const fonte = fonteMiniatura ?? obterAmostraPadrao()
    return new Map(
      presets.map((preset) => [
        preset.uuid,
        gerarAmostraAjustes(fonte, preset.ajustes, LADO_MINIATURA_PRESET),
      ])
    )
  }, [presets, fonteMiniatura])

  function abrir(novaEdicao: Edicao) {
    setEdicao(novaEdicao)
    setNome(novaEdicao.tipo === 'renomear' ? novaEdicao.preset.nome : '')
  }

  function confirmar(evento: FormEvent) {
    evento.preventDefault()
    const nomeLimpo = nome.trim()
    if (!nomeLimpo || !edicao) return
    if (edicao.tipo === 'novo') {
      criar.mutate({ nome: nomeLimpo, ajustes }, { onSuccess: () => setEdicao(null) })
      return
    }
    atualizar.mutate(
      { uuid: edicao.preset.uuid, entrada: { nome: nomeLimpo, ajustes: edicao.preset.ajustes } },
      { onSuccess: () => setEdicao(null) }
    )
  }

  return (
    <VStack gap={3} alignItems="stretch">
      <HStack justify="space-between">
        <Text fontSize="2xs" fontWeight="semibold" color="fg.subtle" textTransform="uppercase">
          Meus ajustes
        </Text>
        <Button
          size="2xs"
          variant="ghost"
          colorPalette="brand"
          borderRadius="md"
          disabled={!algumAjuste || edicao !== null}
          title={
            algumAjuste ? 'Guardar os ajustes atuais para usar depois' : 'Faça algum ajuste antes'
          }
          onClick={() => abrir({ tipo: 'novo' })}
        >
          <BookmarkPlus size={13} />
          Salvar atuais
        </Button>
      </HStack>

      {edicao && (
        <HStack as="form" gap={1.5} onSubmit={confirmar}>
          <Input
            size="xs"
            borderRadius="md"
            autoFocus
            maxLength={TAMANHO_MAXIMO_NOME}
            placeholder={edicao.tipo === 'novo' ? 'Nome (ex.: Praia, Fotos da festa)' : 'Novo nome'}
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === 'Escape') setEdicao(null)
            }}
          />
          <IconButton
            type="submit"
            size="xs"
            colorPalette="brand"
            aria-label="Confirmar"
            loading={criar.isPending || atualizar.isPending}
            disabled={!nome.trim()}
          >
            <Check size={14} />
          </IconButton>
          <IconButton
            size="xs"
            variant="ghost"
            aria-label="Cancelar"
            onClick={() => setEdicao(null)}
          >
            <X size={14} />
          </IconButton>
        </HStack>
      )}

      {!carregando && presets.length === 0 && !edicao && (
        <HStack
          gap={2}
          p={2.5}
          borderRadius="lg"
          borderWidth="1px"
          borderStyle="dashed"
          borderColor="border.subtle"
        >
          <Bookmark size={13} />
          <Text fontSize="11px" color="fg.muted" lineHeight="1.4">
            Ajuste uma foto e toque em “Salvar atuais” para reaproveitar a mesma configuração em
            outras fotos.
          </Text>
        </HStack>
      )}

      {presets.length > 0 && (
        <VStack gap={1} alignItems="stretch" maxH="236px" overflowY="auto">
          {presets.map((preset) => {
            const ativo = ajustesIguais(preset.ajustes, ajustes)
            const miniatura = miniaturas.get(preset.uuid)
            return (
              <HStack
                key={preset.uuid}
                gap={2}
                p={1}
                pr={0.5}
                borderRadius="lg"
                borderWidth="1px"
                borderColor={ativo ? 'cirqueira.brand.500' : 'border.subtle'}
                bg={ativo ? 'cirqueira.brand.500/8' : 'bg.canvas'}
              >
                <HStack
                  as="button"
                  flex="1"
                  minW={0}
                  gap={2.5}
                  textAlign="left"
                  cursor="pointer"
                  title={`Aplicar "${preset.nome}"`}
                  onClick={() => onAplicar(preset.ajustes)}
                >
                  <Box
                    w="44px"
                    h="32px"
                    borderRadius="md"
                    overflow="hidden"
                    bg="bg.muted"
                    flexShrink={0}
                  >
                    {miniatura && (
                      <Image src={miniatura} alt="" w="full" h="full" objectFit="cover" />
                    )}
                  </Box>
                  <VStack gap={0} alignItems="start" minW={0}>
                    <Text fontSize="xs" fontWeight="medium" truncate maxW="full">
                      {preset.nome}
                    </Text>
                    <Text fontSize="10px" color="fg.subtle">
                      {contarAjustesAtivos(preset.ajustes)} ajustes
                    </Text>
                  </VStack>
                </HStack>
                <Menu.Root positioning={{ placement: 'bottom-end' }}>
                  <Menu.Trigger asChild>
                    <IconButton size="2xs" variant="ghost" aria-label={`Opções de ${preset.nome}`}>
                      <MoreVertical size={13} />
                    </IconButton>
                  </Menu.Trigger>
                  <Portal>
                    <Menu.Positioner>
                      <Menu.Content minW="220px">
                        <Menu.Item
                          value="sobrescrever"
                          disabled={!algumAjuste || ativo}
                          onClick={() =>
                            atualizar.mutate({
                              uuid: preset.uuid,
                              entrada: { nome: preset.nome, ajustes },
                            })
                          }
                        >
                          <Save size={14} />
                          Trocar pelos ajustes atuais
                        </Menu.Item>
                        <Menu.Item
                          value="renomear"
                          onClick={() => abrir({ tipo: 'renomear', preset })}
                        >
                          <Pencil size={14} />
                          Renomear
                        </Menu.Item>
                        <Menu.Item
                          value="apagar"
                          color="fg.error"
                          onClick={() => apagar.mutate(preset.uuid)}
                        >
                          <Trash2 size={14} />
                          Apagar
                        </Menu.Item>
                      </Menu.Content>
                    </Menu.Positioner>
                  </Portal>
                </Menu.Root>
              </HStack>
            )
          })}
        </VStack>
      )}
    </VStack>
  )
})
