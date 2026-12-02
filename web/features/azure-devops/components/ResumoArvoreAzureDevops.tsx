import { Box, Grid, HStack, Text, VStack } from '@chakra-ui/react'
import { CheckCircle2, Clock, Gauge, Layers, Users } from 'lucide-react'
import { type ReactNode, memo } from 'react'
import type { CategoriaEstado, OpcaoFiltro, ResumoAzureDevops } from '../types'
import { ESCALA_CATEGORIA, ROTULOS_CATEGORIA, formatarHoras, formatarPontos } from '../utils'
import { SeloTipo, animacaoEntrar } from './PecasAzureDevops'

const CATEGORIAS: CategoriaEstado[] = ['concluido', 'andamento', 'novo']

export interface ResumoArvoreAzureDevopsProps {
  resumo: ResumoAzureDevops
  tipos: OpcaoFiltro[]
  tiposSelecionados: string[]
  filtrado: boolean
  onAlternarTipo: (tipo: string) => void
}

function Indicador({
  icone,
  rotulo,
  valor,
  escala,
}: {
  icone: ReactNode
  rotulo: string
  valor: string
  escala: string
}) {
  return (
    <HStack
      gap={3}
      p={3}
      bg="bg.panel"
      borderRadius="10px"
      borderWidth="1px"
      borderColor="border.subtle"
    >
      <Box
        p={2}
        borderRadius="8px"
        bg={`cirqueira.${escala}.500/15`}
        color={`cirqueira.${escala}.400`}
        display="inline-flex"
      >
        {icone}
      </Box>
      <VStack align="start" gap={0} minW={0}>
        <Text fontSize="lg" fontWeight="black" color="fg" lineHeight="1.1">
          {valor}
        </Text>
        <Text fontSize="2xs" color="fg.muted" truncate>
          {rotulo}
        </Text>
      </VStack>
    </HStack>
  )
}

export const ResumoArvoreAzureDevops = memo(function ResumoArvoreAzureDevops({
  resumo,
  tipos,
  tiposSelecionados,
  filtrado,
  onAlternarTipo,
}: ResumoArvoreAzureDevopsProps) {
  return (
    <VStack align="stretch" gap={3} animation={`${animacaoEntrar} 0.35s ease-out`}>
      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
        <Indicador
          icone={<Layers size={18} />}
          rotulo={filtrado ? 'itens no filtro' : 'itens na árvore'}
          valor={resumo.total.toLocaleString('pt-BR')}
          escala="blue"
        />
        <Indicador
          icone={<CheckCircle2 size={18} />}
          rotulo="concluídos"
          valor={`${resumo.percentualConcluido}%`}
          escala="green"
        />
        <Indicador
          icone={<Users size={18} />}
          rotulo={
            resumo.semResponsavel > 0
              ? `${resumo.semResponsavel} sem responsável`
              : 'pessoas envolvidas'
          }
          valor={String(resumo.pessoas)}
          escala="purple"
        />
        <Indicador
          icone={resumo.trabalhoRestante > 0 ? <Clock size={18} /> : <Gauge size={18} />}
          rotulo={
            resumo.trabalhoRestante > 0
              ? `restantes · ${formatarPontos(resumo.esforcoTotal)} de esforço`
              : 'de esforço estimado'
          }
          valor={
            resumo.trabalhoRestante > 0
              ? formatarHoras(resumo.trabalhoRestante)
              : formatarPontos(resumo.esforcoTotal)
          }
          escala="orange"
        />
      </Grid>

      <VStack
        align="stretch"
        gap={2.5}
        p={3}
        bg="bg.panel"
        borderRadius="10px"
        borderWidth="1px"
        borderColor="border.subtle"
      >
        <HStack h="8px" borderRadius="full" overflow="hidden" bg="bg.muted" gap={0}>
          {CATEGORIAS.map((categoria) => (
            <Box
              key={categoria}
              h="full"
              w={`${resumo.total === 0 ? 0 : (resumo.porCategoria[categoria] / resumo.total) * 100}%`}
              bg={`cirqueira.${ESCALA_CATEGORIA[categoria]}.500`}
              transition="width 0.6s ease"
            />
          ))}
        </HStack>
        <HStack gap={4} flexWrap="wrap" justify="space-between">
          <HStack gap={4} flexWrap="wrap">
            {CATEGORIAS.map((categoria) => (
              <HStack key={categoria} gap={1.5}>
                <Box
                  w="8px"
                  h="8px"
                  borderRadius="full"
                  bg={`cirqueira.${ESCALA_CATEGORIA[categoria]}.500`}
                />
                <Text fontSize="xs" color="fg.muted">
                  {ROTULOS_CATEGORIA[categoria]}{' '}
                  <Text as="strong" color="fg">
                    {resumo.porCategoria[categoria]}
                  </Text>
                </Text>
              </HStack>
            ))}
          </HStack>
          <HStack gap={1.5} flexWrap="wrap">
            {tipos.map((opcao) => {
              const ativo = tiposSelecionados.includes(opcao.valor)
              return (
                <Box
                  as="button"
                  key={opcao.valor}
                  onClick={() => onAlternarTipo(opcao.valor)}
                  display="inline-flex"
                  alignItems="center"
                  gap={1}
                  borderRadius="8px"
                  p={0.5}
                  borderWidth="1px"
                  borderColor={ativo ? 'cirqueira.blue.500' : 'transparent'}
                  _hover={{ borderColor: 'border.emphasized' }}
                  transition="border-color 0.2s"
                  title={ativo ? `Tirar o filtro de ${opcao.valor}` : `Filtrar só ${opcao.valor}`}
                >
                  <SeloTipo tipo={opcao.valor} />
                  <Text fontSize="xs" fontWeight="bold" color="fg" pe={1}>
                    {opcao.total}
                  </Text>
                </Box>
              )
            })}
          </HStack>
        </HStack>
      </VStack>
    </VStack>
  )
})
