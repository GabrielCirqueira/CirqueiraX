import { Box, Button, Field, HStack, Input, Link, List, Text, VStack } from '@chakra-ui/react'
import { ExternalLink, KeyRound, ShieldCheck } from 'lucide-react'
import { type FormEvent, memo, useState } from 'react'
import { useConectarAzureDevops } from '../hooks'
import { urlTokensAzureDevops } from '../utils'
import { animacaoEntrar } from './PecasAzureDevops'

export interface PainelConexaoAzureDevopsProps {
  organizacaoAtual: string | null
  onConectado: () => void
  onCancelar?: () => void
}

export const PainelConexaoAzureDevops = memo(function PainelConexaoAzureDevops({
  organizacaoAtual,
  onConectado,
  onCancelar,
}: PainelConexaoAzureDevopsProps) {
  const [organizacao, setOrganizacao] = useState(organizacaoAtual ?? '')
  const [token, setToken] = useState('')
  const conectar = useConectarAzureDevops()
  const linkTokens = urlTokensAzureDevops(organizacao)

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (organizacao.trim() === '' || token.trim() === '') return
    conectar.mutate(
      { organizacao: organizacao.trim(), token: token.trim() },
      {
        onSuccess: () => {
          setToken('')
          onConectado()
        },
      }
    )
  }

  return (
    <Box
      as="form"
      onSubmit={enviar}
      p={{ base: 4, md: 6 }}
      bg="bg.panel"
      borderRadius="12px"
      borderWidth="1px"
      borderColor="border.subtle"
      animation={`${animacaoEntrar} 0.3s ease-out`}
    >
      <VStack align="stretch" gap={5}>
        <HStack gap={3}>
          <Box
            p={2}
            borderRadius="8px"
            bg="cirqueira.blue.500/15"
            color="cirqueira.blue.400"
            display="inline-flex"
          >
            <KeyRound size={20} />
          </Box>
          <VStack align="start" gap={0}>
            <Text fontWeight="bold" color="fg">
              {organizacaoAtual ? 'Trocar o token' : 'Conecte sua organização'}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Use um token de acesso pessoal (PAT) só com permissão de leitura de work items
            </Text>
          </VStack>
        </HStack>

        <HStack gap={4} align="start" flexDirection={{ base: 'column', md: 'row' }}>
          <Field.Root required flex={1} w="full">
            <Field.Label fontSize="xs">Organização</Field.Label>
            <Input
              size="sm"
              placeholder="minha-empresa ou https://dev.azure.com/minha-empresa"
              value={organizacao}
              onChange={(evento) => setOrganizacao(evento.target.value)}
              autoComplete="off"
            />
          </Field.Root>
          <Field.Root required flex={1} w="full">
            <Field.Label fontSize="xs">Token (PAT)</Field.Label>
            <Input
              size="sm"
              type="password"
              placeholder="Cole o token gerado"
              value={token}
              onChange={(evento) => setToken(evento.target.value)}
              autoComplete="off"
            />
          </Field.Root>
        </HStack>

        <Box p={3} borderRadius="8px" bg="bg.subtle" fontSize="xs" color="fg.muted">
          <Text fontWeight="semibold" color="fg" mb={1.5}>
            Como gerar o token
          </Text>
          <List.Root as="ol" ps={4} gap={1}>
            <List.Item>
              No Azure DevOps, abra o ícone de usuário →{' '}
              <Text as="strong" color="fg">
                Personal access tokens
              </Text>
              {linkTokens && (
                <>
                  {' '}
                  (
                  <Link
                    href={linkTokens}
                    target="_blank"
                    rel="noreferrer"
                    color="cirqueira.blue.400"
                  >
                    abrir direto <ExternalLink size={11} />
                  </Link>
                  )
                </>
              )}
            </List.Item>
            <List.Item>
              Clique em{' '}
              <Text as="strong" color="fg">
                New Token
              </Text>
              , dê um nome e escolha a validade
            </List.Item>
            <List.Item>
              Em{' '}
              <Text as="strong" color="fg">
                Scopes
              </Text>
              , marque{' '}
              <Text as="strong" color="fg">
                Custom defined
              </Text>{' '}
              →{' '}
              <Text as="strong" color="fg">
                Work Items: Read
              </Text>
            </List.Item>
            <List.Item>Crie e cole o token aqui (ele só aparece uma vez lá)</List.Item>
          </List.Root>
          <HStack gap={1.5} mt={2.5} color="cirqueira.green.400">
            <ShieldCheck size={13} />
            <Text>
              O token fica criptografado no servidor e nunca volta para o navegador. Desconectar
              apaga o token.
            </Text>
          </HStack>
        </Box>

        <HStack gap={2} justify="flex-end">
          {onCancelar && (
            <Button size="sm" variant="ghost" onClick={onCancelar}>
              Cancelar
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            colorPalette="blue"
            loading={conectar.isPending}
            loadingText="Validando token..."
            disabled={organizacao.trim() === '' || token.trim() === ''}
          >
            Conectar
          </Button>
        </HStack>
      </VStack>
    </Box>
  )
})
