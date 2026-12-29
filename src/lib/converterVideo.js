// Conversão para H.264 no navegador de quem envia, com o codificador do próprio aparelho
// (WebCodecs). Carregado só quando chega um vídeo em outro formato (ver capaVideo.js).
import { BlobSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output, QTFF, Quality } from 'mediabunny'

const LADO_MAXIMO = 1280 // 720p: nítido no celular e leve para o site
const BITRATE = { min: 800_000, max: 3_000_000 }
const QUADROS = 30 // por segundo
const SEM_AVANCO = 45000 // ms parado até desistir

const par = (n) => Math.max(2, Math.round(n / 2) * 2) // o H.264 só aceita medidas pares

export function medidas(largura, altura) {
  const escala = Math.min(1, LADO_MAXIMO / Math.max(largura, altura))
  return { width: par(largura * escala), height: par(altura * escala) }
}

// O H.264 gasta mais que os formatos novos para a mesma imagem; acima disso só pesaria.
export const bitrateDe = (original) => Math.round(Math.min(BITRATE.max, Math.max(BITRATE.min, original * 1.7)))

// O aparelho não tem o decodificador ou o codificador necessário.
export class SemConversor extends Error {}

// Tela apagada interrompe a conversão no celular. Nem todo navegador deixa pedir.
const manterTelaAcesa = () => navigator.wakeLock?.request('screen').catch(() => null) ?? null

// Devolve { arquivo, semSom }. `sinal` cancela, e aí a promessa falha com AbortError.
export async function converterParaH264(original, { aoProgredir, sinal } = {}) {
  if (typeof VideoDecoder === 'undefined' || typeof VideoEncoder === 'undefined') throw new SemConversor()

  const input = new Input({ source: new BlobSource(original), formats: [MP4, QTFF] })
  const tela = await manterTelaAcesa()
  let vigia
  let cancelar
  try {
    const video = await input.getPrimaryVideoTrack()
    if (!video || !(await video.canDecode())) throw new SemConversor()
    const [largura, altura] = [await video.getDisplayWidth(), await video.getDisplayHeight()]
    const { averagePacketRate, averageBitrate } = await video.computePacketStats(60)

    // O iPhone pode gravar uma segunda faixa de som, espacial, que o navegador não lê.
    const sons = await input.getAudioTracks()
    const codecs = await Promise.all(sons.map((s) => s.getCodec()))
    const som = sons[codecs.indexOf('aac')] ?? sons[0]

    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() })
    const conversao = await Conversion.init({
      input,
      output,
      tags: {}, // não leva junto local e aparelho da gravação
      video: (faixa) =>
        faixa !== video
          ? { discard: true }
          : {
              codec: 'avc',
              ...medidas(largura, altura),
              fit: 'fill',
              quality: new Quality({ bitrate: bitrateDe(averageBitrate) }),
              keyFrameInterval: 2,
              forceTranscode: true,
              allowTransformationMetadata: false, // grava já na posição certa
              ...(averagePacketRate > QUADROS + 1 && { frameRate: QUADROS }),
              process: paraTelaComum(),
            },
      audio: (faixa) => (faixa === som ? { codec: 'aac' } : { discard: true }),
    })
    if (!conversao.isValid || !conversao.utilizedTracks.includes(video)) throw new SemConversor()

    await new Promise((resolve, reject) => {
      const desistir = (erro) => {
        reject(erro)
        conversao.cancel().catch(() => {})
      }
      const vigiar = () => {
        clearTimeout(vigia)
        vigia = setTimeout(() => desistir(new Error('conversão parada')), SEM_AVANCO)
      }
      cancelar = () => desistir(new DOMException('cancelado', 'AbortError'))
      if (sinal?.aborted) return cancelar()
      sinal?.addEventListener('abort', cancelar)
      conversao.onProgress = (parte) => {
        vigiar()
        aoProgredir?.(Math.min(99, Math.floor(parte * 100)))
      }
      vigiar()
      conversao.execute().then(resolve, reject)
    })

    const nome = `${original.name.replace(/\.[^.]+$/, '')}.mp4`
    return {
      arquivo: new File([output.target.buffer], nome, { type: 'video/mp4' }),
      semSom: sons.length > 0 && !conversao.utilizedTracks.includes(som),
    }
  } finally {
    clearTimeout(vigia)
    sinal?.removeEventListener('abort', cancelar)
    tela?.release().catch(() => {})
    input.dispose()
  }
}

// Passa cada quadro por uma tela comum: vídeo HDR (10 bits) vira cor normal (8 bits),
// que é o que o H.264 dos celulares entende.
function paraTelaComum() {
  let tela
  return (quadro) => {
    tela ??= new OffscreenCanvas(quadro.displayWidth, quadro.displayHeight)
    quadro.draw(tela.getContext('2d', { alpha: false }), 0, 0, tela.width, tela.height)
    return tela
  }
}
