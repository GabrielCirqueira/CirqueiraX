import {
  Box,
  Button,
  Field,
  HStack,
  Input,
  NativeSelect,
  SimpleGrid,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react'
import { memo, useState } from 'react'
import type { AcaoConversao, MetadataOrigem, OpcoesConversaoEscolhidas } from '../types'
import {
  bitrateVideoAlvoKbps,
  qualidadeDoTamanhoAlvo,
  tamanhoAlvoMinimoMb,
} from '../utils/estimativa'
import {
  ACOES,
  CODECS,
  LIMITE_GIF_SEGUNDOS,
  PERFIS,
  PREDEFINICOES_TAMANHO,
  RESOLUCOES,
  TAMANHO_ALVO_MAXIMO_MB,
  formatoPadraoDaAcao,
  formatosDaAcao,
} from '../utils/opcoes'
import { formatarDuracaoLonga, interpretarTempo } from '../utils/tempo'

type ModoReducao = 'perfil' | 'tamanho'

interface PainelOpcoesConversaoProps {
  opcoes: OpcoesConversaoEscolhidas
  videoUnico: MetadataOrigem | null
  onChange: (mudanca: Partial<OpcoesConversaoEscolhidas>) => void
}

function Titulo({ texto, detalhe }: { texto: string; detalhe?: string }) {
  return (
    <VStack align="stretch" gap={0}>
      <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="fg.muted">
        {texto}
      </Text>
      {detalhe && (
        <Text fontSize="11px" color="fg.subtle">
          {detalhe}
        </Text>
      )}
    </VStack>
  )
}

function BotaoOpcao({
  ativo,
  titulo,
  descricao,
  onClick,
}: {
  ativo: boolean
  titulo: string
  descricao?: string
  onClick: () => void
}) {
  return (
    <Button
      h="auto"
      py={2}
      px={3}
      justifyContent="flex-start"
      textAlign="left"
      whiteSpace="normal"
      variant={ativo ? 'solid' : 'outline'}
      colorPalette={ativo ? 'brand' : 'gray'}
      borderRadius="lg"
      aria-pressed={ativo}
      onClick={onClick}
    >
      <VStack align="start" gap={0}>
        <Text fontSize="sm" fontWeight="semibold">
          {titulo}
        </Text>
        {descricao && (
          <Text fontSize="11px" fontWeight="normal" opacity={0.8}>
            {descricao}
          </Text>
        )}
      </VStack>
    </Button>
  )
}

export const PainelOpcoesConversao = memo(function PainelOpcoesConversao({
  opcoes,
  videoUnico,
  onChange,
}: PainelOpcoesConversaoProps) {
  const [modo, setModo] = useState<ModoReducao>(
    opcoes.tamanhoAlvoMb === null ? 'perfil' : 'tamanho'
  )
  const [textoInicio, setTextoInicio] = useState('')
  const [textoFim, setTextoFim] = useState('')
  const formatos = formatosDaAcao(opcoes.acao)
  const ehVideo = opcoes.acao === 'comprimir' || opcoes.acao === 'converter'
  const permiteTamanhoAlvo = opcoes.acao === 'comprimir' && opcoes.formato !== 'webm'
  const mostraQualidade = opcoes.acao !== 'extrair_audio' || opcoes.formato !== 'wav'
  const bitrate = videoUnico ? bitrateVideoAlvoKbps(videoUnico, opcoes) : null
  const minimoMb = videoUnico ? tamanhoAlvoMinimoMb(videoUnico, opcoes) : null

  function escolherAcao(acao: AcaoConversao) {
    onChange({
      acao,
      formato: formatoPadraoDaAcao(acao),
      codec: acao === 'converter' ? 'copiar' : 'h264',
      tamanhoAlvoMb: null,
      removerAudio: false,
    })
    setModo('perfil')
  }

  function escolherModo(novo: ModoReducao) {
    setModo(novo)
    if (novo === 'perfil') onChange({ tamanhoAlvoMb: null })
  }

  function atualizarTempo(campo: 'inicioSegundos' | 'fimSegundos', texto: string) {
    if (campo === 'inicioSegundos') setTextoInicio(texto)
    else setTextoFim(texto)
    onChange({ [campo]: interpretarTempo(texto) })
  }

  return (
    <VStack align="stretch" gap={5}>
      <VStack align="stretch" gap={2}>
        <Titulo texto="O que fazer" />
        <SimpleGrid columns={{ base: 2, md: 4 }} gap={2}>
          {ACOES.map((acao) => (
            <BotaoOpcao
              key={acao.valor}
              ativo={opcoes.acao === acao.valor}
              titulo={acao.rotulo}
              descricao={acao.descricao}
              onClick={() => escolherAcao(acao.valor)}
            />
          ))}
        </SimpleGrid>
      </VStack>

      {opcoes.acao === 'comprimir' && (
        <VStack align="stretch" gap={2}>
          <Titulo texto="Como reduzir" />
          <HStack gap={2}>
            <BotaoOpcao
              ativo={modo === 'perfil'}
              titulo="Por qualidade"
              onClick={() => escolherModo('perfil')}
            />
            {permiteTamanhoAlvo && (
              <BotaoOpcao
                ativo={modo === 'tamanho'}
                titulo="Por tamanho (MB)"
                onClick={() => escolherModo('tamanho')}
              />
            )}
          </HStack>
        </VStack>
      )}

      {opcoes.acao === 'comprimir' && modo === 'tamanho' && permiteTamanhoAlvo && (
        <VStack align="stretch" gap={2}>
          <Titulo
            texto="Tamanho final"
            detalhe="O vídeo é comprimido em duas passadas para chegar o mais perto possível desse tamanho."
          />
          <HStack gap={2} wrap="wrap">
            {PREDEFINICOES_TAMANHO.map((predefinicao) => (
              <Button
                key={predefinicao.megabytes}
                size="xs"
                borderRadius="md"
                variant={opcoes.tamanhoAlvoMb === predefinicao.megabytes ? 'solid' : 'outline'}
                colorPalette={opcoes.tamanhoAlvoMb === predefinicao.megabytes ? 'brand' : 'gray'}
                onClick={() => onChange({ tamanhoAlvoMb: predefinicao.megabytes })}
              >
                {predefinicao.rotulo} · {predefinicao.descricao}
              </Button>
            ))}
          </HStack>
          <Field.Root maxW="220px">
            <Field.Label fontSize="xs">Outro valor (MB)</Field.Label>
            <Input
              type="number"
              min={1}
              max={TAMANHO_ALVO_MAXIMO_MB}
              size="sm"
              borderRadius="lg"
              value={opcoes.tamanhoAlvoMb ?? ''}
              placeholder="Ex.: 80"
              onChange={(evento) => {
                const valor = Number(evento.target.value)
                onChange({ tamanhoAlvoMb: valor > 0 ? Math.floor(valor) : null })
              }}
            />
          </Field.Root>
          {opcoes.tamanhoAlvoMb !== null && videoUnico === null && (
            <Text fontSize="xs" color="fg.muted">
              Cada vídeo marcado será comprimido para esse tamanho. Os que não comportam esse
              tamanho ficam de fora e mostram um aviso no cartão.
            </Text>
          )}
          {opcoes.tamanhoAlvoMb !== null && bitrate !== null && minimoMb !== null && (
            <Text
              fontSize="xs"
              color={opcoes.tamanhoAlvoMb < minimoMb ? 'cirqueira.red.400' : 'fg.muted'}
            >
              {opcoes.tamanhoAlvoMb < minimoMb
                ? `Pequeno demais para este vídeo: use pelo menos ${minimoMb} MB ou reduza a resolução.`
                : `${qualidadeDoTamanhoAlvo(bitrate, videoUnico?.altura ?? 0)} (cerca de ${bitrate} kbps de vídeo).`}
            </Text>
          )}
        </VStack>
      )}

      {mostraQualidade &&
        opcoes.acao !== 'gerar_gif' &&
        (modo === 'perfil' || opcoes.acao !== 'comprimir') && (
          <VStack align="stretch" gap={2}>
            <Titulo texto="Qualidade" />
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={2}>
              {PERFIS.map((perfil) => (
                <BotaoOpcao
                  key={perfil.valor}
                  ativo={opcoes.perfil === perfil.valor}
                  titulo={perfil.rotulo}
                  descricao={perfil.descricao}
                  onClick={() => onChange({ perfil: perfil.valor })}
                />
              ))}
            </SimpleGrid>
          </VStack>
        )}

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={3}>
        {formatos.length > 0 && (
          <Field.Root>
            <Field.Label fontSize="xs">Formato</Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field
                borderRadius="lg"
                value={opcoes.formato}
                onChange={(evento) =>
                  onChange({
                    formato: evento.target.value as OpcoesConversaoEscolhidas['formato'],
                    tamanhoAlvoMb: evento.target.value === 'webm' ? null : opcoes.tamanhoAlvoMb,
                  })
                }
              >
                {formatos.map((formato) => (
                  <option key={formato.valor} value={formato.valor}>
                    {formato.rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
        )}

        {ehVideo && (
          <Field.Root>
            <Field.Label fontSize="xs">Codec</Field.Label>
            <NativeSelect.Root size="sm">
              <NativeSelect.Field
                borderRadius="lg"
                value={opcoes.codec}
                onChange={(evento) =>
                  onChange({ codec: evento.target.value as OpcoesConversaoEscolhidas['codec'] })
                }
              >
                {opcoes.acao === 'converter' && (
                  <option value="copiar">Manter original (instantâneo)</option>
                )}
                {CODECS.map((codec) => (
                  <option key={codec.valor} value={codec.valor}>
                    {codec.rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
        )}

        {opcoes.acao !== 'extrair_audio' && (
          <Field.Root>
            <Field.Label fontSize="xs">
              {opcoes.acao === 'gerar_gif' ? 'Altura do GIF' : 'Resolução'}
            </Field.Label>
            <NativeSelect.Root
              size="sm"
              disabled={opcoes.codec === 'copiar' && opcoes.acao === 'converter'}
            >
              <NativeSelect.Field
                borderRadius="lg"
                value={opcoes.resolucao}
                onChange={(evento) =>
                  onChange({
                    resolucao: evento.target.value as OpcoesConversaoEscolhidas['resolucao'],
                  })
                }
              >
                {RESOLUCOES.filter(
                  (r) => opcoes.acao !== 'gerar_gif' || r.valor !== 'original'
                ).map((resolucao) => (
                  <option key={resolucao.valor} value={resolucao.valor}>
                    {resolucao.rotulo}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
        )}
      </SimpleGrid>

      {ehVideo && (
        <Switch.Root
          size="sm"
          colorPalette="brand"
          checked={opcoes.removerAudio}
          onCheckedChange={(detalhe) => onChange({ removerAudio: detalhe.checked })}
        >
          <Switch.HiddenInput />
          <Switch.Control />
          <Switch.Label fontSize="sm">Remover o áudio (vídeo mudo, arquivo menor)</Switch.Label>
        </Switch.Root>
      )}

      <Box borderTopWidth="1px" pt={4}>
        <VStack align="stretch" gap={2}>
          <Titulo
            texto="Cortar um trecho (opcional)"
            detalhe={
              videoUnico
                ? `Duração: ${formatarDuracaoLonga(videoUnico.duracaoSegundos)}. Use o formato 1:30 ou 0:01:30.${
                    opcoes.acao === 'gerar_gif'
                      ? ` O GIF aceita até ${LIMITE_GIF_SEGUNDOS} segundos.`
                      : ''
                  }`
                : 'Escolha um único vídeo na lista para cortar um trecho.'
            }
          />
          <HStack gap={3}>
            <Field.Root maxW="140px" disabled={!videoUnico}>
              <Field.Label fontSize="xs">Início</Field.Label>
              <Input
                size="sm"
                borderRadius="lg"
                placeholder="0:00"
                value={videoUnico ? textoInicio : ''}
                onChange={(evento) => atualizarTempo('inicioSegundos', evento.target.value)}
              />
            </Field.Root>
            <Field.Root maxW="140px" disabled={!videoUnico}>
              <Field.Label fontSize="xs">Fim</Field.Label>
              <Input
                size="sm"
                borderRadius="lg"
                placeholder={videoUnico ? formatarDuracaoLonga(videoUnico.duracaoSegundos) : '0:00'}
                value={videoUnico ? textoFim : ''}
                onChange={(evento) => atualizarTempo('fimSegundos', evento.target.value)}
              />
            </Field.Root>
          </HStack>
        </VStack>
      </Box>
    </VStack>
  )
})
