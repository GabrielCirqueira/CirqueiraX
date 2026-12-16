export const ROTA_EDITOR_VIDEO = '/editor-video'
export const ROTA_PROJETOS_MIDIAS = '/editor-midias'
export const ROTA_NOVO_PROJETO_MIDIAS = '/editor-midias/novo'

export function montarRotaProjetoMidias(uuid: string): string {
  return `${ROTA_PROJETOS_MIDIAS}/${uuid}`
}
