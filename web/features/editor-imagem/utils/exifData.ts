const BYTES_LEITURA_EXIF = 256 * 1024
const MARCADOR_SOI = 0xffd8
const MARCADOR_APP0 = 0xffe0
const MARCADOR_APP1 = 0xffe1
const MARCADOR_SOS = 0xffda
const ASSINATURA_EXIF = 'Exif\0\0'
const PREFIXO_EXIF = 'Exif'
const TAMANHO_ASSINATURA_EXIF = 6
const ORDEM_INTEL = 0x4949
const ORDEM_MOTOROLA = 0x4d4d
const TAG_PONTEIRO_EXIF = 0x8769
const TAG_DATA_HORA = 0x0132
const TAG_VERSAO_EXIF = 0x9000
const TAG_DATA_ORIGINAL = 0x9003
const TAG_DATA_DIGITALIZADA = 0x9004
const TAG_FUSO_ORIGINAL = 0x9011
const TIPO_ASCII = 2
const TIPO_LONG = 4
const TIPO_UNDEFINED = 7
const TAMANHO_ENTRADA_IFD = 12
const TAMANHO_DATA_EXIF = 20
const TAMANHO_FUSO_EXIF = 7
const VERSAO_EXIF = '0232'
const PADRAO_DATA_EXIF = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/

function lerAscii(visao: DataView, inicio: number, tamanho: number): string {
  let texto = ''
  for (let i = 0; i < tamanho && inicio + i < visao.byteLength; i += 1) {
    const codigo = visao.getUint8(inicio + i)
    if (codigo === 0) break
    texto += String.fromCharCode(codigo)
  }
  return texto
}

function procurarTag(
  visao: DataView,
  inicioTiff: number,
  posicaoIfd: number,
  tag: number,
  intel: boolean
): { tipo: number; quantidade: number; valor: number } | null {
  if (posicaoIfd + 2 > visao.byteLength) return null
  const total = visao.getUint16(posicaoIfd, intel)
  for (let i = 0; i < total; i += 1) {
    const entrada = posicaoIfd + 2 + i * TAMANHO_ENTRADA_IFD
    if (entrada + TAMANHO_ENTRADA_IFD > visao.byteLength) return null
    if (visao.getUint16(entrada, intel) !== tag) continue
    return {
      tipo: visao.getUint16(entrada + 2, intel),
      quantidade: visao.getUint32(entrada + 4, intel),
      valor: inicioTiff + visao.getUint32(entrada + 8, intel),
    }
  }
  return null
}

function lerDataDaTag(
  visao: DataView,
  inicioTiff: number,
  posicaoIfd: number,
  tag: number,
  intel: boolean
): string | null {
  const entrada = procurarTag(visao, inicioTiff, posicaoIfd, tag, intel)
  if (!entrada || entrada.tipo !== TIPO_ASCII) return null
  const partes = lerAscii(visao, entrada.valor, entrada.quantidade).match(PADRAO_DATA_EXIF)
  if (!partes) return null
  const [, ano, mes, dia, hora, minuto, segundo] = partes
  if (Number(ano) < 1990 || Number(mes) < 1 || Number(dia) < 1) return null
  return `${ano}-${mes}-${dia} ${hora}:${minuto}:${segundo}`
}

function lerDataDoTiff(visao: DataView, inicioTiff: number): string | null {
  const ordem = visao.getUint16(inicioTiff)
  if (ordem !== ORDEM_INTEL && ordem !== ORDEM_MOTOROLA) return null
  const intel = ordem === ORDEM_INTEL
  const ifd0 = inicioTiff + visao.getUint32(inicioTiff + 4, intel)
  const ponteiroExif = procurarTag(visao, inicioTiff, ifd0, TAG_PONTEIRO_EXIF, intel)
  const original = ponteiroExif
    ? (lerDataDaTag(visao, inicioTiff, ponteiroExif.valor, TAG_DATA_ORIGINAL, intel) ??
      lerDataDaTag(visao, inicioTiff, ponteiroExif.valor, TAG_DATA_DIGITALIZADA, intel))
    : null
  return original ?? lerDataDaTag(visao, inicioTiff, ifd0, TAG_DATA_HORA, intel)
}

/**
 * Lê a data em que a foto foi tirada (DateTimeOriginal) do EXIF de um JPEG, no horário da câmera.
 */
export async function lerDataExifJpeg(arquivo: Blob): Promise<string | null> {
  const visao = new DataView(await arquivo.slice(0, BYTES_LEITURA_EXIF).arrayBuffer())
  if (visao.byteLength < 4 || visao.getUint16(0) !== MARCADOR_SOI) return null

  let posicao = 2
  while (posicao + 4 <= visao.byteLength) {
    const marcador = visao.getUint16(posicao)
    if (marcador === MARCADOR_SOS || (marcador & 0xff00) !== 0xff00) return null
    const tamanho = visao.getUint16(posicao + 2)
    const inicioDados = posicao + 4
    if (
      marcador === MARCADOR_APP1 &&
      lerAscii(visao, inicioDados, TAMANHO_ASSINATURA_EXIF) === PREFIXO_EXIF
    ) {
      try {
        return lerDataDoTiff(visao, inicioDados + TAMANHO_ASSINATURA_EXIF)
      } catch {
        return null
      }
    }
    posicao += 2 + tamanho
  }
  return null
}

function textoExif(data: string): string {
  return data.replace(/^(\d{4})-(\d{2})-(\d{2})/, '$1:$2:$3').slice(0, TAMANHO_DATA_EXIF - 1)
}

function fusoDaData(data: string): string {
  const [dia = '', hora = '00:00:00'] = data.split(' ')
  const [ano, mes, d] = dia.split('-').map(Number)
  const [h, m, s] = hora.split(':').map(Number)
  const minutos = -new Date(
    ano ?? 2000,
    (mes ?? 1) - 1,
    d ?? 1,
    h ?? 0,
    m ?? 0,
    s ?? 0
  ).getTimezoneOffset()
  const sinal = minutos < 0 ? '-' : '+'
  const absoluto = Math.abs(minutos)
  return `${sinal}${String(Math.floor(absoluto / 60)).padStart(2, '0')}:${String(absoluto % 60).padStart(2, '0')}`
}

function montarSegmentoExif(data: string): Uint8Array<ArrayBuffer> {
  const dataExif = textoExif(data)
  const fuso = fusoDaData(data)
  const inicioIfd0 = 8
  const entradasIfd0 = 2
  const inicioIfdExif = inicioIfd0 + 2 + entradasIfd0 * TAMANHO_ENTRADA_IFD + 4
  const entradasExif = 4
  const inicioDados = inicioIfdExif + 2 + entradasExif * TAMANHO_ENTRADA_IFD + 4
  const posicaoDataHora = inicioDados
  const posicaoOriginal = posicaoDataHora + TAMANHO_DATA_EXIF
  const posicaoDigitalizada = posicaoOriginal + TAMANHO_DATA_EXIF
  const posicaoFuso = posicaoDigitalizada + TAMANHO_DATA_EXIF
  const tamanhoTiff = posicaoFuso + TAMANHO_FUSO_EXIF + 1

  const tiff = new DataView(new ArrayBuffer(tamanhoTiff))
  const escreverTexto = (posicao: number, texto: string) => {
    for (let i = 0; i < texto.length; i += 1) tiff.setUint8(posicao + i, texto.charCodeAt(i))
  }
  const escreverEntrada = (
    posicao: number,
    tag: number,
    tipo: number,
    quantidade: number,
    valor: number
  ) => {
    tiff.setUint16(posicao, tag)
    tiff.setUint16(posicao + 2, tipo)
    tiff.setUint32(posicao + 4, quantidade)
    tiff.setUint32(posicao + 8, valor)
  }

  tiff.setUint16(0, ORDEM_MOTOROLA)
  tiff.setUint16(2, 0x2a)
  tiff.setUint32(4, inicioIfd0)

  tiff.setUint16(inicioIfd0, entradasIfd0)
  escreverEntrada(inicioIfd0 + 2, TAG_DATA_HORA, TIPO_ASCII, TAMANHO_DATA_EXIF, posicaoDataHora)
  escreverEntrada(inicioIfd0 + 14, TAG_PONTEIRO_EXIF, TIPO_LONG, 1, inicioIfdExif)

  tiff.setUint16(inicioIfdExif, entradasExif)
  escreverEntrada(inicioIfdExif + 2, TAG_VERSAO_EXIF, TIPO_UNDEFINED, VERSAO_EXIF.length, 0)
  escreverTexto(inicioIfdExif + 2 + 8, VERSAO_EXIF)
  escreverEntrada(
    inicioIfdExif + 14,
    TAG_DATA_ORIGINAL,
    TIPO_ASCII,
    TAMANHO_DATA_EXIF,
    posicaoOriginal
  )
  escreverEntrada(
    inicioIfdExif + 26,
    TAG_DATA_DIGITALIZADA,
    TIPO_ASCII,
    TAMANHO_DATA_EXIF,
    posicaoDigitalizada
  )
  escreverEntrada(inicioIfdExif + 38, TAG_FUSO_ORIGINAL, TIPO_ASCII, TAMANHO_FUSO_EXIF, posicaoFuso)

  escreverTexto(posicaoDataHora, dataExif)
  escreverTexto(posicaoOriginal, dataExif)
  escreverTexto(posicaoDigitalizada, dataExif)
  escreverTexto(posicaoFuso, fuso)

  const tamanhoSegmento = 2 + TAMANHO_ASSINATURA_EXIF + tamanhoTiff
  const segmento = new Uint8Array(new ArrayBuffer(2 + tamanhoSegmento))
  const visao = new DataView(segmento.buffer)
  visao.setUint16(0, MARCADOR_APP1)
  visao.setUint16(2, tamanhoSegmento)
  for (let i = 0; i < TAMANHO_ASSINATURA_EXIF; i += 1) {
    segmento[4 + i] = ASSINATURA_EXIF.charCodeAt(i)
  }
  segmento.set(new Uint8Array(tiff.buffer), 4 + TAMANHO_ASSINATURA_EXIF)
  return segmento
}

/**
 * Grava a data (horário local, "AAAA-MM-DD HH:MM:SS") no EXIF de um JPEG gerado pelo navegador,
 * que sai sem metadados. Fica logo depois do cabeçalho JFIF.
 */
export async function gravarDataExifJpeg(jpeg: Blob, data: string): Promise<Blob> {
  const cabecalho = new DataView(await jpeg.slice(0, 64).arrayBuffer())
  if (cabecalho.byteLength < 4 || cabecalho.getUint16(0) !== MARCADOR_SOI) return jpeg
  const temJfif = cabecalho.getUint16(2) === MARCADOR_APP0
  const fimCabecalho = temJfif ? 4 + cabecalho.getUint16(4) : 2
  return new Blob(
    [jpeg.slice(0, fimCabecalho), montarSegmentoExif(data), jpeg.slice(fimCabecalho)],
    { type: 'image/jpeg' }
  )
}
