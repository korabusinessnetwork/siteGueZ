// Preparo de vídeo no navegador de quem envia, antes de ir para o painel (ADR-007).
import { MAX_CAPA, MAX_TOPO, TIPOS_TOPO } from '../constants/midia.js'

const LADO_MAXIMO = 720

// Um quadro do vídeo em JPEG. `origem` é um File ou o endereço do vídeo no site.
export const gerarCapa = async (origem) => (await capturarQuadro(origem)).capa

async function capturarQuadro(origem) {
  const url = typeof origem === 'string' ? origem : URL.createObjectURL(origem)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  try {
    await new Promise((resolve, reject) => {
      const prazo = setTimeout(() => reject(new Error('demorou demais')), 15000)
      video.onerror = () => reject(new Error('vídeo não abriu'))
      video.onloadeddata = () => {
        // Pula o começo, que costuma ser um quadro preto.
        video.currentTime = Math.min(1, (video.duration || 0) / 4)
      }
      video.onseeked = () => {
        clearTimeout(prazo)
        resolve()
      }
      video.src = url
    })
    const escala = Math.min(1, LADO_MAXIMO / Math.max(video.videoWidth, video.videoHeight))
    const tela = document.createElement('canvas')
    tela.width = Math.round(video.videoWidth * escala)
    tela.height = Math.round(video.videoHeight * escala)
    tela.getContext('2d').drawImage(video, 0, 0, tela.width, tela.height)
    const capa = await new Promise((resolve) => tela.toBlob(resolve, 'image/jpeg', 0.8))
    if (!capa || capa.size > MAX_CAPA) throw new Error('capa inválida')
    return { capa, largura: video.videoWidth, altura: video.videoHeight }
  } finally {
    video.removeAttribute('src')
    video.load()
    if (typeof origem !== 'string') URL.revokeObjectURL(url)
  }
}

const CODECS = { hevc: ['hvc1', 'hev1', 'dvh1', 'dvhe'], h264: ['avc1', 'avc3'] }
const TRECHO = 2 * 1000 * 1000

// Codec do vídeo: 'hevc', 'h264' ou null. O nome fica no índice do MP4 ou MOV, no
// começo ou no fim do arquivo.
export async function lerCodec(arquivo) {
  const partes = [arquivo.slice(0, TRECHO), arquivo.slice(Math.max(0, arquivo.size - TRECHO))]
  for (const parte of partes) {
    const texto = new TextDecoder('latin1').decode(await parte.arrayBuffer())
    if (!texto.includes('stsd')) continue
    const achado = Object.keys(CODECS).find((c) => CODECS[c].some((m) => texto.includes(m)))
    if (achado) return achado
  }
  return null
}

// iPhone grava em HEVC, que abre no aparelho dele mas falha em muitos outros.
export const ehHevc = async (arquivo) => (await lerCodec(arquivo)) === 'hevc'

// Confere e prepara o vídeo do topo. MOV com H.264 é o mesmo conteúdo do MP4 e vai como
// MP4, que todo navegador reconhece.
export async function prepararVideoTopo(original) {
  if (!TIPOS_TOPO.includes(original.type) && !/\.(mp4|mov)$/i.test(original.name)) {
    throw new Error('Escolha um vídeo em MP4 ou MOV.')
  }
  if (!(original.size > 0)) throw new Error('O arquivo está vazio.')
  if (original.size > MAX_TOPO) {
    throw new Error('O vídeo passa de 30 MB e deixaria o site lento. Corte um trecho menor ou exporte em 720p.')
  }
  const codec = await lerCodec(original)
  if (codec === 'hevc') {
    throw new Error(
      'Este vídeo está em HEVC, o formato padrão da câmera do iPhone, que não abre em muitos celulares. Passe por um editor, como o CapCut, exporte em H.264 e escolha de novo. Para os próximos, no iPhone: Ajustes, Câmera, Formatos, Mais Compatível.',
    )
  }
  if (codec !== 'h264') throw new Error('Este vídeo não abre em todos os celulares. Exporte em MP4 (H.264) e escolha de novo.')

  const arquivo = new File([original], original.name, { type: 'video/mp4' })
  let quadro
  try {
    quadro = await capturarQuadro(arquivo)
  } catch {
    throw new Error('Não consegui abrir este vídeo. Exporte em MP4 (H.264) e escolha de novo.')
  }
  return { arquivo, capa: quadro.capa, deitado: quadro.largura > quadro.altura }
}
