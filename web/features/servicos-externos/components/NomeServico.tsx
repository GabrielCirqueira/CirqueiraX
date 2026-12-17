import { Text, type TextProps } from '@chakra-ui/react'
import { memo } from 'react'

interface NomeServicoProps extends TextProps {
  nome: string
  marca?: [string, string]
}

export const NomeServico = memo(function NomeServico({ nome, marca, ...props }: NomeServicoProps) {
  return (
    <Text fontFamily="heading" fontWeight="extrabold" letterSpacing="-0.01em" color="fg" {...props}>
      {marca ? (
        <>
          {marca[0]}
          <Text as="span" color="cirqueira.brand.400">
            {marca[1]}
          </Text>
        </>
      ) : (
        nome
      )}
    </Text>
  )
})
