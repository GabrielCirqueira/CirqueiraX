import { Badge, Box, HStack, Text, VStack } from '@chakra-ui/react'

export interface OpcaoCategoriaProps {
  nome: string
  descricao?: string
  temAlbumGoogleFotos?: boolean
  selecionada: boolean
  onSelecionar: () => void
}

export function OpcaoCategoria({
  nome,
  descricao,
  temAlbumGoogleFotos = false,
  selecionada,
  onSelecionar,
}: OpcaoCategoriaProps) {
  return (
    <HStack
      as="button"
      justify="space-between"
      gap={3}
      px={3}
      py={2}
      borderRadius="lg"
      textAlign="left"
      cursor="pointer"
      bg={selecionada ? 'cirqueira.brand.500/10' : 'transparent'}
      _hover={{ bg: selecionada ? 'cirqueira.brand.500/15' : 'bg.muted' }}
      transition="background 0.12s ease"
      onClick={onSelecionar}
    >
      <HStack gap={2.5} minW={0}>
        <Box
          w={3.5}
          h={3.5}
          flexShrink={0}
          borderRadius="full"
          borderWidth={selecionada ? '4px' : '1.5px'}
          borderColor={selecionada ? 'cirqueira.brand.500' : 'border'}
        />
        <VStack gap={0} align="start" minW={0}>
          <Text fontSize="sm" color="fg" truncate>
            {nome}
          </Text>
          {descricao && (
            <Text fontSize="xs" color="fg.subtle">
              {descricao}
            </Text>
          )}
        </VStack>
      </HStack>
      {temAlbumGoogleFotos && (
        <Badge size="xs" variant="subtle" colorPalette="blue" borderRadius="md" flexShrink={0}>
          Google Fotos
        </Badge>
      )}
    </HStack>
  )
}
