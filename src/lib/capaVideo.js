// Preparo de vídeo no navegador de quem envia, antes de ir para o painel (ADR-007).
import { MAX_CAPA, MAX_CONVERSAO, MAX_TOPO } from '../constants/midia.js'
import { lerMp4 } from './mp4.js'

const LADO_MAXIMO = 720

const ESPERA_DO_QUADRO = 8000 // ms

// Um quadro do vídeo em JPEG. `origem` é um File ou o endereço do vídeo no site.
export const gerarCapa = async (origem) => (await capturarQuadro(origem)).capa

export class VideoNaoAbre extends Error {
  constructor() {
    super('O navegador não conseguiu abrir este vídeo. Exporte de novo, em 8 bits (sem HDR) e com o codec H.264.')
  }
}

const paraJpeg = (tela) => new Promise((resolve) => tela.toBlob(resolve, 'image/jpeg', 0.8))

async function capturarQuadro(origem) {
  const url = typeof origem === 'string' ? origem : URL.createObjectURL(origem)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  try {
    await new Promise((resolve, reject) => {
      const prazo = setTimeout(() => reject(new Error('demorou demais')), ESPERA_DO_QUADRO)
      video.onerror = () => {
        clearTimeout(prazo)
        reject(new VideoNaoAbre())
      }
      video.onloadeddata = () => {
        // Pula o começo, que costuma ser um quadro preto.
        video.currentTime = Math.min(1, (video.duration || 0) / 4)
      }
      video.onseeked = () => {
        clearTimeout(prazo)
        resolve()
      }
      video.src = url
      // O iPhone ignora o `preload` e só carrega o vídeo quando mandam tocar.
      video.play().then(() => video.pause()).catch(() => {})
    })
    const escala = Math.min(1, LADO_MAXIMO / Math.max(video.videoWidth, video.videoHeight))
    const tela = document.createElement('canvas')
    tela.width = Math.round(video.videoWidth * escala)
    tela.height = Math.round(video.videoHeight * escala)
    tela.getContext('2d').drawImage(video, 0, 0, tela.width, tela.height)
    const capa = await paraJpeg(tela)
    if (!capa || capa.size > MAX_CAPA) throw new Error('capa inválida')
    return { capa, largura: video.videoWidth, altura: video.videoHeight }
  } finally {
    video.onerror = null
    video.removeAttribute('src')
    video.load()
    if (typeof origem !== 'string') URL.revokeObjectURL(url)
  }
}

// Quadro preto, para um vídeo bom não ser recusado só porque a capa não saiu.
function capaVazia() {
  const tela = document.createElement('canvas')
  tela.width = 360
  tela.height = 640
  tela.getContext('2d').fillRect(0, 0, tela.width, tela.height)
  return paraJpeg(tela)
}

const NOMES = { hvc1: 'HEVC (H.265)', hev1: 'HEVC (H.265)', dvh1: 'HEVC (H.265)', dvhe: 'HEVC (H.265)', av01: 'AV1', vp09: 'VP9' }

// Confere se o vídeo abre em qualquer celular e devolve { arquivo, convertido, semSom }.
// Olha o conteúdo, não a extensão nem o tipo que o aparelho informa, que às vezes vem
// vazio ou errado. MP4 é só a embalagem: o que decide é o codec, e só H.264 abre em
// todos. Os outros são convertidos aqui mesmo, se o aparelho souber.
export async function conferirVideo(original, opcoes) {
  if (!(original.size > 0)) throw new Error('O arquivo está vazio.')
  const { ehMp4, codec } = await lerMp4(original)
  if (!ehMp4) {
    if (original.type === 'video/webm') return { arquivo: original }
    throw new Error('Este arquivo não é um vídeo em MP4 ou MOV. Exporte de novo e escolha o arquivo novo.')
  }
  if (!codec) throw new Error('Este vídeo está incompleto ou estragado. Baixe ou exporte de novo e tente outra vez.')
  if (codec !== 'avc1' && codec !== 'avc3') return converter(original, NOMES[codec] ?? codec.trim(), opcoes)
  // MOV com H.264 é o mesmo conteúdo do MP4, e como MP4 todo navegador reconhece.
  return { arquivo: original.type === 'video/mp4' ? original : new File([original], original.name, { type: 'video/mp4' }) }
}

async function converter(original, formato, opcoes) {
  if (original.size > MAX_CONVERSAO) throw new Error('O vídeo passa de 500 MB. Corte um trecho menor e escolha de novo.')
  const saida = 'Envie por outro aparelho, ou exporte em H.264 por um editor e escolha de novo.'
  let lib
  try {
    lib = await import('./converterVideo.js')
  } catch {
    throw new Error('Não consegui carregar o conversor. Confira a internet e escolha o vídeo de novo.')
  }
  try {
    return { ...(await lib.converterParaH264(original, opcoes)), convertido: formato }
  } catch (e) {
    if (e.name === 'AbortError') throw e
    if (e instanceof lib.SemConversor) {
      throw new Error(`Este vídeo está em ${formato}, que não abre em muitos celulares, e este navegador não consegue converter. ${saida}`)
    }
    throw new Error(`A conversão deste vídeo parou no meio. Tente de novo com a tela acesa e esta página aberta. Se repetir: ${saida.toLowerCase()}`)
  }
}

const erroDeTamanho = (limite) => `O vídeo passa de ${limite} MB. Corte um trecho menor ou exporte em 1080p ou 720p.`

export async function prepararVideoTopo(original, opcoes) {
  const { arquivo, convertido, semSom } = await conferirVideo(original, opcoes)
  if (arquivo.type !== 'video/mp4') throw new Error('Para o topo, escolha um vídeo em MP4 ou MOV.')
  if (arquivo.size > MAX_TOPO) throw new Error(erroDeTamanho(100))
  const extras = { arquivo, convertido, semSom }
  try {
    const { capa, largura, altura } = await capturarQuadro(arquivo)
    return { ...extras, capa, deitado: largura > altura }
  } catch (e) {
    if (e instanceof VideoNaoAbre) throw e
    return { ...extras, capa: await capaVazia(), deitado: false }
  }
}
