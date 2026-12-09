import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'
import { defineConfig } from 'vite'
import symfonyPlugin from 'vite-plugin-symfony'
import tsconfigPaths from 'vite-tsconfig-paths'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const PASTAS_PDFJS = ['cmaps', 'standard_fonts', 'wasm', 'iccs']

function recursosOffline() {
  return {
    name: 'recursos-offline',
    apply: 'build',
    generateBundle(_opcoes, pacote) {
      const arquivos = Object.keys(pacote).filter(
        (nome) => !nome.startsWith('.vite/') && !nome.endsWith('.map')
      )
      const origemPdfjs = path.resolve(__dirname, '..', '..', 'node_modules', 'pdfjs-dist')
      for (const pasta of PASTAS_PDFJS) {
        const diretorio = path.join(origemPdfjs, pasta)
        if (!fs.existsSync(diretorio)) continue
        for (const nome of fs.readdirSync(diretorio)) {
          const caminho = path.join(diretorio, nome)
          if (!fs.statSync(caminho).isFile()) continue
          this.emitFile({
            type: 'asset',
            fileName: `pdfjs/${pasta}/${nome}`,
            source: fs.readFileSync(caminho),
          })
        }
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sw-assets.json',
        source: JSON.stringify({ geradoEm: new Date().toISOString(), arquivos }),
      })
    },
  }
}

const PASTA_EXTENSOES = path.resolve(__dirname, '..', '..', 'extensao')
const EXTENSOES_PARA_PACOTE = [
  { pasta: 'youtube-music', prefixoZip: 'cirqueirax-youtube-music' },
  { pasta: 'ytm-spotify-skin', prefixoZip: 'ytm-spotify-skin' },
]
const DATA_DOS_ZERO = 0x21
const ASSINATURA_LOCAL = 0x04034b50
const ASSINATURA_CENTRAL = 0x02014b50
const ASSINATURA_FIM = 0x06054b50
const VERSAO_ZIP = 20
const METODO_DEFLATE = 8

function listarArquivos(pasta, base = pasta) {
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(pasta, entrada.name)
    if (entrada.isDirectory()) return listarArquivos(caminho, base)
    return [{ nome: path.relative(base, caminho).split(path.sep).join('/'), caminho }]
  })
}

function montarZip(arquivos) {
  const locais = []
  const centrais = []
  let deslocamento = 0
  for (const { nome, caminho } of arquivos) {
    const dados = fs.readFileSync(caminho)
    const comprimido = zlib.deflateRawSync(dados)
    const nomeBytes = Buffer.from(nome, 'utf8')
    const crc = zlib.crc32(dados)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(ASSINATURA_LOCAL, 0)
    local.writeUInt16LE(VERSAO_ZIP, 4)
    local.writeUInt16LE(METODO_DEFLATE, 8)
    local.writeUInt16LE(DATA_DOS_ZERO, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(comprimido.length, 18)
    local.writeUInt32LE(dados.length, 22)
    local.writeUInt16LE(nomeBytes.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(ASSINATURA_CENTRAL, 0)
    central.writeUInt16LE(VERSAO_ZIP, 4)
    central.writeUInt16LE(VERSAO_ZIP, 6)
    central.writeUInt16LE(METODO_DEFLATE, 10)
    central.writeUInt16LE(DATA_DOS_ZERO, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(comprimido.length, 20)
    central.writeUInt32LE(dados.length, 24)
    central.writeUInt16LE(nomeBytes.length, 28)
    central.writeUInt32LE(deslocamento, 42)
    locais.push(local, nomeBytes, comprimido)
    centrais.push(central, nomeBytes)
    deslocamento += local.length + nomeBytes.length + comprimido.length
  }
  const diretorio = Buffer.concat(centrais)
  const fim = Buffer.alloc(22)
  fim.writeUInt32LE(ASSINATURA_FIM, 0)
  fim.writeUInt16LE(arquivos.length, 8)
  fim.writeUInt16LE(arquivos.length, 10)
  fim.writeUInt32LE(diretorio.length, 12)
  fim.writeUInt32LE(deslocamento, 16)
  return Buffer.concat([...locais, diretorio, fim])
}

function pacoteExtensoes() {
  return {
    name: 'pacote-extensoes',
    apply: 'build',
    generateBundle() {
      for (const { pasta, prefixoZip } of EXTENSOES_PARA_PACOTE) {
        const caminhoPasta = path.join(PASTA_EXTENSOES, pasta)
        const manifesto = JSON.parse(fs.readFileSync(path.join(caminhoPasta, 'manifest.json'), 'utf8'))
        this.emitFile({
          type: 'asset',
          fileName: `extensao/${prefixoZip}-${manifesto.version}.zip`,
          source: montarZip(listarArquivos(caminhoPasta)),
        })
      }
    },
  }
}

const PASTA_LETRA_PAINEL = path.resolve(__dirname, '..', '..', 'letra-painel')
const TAMANHO_BLOCO_TAR = 512

function campoOctal(valor, tamanho) {
  return `${valor.toString(8).padStart(tamanho - 1, '0')}\0`
}

function cabecalhoTar(nome, tamanho, modo) {
  const cabecalho = Buffer.alloc(TAMANHO_BLOCO_TAR)
  cabecalho.write(nome, 0, 100, 'utf8')
  cabecalho.write(campoOctal(modo, 8), 100)
  cabecalho.write(campoOctal(0, 8), 108)
  cabecalho.write(campoOctal(0, 8), 116)
  cabecalho.write(campoOctal(tamanho, 12), 124)
  cabecalho.write(campoOctal(0, 12), 136)
  cabecalho.fill(' ', 148, 156)
  cabecalho.write('0', 156)
  cabecalho.write('ustar\u000000', 257)
  const soma = cabecalho.reduce((total, byte) => total + byte, 0)
  cabecalho.write(`${soma.toString(8).padStart(6, '0')}\0 `, 148)
  return cabecalho
}

function montarTarGz(arquivos) {
  const blocos = arquivos.flatMap(({ nome, caminho }) => {
    const dados = fs.readFileSync(caminho)
    const modo = nome.endsWith('.sh') || nome.endsWith('letra_painel.py') ? 0o755 : 0o644
    const sobra = (TAMANHO_BLOCO_TAR - (dados.length % TAMANHO_BLOCO_TAR)) % TAMANHO_BLOCO_TAR
    return [cabecalhoTar(nome, dados.length, modo), dados, Buffer.alloc(sobra)]
  })
  return zlib.gzipSync(Buffer.concat([...blocos, Buffer.alloc(TAMANHO_BLOCO_TAR * 2)]))
}

function pacoteLetraPainel() {
  return {
    name: 'pacote-letra-painel',
    apply: 'build',
    generateBundle() {
      const versao = fs.readFileSync(path.join(PASTA_LETRA_PAINEL, 'VERSAO'), 'utf8').trim()
      const arquivos = listarArquivos(PASTA_LETRA_PAINEL).filter(
        ({ nome }) => !nome.includes('__pycache__')
      )
      const instalador = fs.readFileSync(
        path.join(PASTA_LETRA_PAINEL, 'servico', 'instalar.sh'),
        'utf8'
      )
      this.emitFile({
        type: 'asset',
        fileName: `letra-painel/cirqueirax-letra-painel-${versao}.tar.gz`,
        source: montarTarGz(arquivos),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'letra-painel/instalar.sh',
        source: instalador.replace('__VERSAO__', versao),
      })
    },
  }
}

const RAIZ_REPOSITORIO = path.resolve(__dirname, '..', '..')
const FERRAMENTAS_PARA_PACOTE = [
  { pasta: 'cirqueirashot', prefixo: 'cirqueirax-shot', raizNoPacote: 'CirqueiraShot', formato: 'tar' },
  { pasta: 'clipv', prefixo: 'cirqueirax-clipv', raizNoPacote: 'ClipV', formato: 'tar' },
  { pasta: 'agente', prefixo: 'cirqueirax-agente', raizNoPacote: 'agente', formato: 'zip' },
]
const NOMES_FORA_DO_PACOTE = ['__pycache__', '.venv', 'node_modules']

function arquivoPermitidoNoPacote(nome) {
  const partes = nome.split('/')
  if (partes.some((parte) => NOMES_FORA_DO_PACOTE.includes(parte))) return false
  const arquivo = partes[partes.length - 1]
  if (arquivo.endsWith('.pyc') || arquivo.endsWith('.log')) return false
  return !arquivo.startsWith('.env') || arquivo.endsWith('.example')
}

function pacoteFerramentas() {
  return {
    name: 'pacote-ferramentas',
    apply: 'build',
    generateBundle() {
      for (const { pasta, prefixo, raizNoPacote, formato } of FERRAMENTAS_PARA_PACOTE) {
        const caminhoPasta = path.join(RAIZ_REPOSITORIO, pasta)
        const versao = fs.readFileSync(path.join(caminhoPasta, 'VERSAO'), 'utf8').trim()
        const arquivos = listarArquivos(caminhoPasta)
          .filter(({ nome }) => arquivoPermitidoNoPacote(nome))
          .map(({ nome, caminho }) => ({ nome: `${raizNoPacote}/${nome}`, caminho }))
        const extensao = formato === 'tar' ? 'tar.gz' : 'zip'
        this.emitFile({
          type: 'asset',
          fileName: `ferramentas/${prefixo}-${versao}.${extensao}`,
          source: formato === 'tar' ? montarTarGz(arquivos) : montarZip(arquivos),
        })
      }
    },
  }
}

const frontendPort = Number.parseInt(process.env.FRONTEND_PORT ?? '', 10) || 5173

export default defineConfig((config) => ({
  plugins: [
    tailwindcss(),
    react(),
    symfonyPlugin(),
    recursosOffline(),
    pacoteExtensoes(),
    pacoteLetraPainel(),
    pacoteFerramentas(),
    tsconfigPaths({
      projects: [path.resolve(__dirname, '..', '..', 'tsconfig.json')],
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        app: './web/main.tsx',
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'vendor-charts'
            }
            if (id.includes('@chakra-ui') || id.includes('@emotion')) {
              return 'vendor-ui'
            }
            if (id.includes('@tanstack/react-query') || id.includes('axios')) {
              return 'vendor-query'
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons'
            }
          }
        },
      },
    },
    sourcemap: config.mode === 'development',
  },
  server: {
    cors: true,
    host: true,
    hmr: {
      host: 'localhost',
      port: frontendPort,
    },
    port: frontendPort,
  },
}))
