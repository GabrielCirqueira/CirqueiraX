import { formatarDataHoraPtBr } from '@/features/musica/utils'
import { Box, Button, HStack, Input, Text, VStack } from '@chakra-ui/react'
import { Copy, Trash2 } from 'lucide-react'
import { type FormEvent, memo, useState } from 'react'
import {
  useCopiarTextoLetraPainel,
  useGerarTokenLetraPainel,
  useRevogarTokenLetraPainel,
  useTokensLetraPainel,
} from '../hooks/useTokensLetraPainel'

export const TokensLetraPainel = memo(function TokensLetraPainel() {
  const [nomeAparelho, setNomeAparelho] = useState('')
  const [tokenGerado, setTokenGerado] = useState<string | null>(null)
  const tokens = useTokensLetraPainel()
  const gerar = useGerarTokenLetraPainel()
  const revogar = useRevogarTokenLetraPainel()
  const copiar = useCopiarTextoLetraPainel()

  function handleGerar(evento: FormEvent) {
    evento.preventDefault()
    const nome = nomeAparelho.trim()
    if (nome.length === 0) return
    gerar.mutate(nome, {
      onSuccess: (gerado) => {
        setTokenGerado(gerado.token)
        setNomeAparelho('')
      },
    })
  }

  return (
    <VStack align="stretch" gap={3}>
      <Box as="form" onSubmit={handleGerar}>
        <HStack gap={2}>
          <Input
            value={nomeAparelho}
            onChange={(evento) => setNomeAparelho(evento.target.value)}
            placeholder='Nome do computador, ex.: "Mint de casa"'
            aria-label="Nome do computador"
            maxLength={60}
            size="sm"
            borderRadius="lg"
            bg="cirqueira.musica.fundo"
            borderColor="cirqueira.musica.cartaoElevado"
            color="cirqueira.musica.textoPrincipal"
          />
          <Button
            type="submit"
            size="sm"
            borderRadius="full"
            fontWeight="bold"
            flexShrink={0}
            bg="cirqueira.musica.verde"
            color="cirqueira.grey.950"
            _hover={{ bg: 'cirqueira.musica.verdeHover' }}
            loading={gerar.isPending}
            disabled={nomeAparelho.trim().length === 0}
          >
            Gerar token
          </Button>
        </HStack>
      </Box>

      {tokenGerado && (
        <VStack
          align="stretch"
          gap={2}
          p={3}
          borderRadius="lg"
          borderWidth="1px"
          borderColor="cirqueira.musica.amarelo"
        >
          <Text fontSize="xs" color="cirqueira.musica.amarelo">
            Copie agora: este token só aparece uma vez.
          </Text>
          <HStack gap={2}>
            <Input
              value={tokenGerado}
              readOnly
              aria-label="Token do computador"
              size="sm"
              fontFamily="mono"
              fontSize="xs"
              bg="cirqueira.musica.fundo"
              borderColor="cirqueira.musica.cartaoElevado"
              color="cirqueira.musica.textoPrincipal"
              onFocus={(evento) => evento.target.select()}
            />
            <Button
              size="sm"
              borderRadius="full"
              variant="outline"
              flexShrink={0}
              borderColor="cirqueira.musica.cartaoElevado"
              color="cirqueira.musica.textoPrincipal"
              _hover={{ bg: 'cirqueira.musica.cartaoElevado' }}
              onClick={() => copiar.mutate(tokenGerado)}
            >
              <Copy size={14} />
              Copiar
            </Button>
          </HStack>
        </VStack>
      )}

      {(tokens.data ?? []).map((token) => (
        <HStack
          key={token.uuid}
          justify="space-between"
          px={3}
          py={2}
          borderRadius="lg"
          bg="cirqueira.musica.fundo"
          fontSize="xs"
        >
          <VStack align="start" gap={0} minW={0}>
            <Text color="cirqueira.musica.textoPrincipal" truncate>
              {token.nomeAparelho}
            </Text>
            <Text color="cirqueira.musica.textoSecundario">
              Último uso: {formatarDataHoraPtBr(token.ultimoUsoEm)}
            </Text>
          </VStack>
          <Button
            size="xs"
            variant="ghost"
            borderRadius="full"
            color="cirqueira.musica.textoSecundario"
            _hover={{ color: 'cirqueira.red.400', bg: 'cirqueira.musica.cartaoElevado' }}
            loading={revogar.isPending && revogar.variables === token.uuid}
            onClick={() => revogar.mutate(token.uuid)}
            aria-label={`Remover ${token.nomeAparelho}`}
          >
            <Trash2 size={12} />
            Remover
          </Button>
        </HStack>
      ))}
    </VStack>
  )
})
