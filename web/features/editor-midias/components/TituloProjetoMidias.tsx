import { Box, HStack, Input, Text } from '@chakra-ui/react'
import { Pencil } from 'lucide-react'
import { type KeyboardEvent, memo, useState } from 'react'

export interface TituloProjetoMidiasProps {
  titulo: string
  onRenomear: (titulo: string) => void
}

export const TituloProjetoMidias = memo(function TituloProjetoMidias({
  titulo,
  onRenomear,
}: TituloProjetoMidiasProps) {
  const [editando, setEditando] = useState(false)
  const [valor, setValor] = useState(titulo)

  function iniciar() {
    setValor(titulo)
    setEditando(true)
  }

  function confirmar() {
    setEditando(false)
    onRenomear(valor)
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'Enter') confirmar()
    if (evento.key === 'Escape') setEditando(false)
  }

  if (editando) {
    return (
      <Input
        autoFocus
        size="xs"
        maxW="320px"
        borderRadius="lg"
        maxLength={255}
        value={valor}
        onChange={(evento) => setValor(evento.target.value)}
        onBlur={confirmar}
        onKeyDown={aoTeclar}
      />
    )
  }

  return (
    <HStack
      as="button"
      gap={1.5}
      minW={0}
      cursor="text"
      title="Clique para renomear o projeto"
      onClick={iniciar}
      _hover={{ color: 'cirqueira.brand.400' }}
    >
      <Text as="h1" fontSize="sm" fontWeight="semibold" lineHeight="1.3" truncate>
        {titulo}
      </Text>
      <Box color="fg.subtle" flexShrink={0}>
        <Pencil size={12} />
      </Box>
    </HStack>
  )
})
