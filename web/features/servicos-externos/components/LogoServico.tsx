import { Box, Image } from '@chakra-ui/react'
import { memo } from 'react'

interface LogoServicoProps {
  src: string
  tamanho: number
}

export const LogoServico = memo(function LogoServico({ src, tamanho }: LogoServicoProps) {
  return (
    <Box
      boxSize={`${tamanho}px`}
      flexShrink={0}
      borderRadius={tamanho >= 56 ? '2xl' : 'xl'}
      overflow="hidden"
      boxShadow="0 4px 14px rgba(0, 0, 0, 0.35)"
    >
      <Image src={src} alt="" boxSize="full" draggable={false} />
    </Box>
  )
})
