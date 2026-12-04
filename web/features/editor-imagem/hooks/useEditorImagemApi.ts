import type { CategoriaOpcao } from '@/features/downloads-video/types'
import { addToast } from '@/shared/components/ui/toaster'
import { usuarioPossuiPermissao } from '@/shared/utils/funcionalidadesSistema'
import { useAuthStore } from '@/stores'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apagarProjetoImagem,
  baixarArquivoDaMidia,
  baixarBaseProjetoImagem,
  baixarCamadaProjetoImagem,
  baixarMiniaturaProjetoImagem,
  detalharMidiaParaEdicao,
  detalharProjetoImagem,
  duplicarProjetoImagem,
  listarProjetosImagem,
  renomearProjetoImagem,
  salvarEdicaoImagem,
  salvarProjetoImagem,
} from '../api'
import type {
  AjustesImagem,
  Anotacao,
  ImagemEditor,
  ProjetoEditorImagemDetalhe,
  RecursoImagemCamada,
  SalvarEdicaoInput,
  SalvarProjetoImagemInput,
} from '../types'
import { normalizarAjustesImagem } from '../utils/ajustesImagem'
import { baixarArquivo } from '../utils/areaTransferencia'
import {
  criarImagemEditor,
  criarRecursoImagemCamada,
  criarTelaEmBranco,
  nomeDaMidia,
} from '../utils/carregamentoImagem'
import { COR_FUNDO_TELA_PADRAO } from '../utils/constantesEditor'
import { sanitizarNomeArquivo } from '../utils/exportacaoImagem'

const CHAVES_INVALIDADAS_AO_SALVAR_MIDIA = [['prints'], ['central-midias'], ['media-itens']]
const CHAVE_PROJETOS = ['editor-imagem', 'projetos'] as const

export interface ProjetoCarregado {
  projeto: ProjetoEditorImagemDetalhe
  imagem: ImagemEditor
  anotacoes: Anotacao[]
  recursos: RecursoImagemCamada[]
  ajustes: AjustesImagem
}

export function useImagemDaMidia(uuid: string | null) {
  return useQuery({
    queryKey: ['editor-imagem', 'midia', uuid],
    enabled: Boolean(uuid),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
    retry: false,
    queryFn: async () => {
      const midiaUuid = uuid ?? ''
      const [mediaItem, conteudo] = await Promise.all([
        detalharMidiaParaEdicao(midiaUuid),
        baixarArquivoDaMidia(midiaUuid),
      ])
      return criarImagemEditor(conteudo, nomeDaMidia(mediaItem), midiaUuid)
    },
  })
}

export function useProjetosImagem(pagina: number, limite: number, busca: string) {
  return useQuery({
    queryKey: [...CHAVE_PROJETOS, pagina, limite, busca],
    queryFn: () => listarProjetosImagem(pagina, limite, busca),
    staleTime: 30_000,
  })
}

export function useMiniaturaProjetoImagem(uuid: string, atualizadoEm: string, habilitado: boolean) {
  return useQuery({
    queryKey: ['editor-imagem', 'miniatura', uuid, atualizadoEm],
    enabled: habilitado,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      const blob = await baixarMiniaturaProjetoImagem(uuid)
      return URL.createObjectURL(blob)
    },
  })
}

async function montarProjetoCarregado(uuid: string): Promise<ProjetoCarregado> {
  const projeto = await detalharProjetoImagem(uuid)
  const cena = projeto.estadoCena
  const anotacoes = Array.isArray(cena.anotacoes) ? cena.anotacoes : []

  const promessaImagem = projeto.temImagemBase
    ? baixarBaseProjetoImagem(uuid).then((blob) =>
        criarImagemEditor(blob, projeto.titulo, projeto.mediaItemOrigemUuid)
      )
    : criarTelaEmBranco(
        cena.tela ?? {
          largura: projeto.largura,
          altura: projeto.altura,
          corFundo: COR_FUNDO_TELA_PADRAO,
        },
        projeto.titulo
      )

  const nomesPorImagemId = new Map<string, string>()
  for (const anotacao of anotacoes) {
    if (anotacao.tipo === 'imagem') {
      nomesPorImagemId.set(anotacao.imagemId, anotacao.nomeArquivo)
    }
  }

  const promessasCamadas = projeto.camadasImagemIds.map(async (imagemId) => {
    const blob = await baixarCamadaProjetoImagem(uuid, imagemId)
    return criarRecursoImagemCamada(blob, nomesPorImagemId.get(imagemId) ?? null, imagemId)
  })

  const [imagem, recursos] = await Promise.all([promessaImagem, Promise.all(promessasCamadas)])
  return { projeto, imagem, anotacoes, recursos, ajustes: normalizarAjustesImagem(cena.ajustes) }
}

export function useAbrirProjetoImagem() {
  return useMutation({
    mutationFn: (uuid: string) => montarProjetoCarregado(uuid),
    onError: () => {
      addToast({
        title: 'Não foi possível abrir o projeto',
        description: 'Tente novamente em instantes.',
        color: 'danger',
      })
    },
  })
}

export function useSalvarProjetoImagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (entrada: SalvarProjetoImagemInput) => salvarProjetoImagem(entrada),
    onSuccess: (_projeto, entrada) => {
      queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS })
      addToast({
        title: entrada.projetoUuid ? 'Projeto atualizado' : 'Projeto salvo no histórico',
        description: 'Você pode voltar e reeditar todas as camadas quando quiser.',
        color: 'success',
      })
    },
    onError: () => {
      addToast({
        title: 'Não foi possível salvar o projeto',
        description: 'Tente novamente em instantes.',
        color: 'danger',
      })
    },
  })
}

export function useRenomearProjetoImagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ uuid, titulo }: { uuid: string; titulo: string }) =>
      renomearProjetoImagem(uuid, titulo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS })
      addToast({ title: 'Título atualizado', color: 'success' })
    },
    onError: () => {
      addToast({ title: 'Não foi possível renomear o projeto', color: 'danger' })
    },
  })
}

export function useDuplicarProjetoImagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => duplicarProjetoImagem(uuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS })
      addToast({ title: 'Projeto duplicado', color: 'success' })
    },
    onError: () => {
      addToast({ title: 'Não foi possível duplicar o projeto', color: 'danger' })
    },
  })
}

export function useApagarProjetoImagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => apagarProjetoImagem(uuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS })
      addToast({ title: 'Projeto removido do histórico', color: 'success' })
    },
    onError: () => {
      addToast({ title: 'Não foi possível remover o projeto', color: 'danger' })
    },
  })
}

export function useBaixarProjetoSalvo() {
  return useMutation({
    mutationFn: async ({ uuid, titulo }: { uuid: string; titulo: string }) => {
      const blob = await baixarMiniaturaProjetoImagem(uuid)
      baixarArquivo(blob, sanitizarNomeArquivo(titulo))
    },
    onError: () => {
      addToast({ title: 'Não foi possível baixar a imagem', color: 'danger' })
    },
  })
}

export function useSalvarEdicao(categorias: CategoriaOpcao[]) {
  const queryClient = useQueryClient()
  const usuario = useAuthStore((s) => s.usuario)
  const podeGoogleFotos = usuarioPossuiPermissao(usuario, 'google_fotos')

  return useMutation({
    mutationFn: (entrada: SalvarEdicaoInput) => salvarEdicaoImagem(entrada),
    onSuccess: (_mediaItem, entrada) => {
      for (const chave of CHAVES_INVALIDADAS_AO_SALVAR_MIDIA) {
        queryClient.invalidateQueries({ queryKey: chave })
      }
      const categoria = categorias.find((item) => item.uuid === entrada.categoriaId)
      addToast({
        title:
          podeGoogleFotos && categoria?.googlePhotosAlbumId
            ? 'Imagem salva e a caminho do Google Fotos'
            : 'Imagem salva na Central de Mídias',
        description: categoria
          ? `Categoria "${categoria.nome}".`
          : 'Ficou sem categoria. Ela aparece na Central de Mídias.',
        color: 'success',
      })
    },
    onError: () => {
      addToast({
        title: 'Não foi possível salvar a imagem',
        description: 'Tente novamente. Se continuar, baixe a imagem para não perder a edição.',
        color: 'danger',
      })
    },
  })
}
