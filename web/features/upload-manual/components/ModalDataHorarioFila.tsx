import {
  Box,
  Button,
  Dialog,
  Field,
  Grid,
  HStack,
  Input,
  NativeSelect,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react'
import { memo, useMemo, useState } from 'react'
import type { ArquivoFilaUpload } from '../types'
import {
  deslocar,
  distribuirComIntervalo,
  distribuirUniforme,
  doInputDataHora,
  formatarDataExibicao,
  paraInputDataHora,
} from '../utils/dataCaptura'
import { ListaPreviaDataHorario } from './ListaPreviaDataHorario'

type ModoData = 'mesma' | 'distribuir' | 'deslocar'
type OrdemDistribuicao = 'data' | 'nome' | 'fila' | 'manual'
type FormaDistribuicao = 'uniforme' | 'intervalo'

const MODOS: Array<{ id: ModoData; titulo: string; descricao: string }> = [
  { id: 'mesma', titulo: 'Mesma data', descricao: 'Todos ficam com a mesma data e horário.' },
  {
    id: 'distribuir',
    titulo: 'Distribuir horários',
    descricao: 'Espalha os arquivos ao longo de um dia, na ordem escolhida.',
  },
  {
    id: 'deslocar',
    titulo: 'Adiantar ou atrasar',
    descricao: 'Soma ou tira horas de cada um (bom para corrigir fuso errado).',
  },
]

export type ItemDataHorario = Pick<ArquivoFilaUpload, 'id' | 'nome' | 'dataCaptura'> & {
  miniaturaUrl?: string | null
  videoUrl?: string | null
  ehVideo?: boolean
}

interface ModalDataHorarioFilaProps {
  aberto: boolean
  itens: ItemDataHorario[]
  onFechar: () => void
  onAplicar: (datas: Record<string, string>) => void
}

function ordenar(
  itens: ItemDataHorario[],
  ordem: OrdemDistribuicao,
  ordemManual: string[]
): ItemDataHorario[] {
  if (ordem === 'fila') return itens
  if (ordem === 'manual') {
    const posicao = (id: string) => {
      const indice = ordemManual.indexOf(id)
      return indice === -1 ? ordemManual.length : indice
    }
    return [...itens].sort((a, b) => posicao(a.id) - posicao(b.id))
  }
  return [...itens].sort((a, b) =>
    ordem === 'nome'
      ? a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true })
      : a.dataCaptura.localeCompare(b.dataCaptura)
  )
}

export const ModalDataHorarioFila = memo(function ModalDataHorarioFila({
  aberto,
  itens,
  onFechar,
  onAplicar,
}: ModalDataHorarioFilaProps) {
  const primeiraData = itens[0]?.dataCaptura ?? ''
  const [modo, setModo] = useState<ModoData>('distribuir')
  const [dataHora, setDataHora] = useState(paraInputDataHora(primeiraData))
  const [dia, setDia] = useState(primeiraData.slice(0, 10))
  const [ordem, setOrdem] = useState<OrdemDistribuicao>('data')
  const [ordemManual, setOrdemManual] = useState<string[]>([])
  const [forma, setForma] = useState<FormaDistribuicao>('uniforme')
  const [inicio, setInicio] = useState('08:30')
  const [fim, setFim] = useState('22:30')
  const [intervalo, setIntervalo] = useState(30)
  const [horasDeslocar, setHorasDeslocar] = useState(-3)
  const [minutosDeslocar, setMinutosDeslocar] = useState(0)

  const resultado = useMemo<Array<{ item: ItemDataHorario; nova: string }>>(() => {
    if (itens.length === 0) return []
    if (modo === 'mesma') {
      const nova = doInputDataHora(dataHora)
      return nova ? itens.map((item) => ({ item, nova })) : []
    }
    if (modo === 'deslocar') {
      const total = horasDeslocar * 60 + minutosDeslocar
      return itens.map((item) => ({ item, nova: deslocar(item.dataCaptura, total) }))
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return []
    const ordenados = ordenar(itens, ordem, ordemManual)
    const datas =
      forma === 'uniforme'
        ? distribuirUniforme(ordenados.length, dia, inicio, fim)
        : distribuirComIntervalo(ordenados.length, dia, inicio, Math.max(1, intervalo))
    return ordenados.map((item, i) => ({ item, nova: datas[i] ?? item.dataCaptura }))
  }, [
    itens,
    modo,
    dataHora,
    dia,
    ordem,
    ordemManual,
    forma,
    inicio,
    fim,
    intervalo,
    horasDeslocar,
    minutosDeslocar,
  ])

  const mover = (origem: number, destino: number) => {
    const ids = resultado.map(({ item }) => item.id)
    const [movido] = ids.splice(origem, 1)
    if (!movido) return
    ids.splice(destino, 0, movido)
    setOrdemManual(ids)
    setOrdem('manual')
  }

  const aplicar = () => {
    onAplicar(Object.fromEntries(resultado.map(({ item, nova }) => [item.id, nova])))
    onFechar()
  }

  return (
    <Dialog.Root
      lazyMount
      unmountOnExit
      open={aberto}
      onOpenChange={(e) => !e.open && onFechar()}
      placement="center"
      size="lg"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner p={4}>
          <Dialog.Content
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderRadius="8px"
            p={5}
          >
            <Dialog.Header p={0} mb={3}>
              <Dialog.Title fontSize="md" fontWeight="semibold">
                Data e horário de {itens.length === 1 ? '1 arquivo' : `${itens.length} arquivos`}
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body p={0}>
              <VStack gap={4} align="stretch">
                <Grid templateColumns={{ base: '1fr', sm: 'repeat(3, 1fr)' }} gap={2}>
                  {MODOS.map((opcao) => (
                    <Box
                      key={opcao.id}
                      as="button"
                      textAlign="left"
                      p={2.5}
                      borderRadius="8px"
                      borderWidth="1px"
                      borderColor={modo === opcao.id ? 'cirqueira.brand.500' : 'border.subtle'}
                      bg={modo === opcao.id ? 'cirqueira.brand.500/10' : 'transparent'}
                      onClick={() => setModo(opcao.id)}
                    >
                      <Text fontSize="sm" fontWeight="semibold">
                        {opcao.titulo}
                      </Text>
                      <Text fontSize="11px" color="fg.subtle">
                        {opcao.descricao}
                      </Text>
                    </Box>
                  ))}
                </Grid>

                {modo === 'mesma' && (
                  <Field.Root>
                    <Field.Label fontSize="xs">Data e horário</Field.Label>
                    <Input
                      type="datetime-local"
                      size="sm"
                      value={dataHora}
                      onChange={(e) => setDataHora(e.target.value)}
                    />
                  </Field.Root>
                )}

                {modo === 'distribuir' && (
                  <Grid templateColumns={{ base: '1fr 1fr', sm: 'repeat(3, 1fr)' }} gap={3}>
                    <Field.Root>
                      <Field.Label fontSize="xs">Dia</Field.Label>
                      <Input
                        type="date"
                        size="sm"
                        value={dia}
                        onChange={(e) => setDia(e.target.value)}
                      />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label fontSize="xs">Ordem</Field.Label>
                      <NativeSelect.Root size="sm">
                        <NativeSelect.Field
                          value={ordem}
                          onChange={(e) => setOrdem(e.target.value as OrdemDistribuicao)}
                        >
                          <option value="data">Pela data atual</option>
                          <option value="nome">Pelo nome do arquivo</option>
                          <option value="fila">Como está na fila</option>
                          {ordemManual.length > 0 && <option value="manual">Do meu jeito</option>}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Field.Root>
                    <Field.Root>
                      <Field.Label fontSize="xs">Como</Field.Label>
                      <NativeSelect.Root size="sm">
                        <NativeSelect.Field
                          value={forma}
                          onChange={(e) => setForma(e.target.value as FormaDistribuicao)}
                        >
                          <option value="uniforme">Entre dois horários</option>
                          <option value="intervalo">Um a cada X minutos</option>
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Field.Root>
                    <Field.Root>
                      <Field.Label fontSize="xs">Começa às</Field.Label>
                      <Input
                        type="time"
                        size="sm"
                        value={inicio}
                        onChange={(e) => setInicio(e.target.value)}
                      />
                    </Field.Root>
                    {forma === 'uniforme' ? (
                      <Field.Root>
                        <Field.Label fontSize="xs">Termina às</Field.Label>
                        <Input
                          type="time"
                          size="sm"
                          value={fim}
                          onChange={(e) => setFim(e.target.value)}
                        />
                      </Field.Root>
                    ) : (
                      <Field.Root>
                        <Field.Label fontSize="xs">Intervalo (minutos)</Field.Label>
                        <Input
                          type="number"
                          min={1}
                          size="sm"
                          value={intervalo}
                          onChange={(e) => setIntervalo(Number(e.target.value) || 1)}
                        />
                      </Field.Root>
                    )}
                  </Grid>
                )}

                {modo === 'deslocar' && (
                  <HStack gap={3} align="flex-end">
                    <Field.Root>
                      <Field.Label fontSize="xs">Horas (use negativo para atrasar)</Field.Label>
                      <Input
                        type="number"
                        size="sm"
                        value={horasDeslocar}
                        onChange={(e) => setHorasDeslocar(Number(e.target.value) || 0)}
                      />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label fontSize="xs">Minutos</Field.Label>
                      <Input
                        type="number"
                        size="sm"
                        value={minutosDeslocar}
                        onChange={(e) => setMinutosDeslocar(Number(e.target.value) || 0)}
                      />
                    </Field.Root>
                  </HStack>
                )}

                <Box borderRadius="8px" borderWidth="1px" borderColor="border.subtle" p={2.5}>
                  <Text fontSize="xs" fontWeight="semibold" mb={1.5}>
                    {modo === 'distribuir'
                      ? 'Prévia (arraste ou use as setas para mudar a ordem)'
                      : 'Prévia'}
                  </Text>
                  <ListaPreviaDataHorario
                    linhas={resultado}
                    onMover={modo === 'distribuir' ? mover : undefined}
                  />
                </Box>

                <HStack justify="flex-end" gap={2}>
                  <Button size="sm" variant="ghost" onClick={onFechar}>
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    colorPalette="brand"
                    disabled={resultado.length === 0}
                    onClick={aplicar}
                  >
                    Aplicar
                  </Button>
                </HStack>
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
