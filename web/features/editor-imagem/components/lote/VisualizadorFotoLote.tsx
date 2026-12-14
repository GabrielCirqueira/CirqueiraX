import { doInputDataHora, paraInputDataHora } from '@/features/upload-manual/utils/dataCaptura'
import { useUpdateEffect } from '@/shared/hooks'
import {
  Box,
  Button,
  HStack,
  IconButton,
  Image,
  Input,
  Menu,
  Portal,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eraser,
  History,
  LayoutGrid,
} from 'lucide-react'
import { memo, useRef, useState } from 'react'
import type { AjustesImagem, FotoLote } from '../../types'
import { AJUSTES_PADRAO_IMAGEM, temAjustesAtivos } from '../../utils/ajustesImagem'
import { rotuloFonteData } from '../../utils/loteImagens'
import {
  type FonteComTamanho,
  desenharFotoAjustada,
  liberarCanvas,
} from '../../utils/processamentoImagem'
import { DialogoLimpeza } from './DialogoLimpeza'

export interface VisualizadorFotoLoteProps {
  foto: FotoLote
  fotos: FotoLote[]
  fonte: FonteComTamanho | null
  ajustesExibidos: AjustesImagem
  comparando: boolean
  totalSelecionadas: number
  onVoltar: () => void
  onFocar: (id: string) => void
  onVizinha: (passo: number) => void
  onCopiarAjustes: (destino: 'todas' | 'selecionadas') => void
  onDefinirData: (id: string, data: string) => void
  onRestaurarData: (id: string) => void
  onLimpar: (id: string, arquivo: File) => void
  onRestaurarArquivo: (id: string) => void
}

export const VisualizadorFotoLote = memo(function VisualizadorFotoLote({
  foto,
  fotos,
  fonte,
  ajustesExibidos,
  comparando,
  totalSelecionadas,
  onVoltar,
  onFocar,
  onVizinha,
  onCopiarAjustes,
  onDefinirData,
  onRestaurarData,
  onLimpar,
  onRestaurarArquivo,
}: VisualizadorFotoLoteProps) {
  const [limpando, setLimpando] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const quadroRef = useRef<number | null>(null)
  const indice = fotos.findIndex((item) => item.id === foto.id)
  const ajustesDesenho = comparando ? AJUSTES_PADRAO_IMAGEM : ajustesExibidos

  function desenhar() {
    quadroRef.current = null
    const canvas = canvasRef.current
    if (!canvas || !fonte) return
    const resultado = desenharFotoAjustada(fonte, ajustesDesenho, { rapido: true })
    canvas.width = resultado.width
    canvas.height = resultado.height
    canvas.getContext('2d')?.drawImage(resultado, 0, 0)
    liberarCanvas(resultado)
  }

  function agendar() {
    if (quadroRef.current !== null) return
    quadroRef.current = requestAnimationFrame(desenhar)
  }

  useUpdateEffect(agendar, [fonte, ajustesDesenho])

  function registrarCanvas(canvas: HTMLCanvasElement | null) {
    canvasRef.current = canvas
    if (canvas) agendar()
  }

  return (
    <VStack gap={0} alignItems="stretch" h="full" minH={0}>
      <HStack
        gap={2}
        px={3}
        py={2}
        borderBottomWidth="1px"
        borderColor="border.subtle"
        bg="bg.panel"
        flexWrap="wrap"
      >
        <Button size="sm" variant="ghost" borderRadius="lg" onClick={onVoltar}>
          <LayoutGrid size={15} />
          Todas as fotos
        </Button>
        <HStack gap={0.5}>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Foto anterior"
            title="Foto anterior (←)"
            onClick={() => onVizinha(-1)}
          >
            <ChevronLeft size={16} />
          </IconButton>
          <Text fontSize="xs" color="fg.muted" fontFamily="mono" minW="64px" textAlign="center">
            {indice + 1} / {fotos.length}
          </Text>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Próxima foto"
            title="Próxima foto (→)"
            onClick={() => onVizinha(1)}
          >
            <ChevronRight size={16} />
          </IconButton>
        </HStack>
        <Text fontSize="sm" fontWeight="medium" truncate flex="1" minW="120px" title={foto.nome}>
          {foto.nome}
        </Text>
        <HStack gap={1.5} title={`Origem da data: ${rotuloFonteData(foto.fonteData)}`}>
          <Input
            type="datetime-local"
            size="xs"
            w="190px"
            borderRadius="md"
            aria-label="Data e hora da foto"
            value={paraInputDataHora(foto.dataCaptura)}
            onChange={(evento) => {
              const data = doInputDataHora(evento.target.value)
              if (data) onDefinirData(foto.id, data)
            }}
          />
          {foto.fonteData === 'manual' && (
            <IconButton
              size="xs"
              variant="ghost"
              aria-label="Voltar para a data de origem"
              title={`Voltar para a data de origem (${rotuloFonteData(foto.fonteDataOriginal)})`}
              onClick={() => onRestaurarData(foto.id)}
            >
              <History size={14} />
            </IconButton>
          )}
        </HStack>
        <Button size="sm" variant="outline" borderRadius="lg" onClick={() => setLimpando(true)}>
          <Eraser size={14} />
          Limpar manchas
        </Button>
        {foto.arquivoOriginal && (
          <Button size="sm" variant="ghost" onClick={() => onRestaurarArquivo(foto.id)}>
            Desfazer limpeza
          </Button>
        )}
        {limpando && (
          <DialogoLimpeza
            foto={foto}
            onFechar={() => setLimpando(false)}
            onSalvar={(arquivo) => onLimpar(foto.id, arquivo)}
          />
        )}
        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <Button
              size="sm"
              variant="outline"
              borderRadius="lg"
              disabled={!temAjustesAtivos(foto.ajustes) || fotos.length < 2}
            >
              <Copy size={14} />
              Copiar ajustes
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content minW="230px">
                <Menu.Item value="todas" onClick={() => onCopiarAjustes('todas')}>
                  Para todas as fotos ({fotos.length})
                </Menu.Item>
                <Menu.Item
                  value="selecionadas"
                  disabled={totalSelecionadas === 0}
                  onClick={() => onCopiarAjustes('selecionadas')}
                >
                  Para as selecionadas ({totalSelecionadas})
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>

      <Box
        flex="1"
        minH={{ base: '55vh', lg: 0 }}
        position="relative"
        bg="bg.canvas"
        p={{ base: 2, md: 4 }}
      >
        {fonte ? (
          <Box
            as="canvas"
            ref={registrarCanvas}
            position="absolute"
            inset={{ base: 2, md: 4 }}
            m="auto"
            maxW={{ base: 'calc(100% - 16px)', md: 'calc(100% - 32px)' }}
            maxH={{ base: 'calc(100% - 16px)', md: 'calc(100% - 32px)' }}
            w="auto"
            h="auto"
            objectFit="contain"
            borderRadius="md"
            boxShadow="lg"
          />
        ) : (
          <VStack h="full" justify="center" color="fg.subtle" gap={2}>
            <Spinner size="md" />
            <Text fontSize="xs">Abrindo a foto…</Text>
          </VStack>
        )}
        {comparando && (
          <Text
            position="absolute"
            top={3}
            left="50%"
            transform="translateX(-50%)"
            fontSize="xs"
            px={2.5}
            py={1}
            borderRadius="full"
            bg="cirqueira.grey.950/70"
            color="cirqueira.grey.50"
          >
            Original
          </Text>
        )}
      </Box>

      <HStack
        gap={1.5}
        px={3}
        py={2}
        overflowX="auto"
        borderTopWidth="1px"
        borderColor="border.subtle"
        bg="bg.panel"
        flexShrink={0}
      >
        <IconButton
          size="xs"
          variant="ghost"
          aria-label="Voltar para a grade"
          onClick={onVoltar}
          flexShrink={0}
        >
          <ArrowLeft size={14} />
        </IconButton>
        {fotos.map((item) => (
          <Box
            key={item.id}
            as="button"
            flexShrink={0}
            w="64px"
            h="48px"
            borderRadius="md"
            overflow="hidden"
            borderWidth="2px"
            borderColor={item.id === foto.id ? 'cirqueira.brand.500' : 'transparent'}
            bg="bg.muted"
            opacity={item.situacao === 'pronta' ? 1 : 0.5}
            cursor="pointer"
            title={item.nome}
            onClick={() => item.situacao === 'pronta' && onFocar(item.id)}
          >
            {item.miniaturaUrl && (
              <Image
                src={item.miniaturaUrl}
                alt=""
                w="full"
                h="full"
                objectFit="cover"
                loading="lazy"
              />
            )}
          </Box>
        ))}
      </HStack>
    </VStack>
  )
})
