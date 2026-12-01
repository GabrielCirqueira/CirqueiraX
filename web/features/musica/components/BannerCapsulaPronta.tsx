import { Badge, Box, Flex, HStack, Heading, Text, VStack } from '@chakra-ui/react'
import { ChevronRight, Disc3, Sparkles } from 'lucide-react'
import { memo, useState } from 'react'
import { useCapsulasMusica } from '../hooks'
import {
  encontrarCapsulaMesAnterior,
  estaNaJanelaCapsulaPronta,
  formatarMinutos,
  formatarNomeMes,
  formatarNumeroPtBr,
} from '../utils'
import { ModalResumoCapsulaMesAnterior } from './ModalResumoCapsulaMesAnterior'

export interface BannerCapsulaProntaProps {
  habilitado: boolean
}

export const BannerCapsulaPronta = memo(function BannerCapsulaPronta({
  habilitado,
}: BannerCapsulaProntaProps) {
  const [modalAberto, setModalAberto] = useState(false)
  const dentroDaJanela = estaNaJanelaCapsulaPronta()
  const { data: mesesDisponiveis } = useCapsulasMusica(habilitado && dentroDaJanela)

  if (!habilitado || !dentroDaJanela) {
    return null
  }

  const capsulaMesAnterior = encontrarCapsulaMesAnterior(mesesDisponiveis)
  if (!capsulaMesAnterior || capsulaMesAnterior.totalStreams <= 0) {
    return null
  }

  const nomeMes = formatarNomeMes(capsulaMesAnterior.mes)

  return (
    <>
      <Box
        as="button"
        w="full"
        textAlign="left"
        position="relative"
        overflow="hidden"
        p={{ base: 4, sm: 5 }}
        borderRadius="12px"
        bg="cirqueira.musica.cartao"
        border="1px solid"
        borderColor="cirqueira.musica.verde"
        cursor="pointer"
        transition="all 0.18s ease"
        _hover={{
          bg: 'cirqueira.musica.cartaoElevado',
          transform: 'translateY(-1px)',
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
        }}
        onClick={() => setModalAberto(true)}
      >
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          h="3px"
          bgGradient="to-r"
          gradientFrom="cirqueira.musica.verde"
          gradientVia="cirqueira.musica.azul"
          gradientTo="cirqueira.musica.amarelo"
        />

        <Flex
          justify="space-between"
          align={{ base: 'flex-start', sm: 'center' }}
          direction={{ base: 'column', sm: 'row' }}
          gap={3}
          w="full"
        >
          <HStack gap={3.5} align="center" minW={0} flex={1}>
            <Box
              p={3}
              borderRadius="12px"
              bgGradient="to-br"
              gradientFrom="cirqueira.musica.verde"
              gradientTo="cirqueira.musica.azul"
              color="cirqueira.musica.fundo"
              flexShrink={0}
            >
              <Sparkles size={22} />
            </Box>

            <VStack align="flex-start" gap={1} minW={0} flex={1}>
              <HStack gap={2} wrap="wrap">
                <Badge
                  size="xs"
                  borderRadius="full"
                  bg="cirqueira.musica.verde"
                  color="cirqueira.musica.fundo"
                  fontWeight="bold"
                  px={2}
                >
                  Cápsula Sonora
                </Badge>
                <Text fontSize="2xs" color="cirqueira.musica.textoSecundario" fontWeight="semibold">
                  {capsulaMesAnterior.rotulo}
                </Text>
              </HStack>

              <Heading
                as="h3"
                fontSize={{ base: 'md', sm: 'lg' }}
                fontWeight="black"
                color="cirqueira.musica.textoPrincipal"
                lineHeight="short"
              >
                Sua Cápsula de {nomeMes} está pronta
              </Heading>

              <HStack gap={2} wrap="wrap" fontSize="xs" color="cirqueira.musica.textoSecundario">
                <Text as="span" color="cirqueira.musica.verde" fontWeight="bold">
                  {formatarMinutos(capsulaMesAnterior.totalMinutos)}
                </Text>
                <Text as="span">·</Text>
                <Text as="span">{formatarNumeroPtBr(capsulaMesAnterior.totalStreams)} streams</Text>
                {capsulaMesAnterior.musicaMaisOuvida && (
                  <>
                    <Text as="span" display={{ base: 'none', md: 'inline' }}>
                      ·
                    </Text>
                    <HStack gap={1} display={{ base: 'none', md: 'inline-flex' }} minW={0}>
                      <Disc3 size={12} />
                      <Text as="span" truncate maxW="240px">
                        Top 1: {capsulaMesAnterior.musicaMaisOuvida}
                      </Text>
                    </HStack>
                  </>
                )}
              </HStack>
            </VStack>
          </HStack>

          <HStack
            gap={1.5}
            px={3.5}
            py={2}
            borderRadius="full"
            bg="cirqueira.musica.cartaoElevado"
            border="1px solid"
            borderColor="border.subtle"
            color="cirqueira.musica.verde"
            fontSize="xs"
            fontWeight="bold"
            flexShrink={0}
            alignSelf={{ base: 'flex-end', sm: 'center' }}
          >
            <Text as="span">Abrir resumo</Text>
            <ChevronRight size={15} />
          </HStack>
        </Flex>
      </Box>

      {modalAberto && (
        <ModalResumoCapsulaMesAnterior
          aberto={modalAberto}
          ano={capsulaMesAnterior.ano}
          mes={capsulaMesAnterior.mes}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </>
  )
})
