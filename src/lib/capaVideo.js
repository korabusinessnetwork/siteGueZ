// Preparo de vídeo no navegador de quem envia, antes de ir para o painel (ADR-007).
import { MAX_CAPA } from '../constants/midia.js'

const LADO_MAXIMO = 720

// Um quadro do vídeo em JPEG. `origem` é um File ou o endereço do vídeo no site.
export async function gerarCapa(origem) {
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
    return capa
  } finally {
    video.removeAttribute('src')
    video.load()
    if (typeof origem !== 'string') URL.revokeObjectURL(url)
  }
}

const MARCAS_HEVC = ['hvc1', 'hev1']
const TRECHO = 2 * 1000 * 1000

// iPhone grava em HEVC, que abre no aparelho dele mas falha em muitos outros.
// O nome do codec fica no índice do MP4, no começo ou no fim do arquivo.
export async function ehHevc(arquivo) {
  const partes = [arquivo.slice(0, TRECHO), arquivo.slice(Math.max(0, arquivo.size - TRECHO))]
  for (const parte of partes) {
    const texto = new TextDecoder('latin1').decode(await parte.arrayBuffer())
    if (texto.includes('stsd') && MARCAS_HEVC.some((m) => texto.includes(m))) return true
  }
  return false
}
