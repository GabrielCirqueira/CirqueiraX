import { Button, Flex, SimpleGrid, Skeleton, Text, VStack } from '@chakra-ui/react'
import { memo } from 'react'
import {
  usePreferenciasLetraPainel,
  useSalvarPreferenciasLetraPainel,
} from '../hooks/usePreferenciasLetraPainel'
import { GRUPOS_PREFERENCIAS } from '../utils/letraPainel'
import { CampoPreferenciaLetraPainel } from './CampoPreferenciaLetraPainel'
import { PreviaBarraLetra } from './PreviaBarraLetra'

export const PreferenciasLetraPainelForm = memo(function PreferenciasLetraPainelForm() {
  const preferencias = usePreferenciasLetraPainel()
  const salvar = useSalvarPreferenciasLetraPainel()

  if (preferencias.isLoading) return <Skeleton h="180px" borderRadius="xl" />

  if (!preferencias.data) {
    return (
      <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
        Não consegui carregar as configurações. Recarregue a página.
      </Text>
    )
  }

  const atuais = preferencias.data

  return (
    <VStack align="stretch" gap={4}>
      <PreviaBarraLetra preferencias={atuais} />
      {GRUPOS_PREFERENCIAS.map((grupo) => (
        <VStack key={grupo.titulo} align="stretch" gap={2}>
          <Text fontSize="xs" fontWeight="bold" color="cirqueira.musica.textoPrincipal">
            {grupo.titulo}
          </Text>
          {grupo.alternaveis && (
            <Flex wrap="wrap" gap={2}>
              {grupo.alternaveis.map((item) => {
                const ligado = Boolean(atuais[item.chave])
                return (
                  <Button
                    key={item.chave}
                    size="xs"
                    borderRadius="full"
                    variant="ghost"
                    aria-pressed={ligado}
                    bg={ligado ? 'cirqueira.musica.verde' : 'cirqueira.musica.fundo'}
                    color={ligado ? 'cirqueira.grey.950' : 'cirqueira.musica.textoSecundario'}
                    _hover={{ opacity: 0.85 }}
                    onClick={() => salvar.mutate({ [item.chave]: !ligado })}
                  >
                    {item.rotulo}
                  </Button>
                )
              })}
            </Flex>
          )}
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
            {grupo.preferencias.map((preferencia) => (
              <CampoPreferenciaLetraPainel
                key={preferencia.chave}
                preferencia={preferencia}
                valor={atuais[preferencia.chave]}
                onEscolher={(valor) => salvar.mutate({ [preferencia.chave]: valor })}
              />
            ))}
          </SimpleGrid>
        </VStack>
      ))}
      <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
        Salva sozinho e chega aos computadores em até um minuto. Largura, tamanhos e player mudados
        no próprio computador valem só para ele.
      </Text>
    </VStack>
  )
})
