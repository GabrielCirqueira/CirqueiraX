import { useSEO } from '@/shared/hooks'
import { Box, Button, HStack, SimpleGrid, Skeleton, Text, VStack } from '@chakra-ui/react'
import { Plus, WandSparkles } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { CartaoProjetoMidias } from './components/CartaoProjetoMidias'
import {
  useApagarProjetoMidias,
  useProjetosMidias,
  useRenomearProjetoMidias,
} from './hooks/useProjetosMidias'
import type { ProjetoMidiasResumo } from './types'
import { ROTA_NOVO_PROJETO_MIDIAS } from './utils/rotas'

export function Component() {
  return <ProjetosMidiasView />
}

const ProjetosMidiasView = memo(function ProjetosMidiasView() {
  useSEO({
    title: 'Editor de mídias',
    description: 'Seus projetos de edição de fotos e vídeos, salvos para continuar quando quiser.',
  })

  const { data: projetos = [], isLoading, isError } = useProjetosMidias()
  const apagar = useApagarProjetoMidias()
  const renomear = useRenomearProjetoMidias()

  function pedirRenomear(projeto: ProjetoMidiasResumo) {
    const titulo = window.prompt('Novo nome do projeto', projeto.titulo)
    if (titulo?.trim() && titulo.trim() !== projeto.titulo) {
      renomear.mutate({ uuid: projeto.uuid, titulo: titulo.trim() })
    }
  }

  function pedirApagar(projeto: ProjetoMidiasResumo) {
    const confirmado = window.confirm(
      `Apagar o projeto "${projeto.titulo}"? As mídias e os ajustes dele serão apagados do servidor.`
    )
    if (confirmado) apagar.mutate(projeto.uuid)
  }

  return (
    <VStack align="stretch" gap={6} w="full" maxW="1200px" mx="auto" p={{ base: 4, md: 8 }}>
      <HStack justify="space-between" gap={3} flexWrap="wrap">
        <HStack gap={3}>
          <Box p={2} borderRadius="lg" bg="cirqueira.rose.400/12" color="cirqueira.rose.400">
            <WandSparkles size={20} />
          </Box>
          <VStack gap={0} alignItems="flex-start">
            <Text as="h1" fontSize="xl" fontWeight="bold" fontFamily="heading">
              Editor de mídias
            </Text>
            <Text fontSize="sm" color="fg.muted">
              Cada projeto guarda suas fotos, vídeos e ajustes. Volte e continue quando quiser.
            </Text>
          </VStack>
        </HStack>
        <Button asChild colorPalette="brand" borderRadius="lg">
          <Link to={ROTA_NOVO_PROJETO_MIDIAS}>
            <Plus size={16} />
            Novo projeto
          </Link>
        </Button>
      </HStack>

      {isLoading && (
        <SimpleGrid minChildWidth="240px" gap={4}>
          {Array.from({ length: 4 }, (_, indice) => (
            <Skeleton key={indice} h="260px" borderRadius="xl" />
          ))}
        </SimpleGrid>
      )}

      {isError && (
        <Text fontSize="sm" color="cirqueira.red.400">
          Não foi possível carregar os projetos. Tente recarregar a página.
        </Text>
      )}

      {!isLoading && !isError && projetos.length === 0 && (
        <VStack
          gap={3}
          py={14}
          borderRadius="2xl"
          borderWidth="2px"
          borderStyle="dashed"
          borderColor="border.subtle"
        >
          <Text fontWeight="semibold">Você ainda não tem projetos</Text>
          <Text fontSize="sm" color="fg.muted" textAlign="center" maxW="420px">
            Crie um projeto e solte as fotos e vídeos. Tudo é salvo no servidor enquanto você edita.
          </Text>
          <Button asChild colorPalette="brand" borderRadius="lg">
            <Link to={ROTA_NOVO_PROJETO_MIDIAS}>
              <Plus size={16} />
              Criar o primeiro projeto
            </Link>
          </Button>
        </VStack>
      )}

      {projetos.length > 0 && (
        <SimpleGrid
          templateColumns={{
            base: 'repeat(auto-fill, minmax(160px, 1fr))',
            md: 'repeat(auto-fill, minmax(240px, 1fr))',
          }}
          gap={4}
        >
          {projetos.map((projeto) => (
            <CartaoProjetoMidias
              key={projeto.uuid}
              projeto={projeto}
              onRenomear={pedirRenomear}
              onApagar={pedirApagar}
            />
          ))}
        </SimpleGrid>
      )}
    </VStack>
  )
})

export default ProjetosMidiasView
