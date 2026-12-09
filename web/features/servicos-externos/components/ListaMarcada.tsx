import { Text, VStack } from '@chakra-ui/react'
import { memo } from 'react'

interface ListaMarcadaProps {
  itens: string[]
}

export const ListaMarcada = memo(function ListaMarcada({ itens }: ListaMarcadaProps) {
  return (
    <VStack as="ul" align="stretch" gap={1.5} pl={4}>
      {itens.map((item) => (
        <Text as="li" key={item} fontSize="sm" color="fg.muted" listStyleType="disc">
          {item}
        </Text>
      ))}
    </VStack>
  )
})
