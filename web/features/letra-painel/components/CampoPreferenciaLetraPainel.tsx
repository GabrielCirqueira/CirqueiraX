import { Button, Field, HStack, NativeSelect } from '@chakra-ui/react'
import { memo } from 'react'
import type { OpcaoPreferencia } from '../utils/letraPainel'

const LIMITE_BOTOES = 3

interface CampoPreferenciaLetraPainelProps {
  preferencia: OpcaoPreferencia
  valor: string | number | boolean
  onEscolher: (valor: string | number | boolean) => void
}

export const CampoPreferenciaLetraPainel = memo(function CampoPreferenciaLetraPainel({
  preferencia,
  valor,
  onEscolher,
}: CampoPreferenciaLetraPainelProps) {
  const emBotoes = preferencia.opcoes.length <= LIMITE_BOTOES && preferencia.chave !== 'player'

  return (
    <Field.Root gap={1}>
      <Field.Label fontSize="xs" color="cirqueira.musica.textoSecundario">
        {preferencia.rotulo}
      </Field.Label>
      {emBotoes ? (
        <HStack w="full" gap={1} p={1} borderRadius="lg" bg="cirqueira.musica.fundo">
          {preferencia.opcoes.map((opcao) => (
            <Button
              key={String(opcao.valor)}
              flex={1}
              size="xs"
              h="auto"
              minH={7}
              py={1}
              whiteSpace="normal"
              variant="ghost"
              borderRadius="md"
              aria-pressed={valor === opcao.valor}
              bg={valor === opcao.valor ? 'cirqueira.musica.verde' : 'transparent'}
              color={
                valor === opcao.valor ? 'cirqueira.grey.950' : 'cirqueira.musica.textoSecundario'
              }
              _hover={{ opacity: 0.85 }}
              onClick={() => onEscolher(opcao.valor)}
            >
              {opcao.rotulo}
            </Button>
          ))}
        </HStack>
      ) : (
        <NativeSelect.Root size="sm">
          <NativeSelect.Field
            borderRadius="lg"
            bg="cirqueira.musica.fundo"
            borderColor="cirqueira.musica.cartaoElevado"
            color="cirqueira.musica.textoPrincipal"
            value={String(valor)}
            onChange={(evento) => {
              const escolhida = preferencia.opcoes.find(
                (opcao) => String(opcao.valor) === evento.target.value
              )
              if (escolhida) onEscolher(escolhida.valor)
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
      )}
    </Field.Root>
  )
})
