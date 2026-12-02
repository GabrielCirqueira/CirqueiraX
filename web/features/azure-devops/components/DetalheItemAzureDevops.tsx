import { formatarData } from '@/shared/utils'
import { Box, Button, Grid, HStack, IconButton, Link, Text, VStack } from '@chakra-ui/react'
import { ChevronRight, Copy, ExternalLink, X } from 'lucide-react'
import { type ReactNode, memo } from 'react'
import type { ItemAzureDevops } from '../types'
import { type FormatoCopia, formatarHoras, formatarPontos } from '../utils'
import { MenuCopiarAzureDevops } from './MenuCopiarAzureDevops'
import { SeloEstado, SeloTipo, animacaoEntrar } from './PecasAzureDevops'

export interface DetalheItemAzureDevopsProps {
  item: ItemAzureDevops
  caminho: ItemAzureDevops[]
  filhos: ItemAzureDevops[]
  onSelecionar: (id: number) => void
  onFechar: () => void
  onCopiar: (texto: string, descricao: string) => void
  onCopiarComFilhos: (formato: FormatoCopia) => void
}

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <VStack align="start" gap={0} minW={0}>
      <Text fontSize="2xs" color="fg.subtle" textTransform="uppercase" fontWeight="semibold">
        {rotulo}
      </Text>
      <Text fontSize="xs" color="fg" truncate maxW="full">
        {children}
      </Text>
    </VStack>
  )
}

function BlocoTexto({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <VStack align="stretch" gap={1.5}>
      <Text fontSize="2xs" color="fg.subtle" textTransform="uppercase" fontWeight="semibold">
        {titulo}
      </Text>
      <Text
        fontSize="sm"
        color="fg"
        whiteSpace="pre-wrap"
        wordBreak="break-word"
        lineHeight="1.6"
        p={3}
        bg="bg.subtle"
        borderRadius="8px"
      >
        {texto}
      </Text>
    </VStack>
  )
}

export const DetalheItemAzureDevops = memo(function DetalheItemAzureDevops({
  item,
  caminho,
  filhos,
  onSelecionar,
  onFechar,
  onCopiar,
  onCopiarComFilhos,
}: DetalheItemAzureDevopsProps) {
  return (
    <VStack
      key={item.id}
      align="stretch"
      gap={4}
      p={4}
      bg="bg.panel"
      borderRadius="10px"
      borderWidth="1px"
      borderColor="border.subtle"
      position={{ lg: 'sticky' }}
      top={{ lg: 4 }}
      maxH={{ lg: 'calc(100vh - 120px)' }}
      overflowY="auto"
      animation={`${animacaoEntrar} 0.25s ease-out`}
    >
      <HStack justify="space-between" align="start" gap={2}>
        <HStack gap={1} flexWrap="wrap" minW={0}>
          {caminho.map((pai) => (
            <HStack key={pai.id} gap={1}>
              <Box
                as="button"
                onClick={() => onSelecionar(pai.id)}
                fontSize="2xs"
                color="fg.muted"
                _hover={{ color: 'cirqueira.blue.400' }}
                title={pai.titulo}
              >
                {pai.tipo} #{pai.id}
              </Box>
              <ChevronRight size={10} />
            </HStack>
          ))}
        </HStack>
        <IconButton aria-label="Fechar detalhes" size="2xs" variant="ghost" onClick={onFechar}>
          <X size={14} />
        </IconButton>
      </HStack>

      <VStack align="stretch" gap={2}>
        <HStack gap={2} flexWrap="wrap">
          <SeloTipo tipo={item.tipo} />
          <Text fontSize="xs" color="fg.subtle" fontFamily="mono">
            #{item.id}
          </Text>
          <SeloEstado estado={item.estado} />
        </HStack>
        <Text fontSize="lg" fontWeight="bold" color="fg" lineHeight="1.3">
          {item.titulo}
        </Text>
      </VStack>

      <HStack gap={2} flexWrap="wrap">
        <Button asChild size="xs" colorPalette="blue" borderRadius="full">
          <Link href={item.link} target="_blank" rel="noreferrer">
            <ExternalLink size={13} />
            Abrir no Azure
          </Link>
        </Button>
        <Button
          size="xs"
          variant="outline"
          borderRadius="full"
          onClick={() => onCopiar(item.link, `Link do #${item.id} copiado.`)}
        >
          <Copy size={13} />
          Link
        </Button>
        <Button
          size="xs"
          variant="outline"
          borderRadius="full"
          onClick={() => onCopiar(`#${item.id} ${item.titulo}`, 'Número e título copiados.')}
        >
          <Copy size={13} />
          #ID e título
        </Button>
        <MenuCopiarAzureDevops
          variante="botao"
          rotulo={item.totalFilhos > 0 ? 'Copiar com filhos' : 'Copiar item'}
          descricao={
            item.totalFilhos > 0
              ? `#${item.id} e todos os itens abaixo dele`
              : `#${item.id} com todos os campos`
          }
          onCopiar={onCopiarComFilhos}
        />
      </HStack>

      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap={3}>
        <Campo rotulo="Responsável">{item.responsavel?.nome ?? 'Ninguém'}</Campo>
        <Campo rotulo="Sprint">{item.sprint ?? 'Sem sprint'}</Campo>
        <Campo rotulo="Área">{item.area ?? '—'}</Campo>
        <Campo rotulo="Prioridade">{item.prioridade ?? '—'}</Campo>
        <Campo rotulo="Esforço">{item.esforco === null ? '—' : formatarPontos(item.esforco)}</Campo>
        <Campo rotulo="Restante">
          {item.trabalhoRestante === null ? '—' : formatarHoras(item.trabalhoRestante)}
        </Campo>
        <Campo rotulo="Criado em">{item.criadoEm ? formatarData(item.criadoEm) : '—'}</Campo>
        <Campo rotulo="Alterado em">{item.alteradoEm ? formatarData(item.alteradoEm) : '—'}</Campo>
      </Grid>

      {item.tags.length > 0 && (
        <HStack gap={1.5} flexWrap="wrap">
          {item.tags.map((tag) => (
            <Text
              key={tag}
              fontSize="2xs"
              px={2}
              py={0.5}
              borderRadius="full"
              bg="cirqueira.teal.500/15"
              color="cirqueira.teal.400"
            >
              {tag}
            </Text>
          ))}
        </HStack>
      )}

      {item.descricao ? (
        <BlocoTexto
          titulo={item.tipo === 'Bug' ? 'Descrição / passos' : 'Descrição'}
          texto={item.descricao}
        />
      ) : (
        <Text fontSize="xs" color="fg.subtle" fontStyle="italic">
          Sem descrição
        </Text>
      )}
      {item.criteriosAceite && (
        <BlocoTexto titulo="Critérios de aceite" texto={item.criteriosAceite} />
      )}

      {filhos.length > 0 && (
        <VStack align="stretch" gap={1}>
          <Text fontSize="2xs" color="fg.subtle" textTransform="uppercase" fontWeight="semibold">
            Filhos ({filhos.length})
          </Text>
          {filhos.map((filho) => (
            <HStack
              key={filho.id}
              as="button"
              onClick={() => onSelecionar(filho.id)}
              gap={2}
              px={2}
              py={1}
              borderRadius="6px"
              textAlign="left"
              _hover={{ bg: 'bg.muted' }}
            >
              <SeloTipo tipo={filho.tipo} compacto />
              <Text fontSize="xs" color="fg" truncate flex={1}>
                #{filho.id} {filho.titulo}
              </Text>
              <SeloEstado estado={filho.estado} />
            </HStack>
          ))}
        </VStack>
      )}
    </VStack>
  )
})
