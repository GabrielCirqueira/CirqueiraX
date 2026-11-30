import { Badge, Box, Button, Dialog, HStack, Image, Portal, Text, VStack } from '@chakra-ui/react'
import { ImagePlus, Layers, Replace } from 'lucide-react'
import { memo } from 'react'
import type { ImagemPendenteEscolha } from '../types'

export interface ModalEscolhaImagemColadaProps {
  pendente: ImagemPendenteEscolha | null
  temCamadasAtuais: boolean
  onColocarNaTela: () => void
  onSubstituirTela: () => void
  onCancelar: () => void
}

export const ModalEscolhaImagemColada = memo(function ModalEscolhaImagemColada({
  pendente,
  temCamadasAtuais,
  onColocarNaTela,
  onSubstituirTela,
  onCancelar,
}: ModalEscolhaImagemColadaProps) {
  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={Boolean(pendente)}
      onOpenChange={(evento) => !evento.open && onCancelar()}
      placement="center"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="xl"
            p={5}
            maxW="md"
          >
            {pendente && (
              <>
                <Dialog.Header p={0} mb={4}>
                  <HStack gap={2.5}>
                    <Box
                      p={2}
                      borderRadius="lg"
                      bg="cirqueira.brand.500/12"
                      color="cirqueira.brand.500"
                    >
                      <ImagePlus size={18} />
                    </Box>
                    <VStack gap={0} alignItems="flex-start">
                      <Dialog.Title fontSize="md" fontWeight="semibold">
                        Como deseja usar esta imagem?
                      </Dialog.Title>
                      <Text fontSize="xs" color="fg.subtle">
                        Escolha entre adicionar na tela atual ou substituir tudo.
                      </Text>
                    </VStack>
                  </HStack>
                </Dialog.Header>

                <Dialog.Body p={0}>
                  <VStack gap={4} align="stretch">
                    <Box
                      borderRadius="xl"
                      borderWidth="1px"
                      borderColor="border.subtle"
                      bg="bg.subtle"
                      p={3}
                    >
                      <HStack gap={3} align="center">
                        <Box
                          w="88px"
                          h="64px"
                          borderRadius="lg"
                          overflow="hidden"
                          bg="bg.muted"
                          flexShrink={0}
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          borderWidth="1px"
                          borderColor="border.subtle"
                        >
                          <Image
                            src={pendente.urlPrevia}
                            alt={pendente.nome}
                            maxW="full"
                            maxH="full"
                            objectFit="contain"
                          />
                        </Box>
                        <VStack gap={1} alignItems="flex-start" minW={0} flex="1">
                          <Text fontSize="sm" fontWeight="medium" color="fg" truncate maxW="full">
                            {pendente.nome}
                          </Text>
                          <Badge size="sm" variant="subtle" borderRadius="md">
                            {pendente.largura} × {pendente.altura}px
                          </Badge>
                        </VStack>
                      </HStack>
                    </Box>

                    <VStack gap={2.5} align="stretch">
                      <Box
                        as="button"
                        autoFocus
                        textAlign="left"
                        p={3.5}
                        borderRadius="xl"
                        borderWidth="1.5px"
                        borderColor="cirqueira.brand.500"
                        bg="cirqueira.brand.500/8"
                        _hover={{ bg: 'cirqueira.brand.500/14' }}
                        transition="background 0.15s ease"
                        cursor="pointer"
                        onClick={onColocarNaTela}
                      >
                        <HStack gap={3} align="flex-start">
                          <Box
                            p={2}
                            borderRadius="lg"
                            bg="cirqueira.brand.500"
                            color="white"
                            flexShrink={0}
                          >
                            <Layers size={16} />
                          </Box>
                          <VStack gap={0.5} alignItems="flex-start" flex="1">
                            <HStack gap={2}>
                              <Text fontSize="sm" fontWeight="semibold" color="fg">
                                Colocar na tela atual
                              </Text>
                              <Badge
                                size="xs"
                                colorPalette="brand"
                                variant="solid"
                                borderRadius="md"
                              >
                                Recomendado
                              </Badge>
                            </HStack>
                            <Text fontSize="xs" color="fg.muted">
                              Insere como camada para mover, redimensionar, posicionar e juntar
                              várias imagens.
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>

                      <Box
                        as="button"
                        textAlign="left"
                        p={3.5}
                        borderRadius="xl"
                        borderWidth="1px"
                        borderColor="border.subtle"
                        bg="transparent"
                        _hover={{ bg: 'bg.muted' }}
                        transition="background 0.15s ease"
                        cursor="pointer"
                        onClick={onSubstituirTela}
                      >
                        <HStack gap={3} align="flex-start">
                          <Box
                            p={2}
                            borderRadius="lg"
                            bg="bg.muted"
                            color="fg.muted"
                            flexShrink={0}
                          >
                            <Replace size={16} />
                          </Box>
                          <VStack gap={0.5} alignItems="flex-start" flex="1">
                            <Text fontSize="sm" fontWeight="semibold" color="fg">
                              Substituir a tela atual
                            </Text>
                            <Text fontSize="xs" color="fg.muted">
                              {temCamadasAtuais
                                ? 'Usa esta imagem como novo fundo e limpa as camadas atuais.'
                                : 'Usa esta imagem como novo fundo no tamanho original dela.'}
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>
                    </VStack>

                    <HStack
                      justify="flex-end"
                      pt={2}
                      borderTopWidth="1px"
                      borderColor="border.subtle"
                    >
                      <Button size="sm" variant="ghost" borderRadius="lg" onClick={onCancelar}>
                        Cancelar
                      </Button>
                    </HStack>
                  </VStack>
                </Dialog.Body>
              </>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
