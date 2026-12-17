export interface DownloadServico {
  rotulo: string
  url: string
  externo?: boolean
}

export interface PassoInstalacao {
  texto: string
  comando?: string
}

export interface RoteiroInstalacao {
  titulo: string
  passos: PassoInstalacao[]
}

export interface LigacaoServico {
  rotulo: string
  rota: string
}

export interface ServicoExterno {
  id: string
  nome: string
  categoria: string
  plataformas: string[]
  versao: string
  logo: string
  marca?: [string, string]
  resumo: string
  comoFunciona: string[]
  recursos: string[]
  requisitos: string[]
  downloads: DownloadServico[]
  roteiros: RoteiroInstalacao[]
  atualizar: string[]
  remover: string[]
  avisos: string[]
  ligacao?: LigacaoServico
}

export interface ServicoSemInstalacao {
  id: string
  nome: string
  resumo: string
  detalhes: string[]
}
