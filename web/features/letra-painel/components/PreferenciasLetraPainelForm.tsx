import { Field, NativeSelect, SimpleGrid, Skeleton, Text, VStack } from '@chakra-ui/react'
import { memo } from 'react'
import {
  usePreferenciasLetraPainel,
  useSalvarPreferenciasLetraPainel,
} from '../hooks/usePreferenciasLetraPainel'
import { OPCOES_PREFERENCIAS } from '../utils/letraPainel'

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
    <VStack align="stretch" gap={3}>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={3}>
        {OPCOES_PREFERENCIAS.map((preferencia) => (
          <Field.Root key={preferencia.chave} gap={1}>
            <Field.Label fontSize="xs" color="cirqueira.musica.textoSecundario">
              {preferencia.rotulo}
            </Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field
                borderRadius="lg"
                bg="cirqueira.musica.fundo"
                borderColor="cirqueira.musica.cartaoElevado"
                color="cirqueira.musica.textoPrincipal"
                value={String(atuais[preferencia.chave])}
                onChange={(evento) => {
                  const escolhida = preferencia.opcoes.find(
                    (opcao) => String(opcao.valor) === evento.target.value
                  )
                  if (escolhida) salvar.mutate({ [preferencia.chave]: escolhida.valor })
                }}
              >
                {preferencia.opcoes.map((opcao) => (
                  <option key={String(opcao.valor)} value={String(opcao.valor)}>
                    {opcao.rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
        ))}
      </SimpleGrid>
      <Text fontSize="xs" color="cirqueira.musica.textoSecundario">
        Salva sozinho e chega aos computadores em até um minuto. O visual do applet do Cinnamon
        (largura, capa, animações) é ajustado nas configurações dele.
      </Text>
    </VStack>
  )
})
