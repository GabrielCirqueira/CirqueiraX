import { Box, Grid, HStack, Text, VStack } from '@chakra-ui/react'
import { Download, Filter, GitBranch, Link2 } from 'lucide-react'
import { type ReactNode, memo } from 'react'
import { animacaoEntrar } from './PecasAzureDevops'

const PASSOS: Array<{ icone: ReactNode; titulo: string; texto: string; escala: string }> = [
  {
    icone: <Link2 size={18} />,
    titulo: 'Cole o link ou o número',
    texto: 'De um Epic, Feature, Backlog ou qualquer item com filhos.',
    escala: 'blue',
  },
  {
    icone: <GitBranch size={18} />,
    titulo: 'Veja a árvore inteira',
    texto: 'Todos os descendentes em cascata, com título, estado, responsável e descrição.',
    escala: 'purple',
  },
  {
    icone: <Filter size={18} />,
    titulo: 'Filtre o que importa',
    texto: 'Por pessoa, tipo, estado, sprint, tag ou texto. Os pais aparecem para dar contexto.',
    escala: 'orange',
  },
  {
    icone: <Download size={18} />,
    titulo: 'Leve para fora',
    texto: 'Exporte para planilha, Markdown ou JSON, ou copie a lista com links.',
    escala: 'green',
  },
]

export const EstadoInicialAzureDevops = memo(function EstadoInicialAzureDevops() {
  return (
    <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={3}>
      {PASSOS.map((passo, indice) => (
        <VStack
          key={passo.titulo}
          align="start"
          gap={2}
          p={4}
          bg="bg.panel"
          borderRadius="10px"
          borderWidth="1px"
          borderColor="border.subtle"
          animation={`${animacaoEntrar} 0.4s ease-out both`}
          animationDelay={`${indice * 80}ms`}
        >
          <HStack gap={2}>
            <Box
              p={2}
              borderRadius="8px"
              bg={`cirqueira.${passo.escala}.500/15`}
              color={`cirqueira.${passo.escala}.400`}
              display="inline-flex"
            >
              {passo.icone}
            </Box>
            <Text fontSize="xs" color="fg.subtle" fontWeight="bold">
              {indice + 1}
            </Text>
          </HStack>
          <Text fontSize="sm" fontWeight="bold" color="fg">
            {passo.titulo}
          </Text>
          <Text fontSize="xs" color="fg.muted">
            {passo.texto}
          </Text>
        </VStack>
      ))}
    </Grid>
  )
})
