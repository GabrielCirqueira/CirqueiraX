import { formatarDataExibicao } from '@/features/upload-manual/utils/dataCaptura'
import { Badge, Box, Checkbox, HStack, Image, Spinner, Text, VStack } from '@chakra-ui/react'
import { CalendarClock, ImageOff, SlidersHorizontal } from 'lucide-react'
import { type MouseEvent, memo } from 'react'
import type { FotoLote } from '../../types'
import { contarAjustesAtivos } from '../../utils/ajustesImagem'
import { rotuloFonteData } from '../../utils/loteImagens'

export interface CartaoFotoLoteProps {
  foto: FotoLote
  selecionada: boolean
  comparando: boolean
  onAbrir: (id: string) => void
  onAlternarSelecao: (id: string, intervalo: boolean) => void
}

export const CartaoFotoLote = memo(function CartaoFotoLote({
  foto,
  selecionada,
  comparando,
  onAbrir,
  onAlternarSelecao,
}: CartaoFotoLoteProps) {
  const totalAjustes = contarAjustesAtivos(foto.ajustes)
  const imagem = comparando ? foto.miniaturaBaseUrl : foto.miniaturaUrl
  const dataManual = foto.fonteData === 'manual'

  function clicar(evento: MouseEvent) {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
      onAlternarSelecao(foto.id, evento.shiftKey)
      return
    }
    if (foto.situacao === 'pronta') onAbrir(foto.id)
  }

  return (
    <VStack
      gap={0}
      alignItems="stretch"
      borderRadius="xl"
      overflow="hidden"
      borderWidth="2px"
      borderColor={selecionada ? 'cirqueira.brand.500' : 'transparent'}
      bg="bg.panel"
      boxShadow="sm"
      css={{ contentVisibility: 'auto', containIntrinsicSize: '220px' }}
    >
      <Box
        position="relative"
        aspectRatio="4 / 3"
        bg="bg.muted"
        cursor={foto.situacao === 'pronta' ? 'zoom-in' : 'default'}
        onClick={clicar}
        title={foto.situacao === 'pronta' ? 'Abrir para ajustar só esta foto' : undefined}
      >
        {imagem && (
          <Image
            src={imagem}
            alt={foto.nome}
            position="absolute"
            inset={0}
            w="full"
            h="full"
            objectFit="contain"
            loading="lazy"
            draggable={false}
          />
        )}
        {foto.situacao === 'carregando' && (
          <VStack position="absolute" inset={0} justify="center" color="fg.subtle">
            <Spinner size="sm" />
          </VStack>
        )}
        {foto.situacao === 'erro' && (
          <VStack position="absolute" inset={0} justify="center" gap={1.5} px={3} color="fg.error">
            <ImageOff size={20} />
            <Text fontSize="10px" textAlign="center" lineHeight="1.3">
              {foto.erro}
            </Text>
          </VStack>
        )}
        <Box
          position="absolute"
          top={1.5}
          left={1.5}
          p={1}
          borderRadius="md"
          bg="cirqueira.grey.950/55"
          onClick={(evento) => evento.stopPropagation()}
        >
          <Checkbox.Root
            size="sm"
            colorPalette="brand"
            checked={selecionada}
            aria-label={`Selecionar ${foto.nome}`}
            onClick={(evento) => {
              evento.preventDefault()
              onAlternarSelecao(foto.id, evento.shiftKey)
            }}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control borderColor="cirqueira.grey.50" />
          </Checkbox.Root>
        </Box>
        {totalAjustes > 0 && (
          <Badge
            position="absolute"
            top={1.5}
            right={1.5}
            size="xs"
            variant="solid"
            colorPalette="brand"
            borderRadius="md"
            title={`${totalAjustes} ajustes nesta foto`}
          >
            <SlidersHorizontal size={10} />
            {totalAjustes}
          </Badge>
        )}
      </Box>
      <VStack gap={0.5} alignItems="stretch" px={2} py={1.5}>
        <Text fontSize="xs" fontWeight="medium" truncate title={foto.nome}>
          {foto.nome}
        </Text>
        <HStack
          gap={1}
          fontSize="10px"
          color={dataManual ? 'cirqueira.brand.400' : 'fg.subtle'}
          title={`Origem: ${rotuloFonteData(foto.fonteData)}`}
        >
          <CalendarClock size={11} />
          <Text>{formatarDataExibicao(foto.dataCaptura)}</Text>
        </HStack>
      </VStack>
    </VStack>
  )
})
