import { addToast } from '@/shared/components/ui/toaster'
import {
  Badge,
  Box,
  Button,
  Dialog,
  HStack,
  Portal,
  Spinner,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { KeyRound, Trash2, Upload } from 'lucide-react'
import { type ChangeEvent, memo, useRef, useState } from 'react'
import {
  type SituacaoCookiesRede,
  listarCookiesRedes,
  removerCookiesRede,
  salvarCookiesRede,
} from '../api'

const CHAVE_COOKIES = ['downloads', 'cookies-redes']
const DIAS_AVISO_EXPIRACAO = 7

const PASSOS = [
  'Instale a extensão "Get cookies.txt LOCALLY" ou "Cookie-Editor" no navegador.',
  'Abra o site da rede já logado na conta (de preferência uma conta secundária).',
  'Exporte os cookies (cookies.txt ou JSON) e cole aqui, ou escolha o arquivo.',
]

interface ModalAcessoRedesProps {
  aberto: boolean
  onFechar: () => void
}

function mensagemErro(erro: unknown): string {
  const resposta = (erro as { response?: { data?: { error?: unknown } } })?.response?.data
  return typeof resposta?.error === 'string'
    ? resposta.error
    : 'Não foi possível salvar os cookies.'
}

function SeloSituacao({ rede }: { rede: SituacaoCookiesRede }) {
  if (!rede.configurado) {
    return (
      <Badge size="xs" variant="subtle" colorPalette="gray">
        Sem cookies
      </Badge>
    )
  }
  if (!rede.logado) {
    return (
      <Badge size="xs" variant="subtle" colorPalette="red">
        Expirado
      </Badge>
    )
  }
  if (rede.diasParaExpirar !== null && rede.diasParaExpirar <= DIAS_AVISO_EXPIRACAO) {
    return (
      <Badge size="xs" variant="subtle" colorPalette="amber">
        Expira em {rede.diasParaExpirar} dia(s)
      </Badge>
    )
  }
  return (
    <Badge size="xs" variant="subtle" colorPalette="green">
      Logado
    </Badge>
  )
}

export const ModalAcessoRedes = memo(function ModalAcessoRedes({
  aberto,
  onFechar,
}: ModalAcessoRedesProps) {
  const queryClient = useQueryClient()
  const [redeEditando, setRedeEditando] = useState<string | null>(null)
  const [conteudo, setConteudo] = useState('')
  const inputArquivoRef = useRef<HTMLInputElement>(null)

  const { data: redes = [], isLoading } = useQuery({
    queryKey: CHAVE_COOKIES,
    queryFn: listarCookiesRedes,
    enabled: aberto,
  })

  const salvar = useMutation({
    mutationFn: ({ plataforma, texto }: { plataforma: string; texto: string }) =>
      salvarCookiesRede(plataforma, texto),
    onSuccess: (rede) => {
      addToast({ title: `Cookies do ${rede.nome} salvos`, type: 'success' })
      setRedeEditando(null)
      setConteudo('')
      queryClient.invalidateQueries({ queryKey: CHAVE_COOKIES })
    },
    onError: (erro) => addToast({ title: mensagemErro(erro), type: 'error' }),
  })

  const remover = useMutation({
    mutationFn: removerCookiesRede,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHAVE_COOKIES }),
  })

  const aoEscolherArquivo = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (arquivo) setConteudo(await arquivo.text())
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
                Acesso às redes
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body p={0}>
              <VStack gap={4} align="stretch">
                <Text fontSize="sm" color="fg.muted">
                  Vídeos públicos baixam sem login. Para posts que pedem login (stories, grupos,
                  perfis fechados ou quando a rede bloqueia o servidor), cadastre os cookies de uma
                  conta logada.
                </Text>
                <VStack as="ol" gap={1} align="stretch" ps={4} listStyleType="decimal">
                  {PASSOS.map((passo) => (
                    <Text as="li" key={passo} fontSize="xs" color="fg.subtle">
                      {passo}
                    </Text>
                  ))}
                </VStack>

                {isLoading && <Spinner size="sm" alignSelf="center" />}

                <VStack gap={2} align="stretch">
                  {redes.map((rede) => (
                    <Box
                      key={rede.plataforma}
                      p={3}
                      borderRadius="8px"
                      borderWidth="1px"
                      borderColor="border.subtle"
                    >
                      <HStack justify="space-between" gap={2} flexWrap="wrap">
                        <HStack gap={2}>
                          <Text fontSize="sm" fontWeight="semibold">
                            {rede.nome}
                          </Text>
                          <SeloSituacao rede={rede} />
                        </HStack>
                        <HStack gap={1}>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setRedeEditando(
                                redeEditando === rede.plataforma ? null : rede.plataforma
                              )
                              setConteudo('')
                            }}
                          >
                            <KeyRound size={12} />
                            {rede.configurado ? 'Trocar' : 'Cadastrar'}
                          </Button>
                          {rede.configurado && (
                            <Button
                              size="xs"
                              variant="ghost"
                              colorPalette="red"
                              disabled={remover.isPending}
                              onClick={() => remover.mutate(rede.plataforma)}
                              aria-label={`Apagar cookies do ${rede.nome}`}
                            >
                              <Trash2 size={12} />
                            </Button>
                          )}
                        </HStack>
                      </HStack>
                      {rede.atualizadoEm && (
                        <Text fontSize="11px" color="fg.subtle" mt={1}>
                          {rede.quantidade} cookies • enviados em{' '}
                          {new Date(rede.atualizadoEm).toLocaleDateString('pt-BR')}
                          {rede.expiraEm &&
                            ` • login vale até ${new Date(rede.expiraEm).toLocaleDateString('pt-BR')}`}
                        </Text>
                      )}

                      {redeEditando === rede.plataforma && (
                        <VStack gap={2} align="stretch" mt={3}>
                          <Textarea
                            value={conteudo}
                            onChange={(e) => setConteudo(e.target.value)}
                            placeholder="Cole aqui o cookies.txt ou o JSON exportado"
                            fontFamily="mono"
                            fontSize="11px"
                            rows={6}
                          />
                          <input
                            ref={inputArquivoRef}
                            type="file"
                            accept=".txt,.json,text/plain,application/json"
                            onChange={aoEscolherArquivo}
                            hidden
                          />
                          <HStack justify="space-between">
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => inputArquivoRef.current?.click()}
                            >
                              <Upload size={12} />
                              Escolher arquivo
                            </Button>
                            <Button
                              size="xs"
                              colorPalette="brand"
                              disabled={!conteudo.trim() || salvar.isPending}
                              onClick={() =>
                                salvar.mutate({ plataforma: rede.plataforma, texto: conteudo })
                              }
                            >
                              {salvar.isPending ? 'Salvando...' : 'Salvar cookies'}
                            </Button>
                          </HStack>
                        </VStack>
                      )}
                    </Box>
                  ))}
                </VStack>
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
