import { Button, HStack, Spinner, Text } from '@chakra-ui/react'
import { CircleAlert, CloudCheck } from 'lucide-react'
import { memo } from 'react'
import type { ResumoSincronizacao } from '../types'

export interface IndicadorSalvamentoProps {
  resumo: ResumoSincronizacao
  onReenviar: () => void
}

function rotuloDe(resumo: ResumoSincronizacao): string {
  if (resumo.situacao === 'enviando') {
    return `Enviando ${resumo.enviando} ${resumo.enviando === 1 ? 'mídia' : 'mídias'} · ${resumo.percentual}%`
  }
  if (resumo.situacao === 'salvando' || resumo.situacao === 'pendente') return 'Salvando...'
  return 'Tudo salvo'
}

export const IndicadorSalvamento = memo(function IndicadorSalvamento({
  resumo,
  onReenviar,
}: IndicadorSalvamentoProps) {
  if (resumo.situacao === 'erro') {
    return (
      <HStack gap={1.5} color="cirqueira.red.400" title="Algo não foi salvo no servidor">
        <CircleAlert size={14} />
        <Text fontSize="xs" fontWeight="medium">
          {resumo.falhas > 0 ? `${resumo.falhas} sem salvar` : 'Não foi possível salvar'}
        </Text>
        <Button size="2xs" variant="outline" borderRadius="md" onClick={onReenviar}>
          Tentar de novo
        </Button>
      </HStack>
    )
  }

  const trabalhando = resumo.situacao !== 'salvo'
  return (
    <HStack gap={1.5} color={trabalhando ? 'fg.muted' : 'cirqueira.brand.400'}>
      {trabalhando ? <Spinner size="xs" /> : <CloudCheck size={14} />}
      <Text fontSize="xs" fontWeight="medium">
        {rotuloDe(resumo)}
      </Text>
    </HStack>
  )
})
