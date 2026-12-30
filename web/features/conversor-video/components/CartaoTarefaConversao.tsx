import { formatarTamanhoArquivo } from '@/features/editor-video/utils/tempoVideo'
import { Badge, Box, Button, Checkbox, HStack, Progress, Text, VStack } from '@chakra-ui/react'
import { AlertTriangle, CheckCircle2, Download, Loader2, Trash2, X } from 'lucide-react'
import { memo } from 'react'
import type { TarefaConversao } from '../types'
import { formatarDuracaoLonga, formatarRestante } from '../utils/tempo'

interface CartaoTarefaConversaoProps {
  tarefa: TarefaConversao
  selecionada: boolean
  aviso: string | null
  onAlternarSelecao: (id: string) => void
  onBaixar: (tarefa: TarefaConversao) => void
  onRemover: (tarefa: TarefaConversao) => void
}

function resumoOrigem(tarefa: TarefaConversao): string {
  const origem = tarefa.origem
  if (!origem) return formatarTamanhoArquivo(tarefa.tamanhoBytes)
  return [
    formatarTamanhoArquivo(tarefa.tamanhoBytes),
    formatarDuracaoLonga(origem.duracaoSegundos),
    origem.largura > 0 ? `${origem.largura}×${origem.altura}` : null,
    origem.codecVideo.toUpperCase(),
  ]
    .filter(Boolean)
    .join(' · ')
}

function variacaoTamanho(tarefa: TarefaConversao): { texto: string; cor: string } | null {
  if (tarefa.tamanhoSaidaBytes === null || tarefa.tamanhoBytes <= 0) return null
  const percentual = Math.round((1 - tarefa.tamanhoSaidaBytes / tarefa.tamanhoBytes) * 100)
  if (percentual > 0) return { texto: `${percentual}% menor`, cor: 'green' }
  if (percentual < 0) return { texto: `${Math.abs(percentual)}% maior`, cor: 'orange' }
  return { texto: 'mesmo tamanho', cor: 'gray' }
}

export const CartaoTarefaConversao = memo(function CartaoTarefaConversao({
  tarefa,
  selecionada,
  aviso,
  onAlternarSelecao,
  onBaixar,
  onRemover,
}: CartaoTarefaConversaoProps) {
  const variacao = variacaoTamanho(tarefa)
  const emAndamento = tarefa.status === 'na_fila' || tarefa.status === 'processando'
  const podeSelecionar =
    tarefa.status === 'pronta' || tarefa.status === 'concluida' || tarefa.status === 'erro'

  return (
    <Box
      p={3}
      borderRadius="xl"
      borderWidth="1px"
      borderColor={tarefa.status === 'erro' ? 'cirqueira.red.400' : 'border'}
      bg="bg.subtle"
    >
      <HStack align="start" gap={3}>
        {podeSelecionar && (
          <Checkbox.Root
            mt={1}
            colorPalette="brand"
            checked={selecionada}
            onCheckedChange={() => onAlternarSelecao(tarefa.id)}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
          </Checkbox.Root>
        )}

        <VStack align="stretch" gap={1} flex={1} minW={0}>
          <HStack justify="space-between" gap={2}>
            <Text fontSize="sm" fontWeight="semibold" truncate>
              {tarefa.nome}
            </Text>
            <Button
              size="xs"
              variant="ghost"
              borderRadius="lg"
              aria-label={emAndamento ? 'Cancelar conversão' : 'Remover'}
              onClick={() => onRemover(tarefa)}
            >
              {emAndamento ? <X size={14} /> : <Trash2 size={14} />}
            </Button>
          </HStack>

          <Text fontSize="11px" color="fg.muted">
            {resumoOrigem(tarefa)}
          </Text>

          {tarefa.status === 'pronta' && aviso && (
            <HStack gap={1} color="cirqueira.orange.400">
              <AlertTriangle size={12} />
              <Text fontSize="11px">{aviso}</Text>
            </HStack>
          )}

          {emAndamento && (
            <VStack align="stretch" gap={1}>
              <Progress.Root value={tarefa.progresso} size="xs" colorPalette="brand">
                <Progress.Track borderRadius="full" bg="bg.muted">
                  <Progress.Range borderRadius="full" />
                </Progress.Track>
              </Progress.Root>
              <HStack gap={1} color="fg.muted">
                <Loader2 size={12} className="animate-spin" />
                <Text fontSize="11px">
                  {tarefa.status === 'na_fila'
                    ? 'Na fila, aguardando sua vez'
                    : `${tarefa.etapa ?? 'Convertendo'} · ${tarefa.progresso}%`}
                </Text>
              </HStack>
            </VStack>
          )}

          {tarefa.status === 'erro' && (
            <HStack gap={1} color="cirqueira.red.400" align="start">
              <AlertTriangle size={13} />
              <Text fontSize="xs">{tarefa.erro ?? 'A conversão falhou.'}</Text>
            </HStack>
          )}

          {tarefa.status === 'concluida' && (
            <VStack align="stretch" gap={2}>
              <HStack gap={2} wrap="wrap">
                <CheckCircle2 size={14} />
                <Text fontSize="xs" fontWeight="semibold">
                  {tarefa.nomeSaida}
                </Text>
                {tarefa.tamanhoSaidaBytes !== null && (
                  <Text fontSize="xs" color="fg.muted">
                    {formatarTamanhoArquivo(tarefa.tamanhoSaidaBytes)}
                  </Text>
                )}
                {variacao && (
                  <Badge borderRadius="md" colorPalette={variacao.cor}>
                    {variacao.texto}
                  </Badge>
                )}
              </HStack>
              {tarefa.observacao && (
                <Text fontSize="11px" color="fg.muted">
                  {tarefa.observacao}
                </Text>
              )}
              <HStack justify="space-between" gap={2}>
                <Button
                  size="xs"
                  borderRadius="lg"
                  colorPalette="brand"
                  onClick={() => onBaixar(tarefa)}
                >
                  <Download size={13} />
                  Baixar
                </Button>
                <Text fontSize="11px" color="fg.subtle">
                  Disponível por mais {formatarRestante(tarefa.expiraEm)}
                </Text>
              </HStack>
            </VStack>
          )}
        </VStack>
      </HStack>
    </Box>
  )
})
