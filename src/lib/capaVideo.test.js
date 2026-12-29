import { expect, it } from 'vitest'
import { MAX_TOPO, pareceVideo } from '../constants/midia.js'
import { conferirVideo, prepararVideoTopo } from './capaVideo.js'
import { bitrateDe, medidas } from './converterVideo.js'
import { lerMp4 } from './mp4.js'

const bytes = (...partes) => {
  const listas = partes.map((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : [...p]))
  return Uint8Array.from(listas.flat())
}
const caixa = (nome, ...dentro) => {
  const corpo = bytes(...dentro)
  const n = corpo.length + 8
  return bytes([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], nome, corpo)
}
const zeros = (n) => new Uint8Array(n)
const faixa = (tipo, codec) =>
  caixa(
    'trak',
    caixa('tkhd', zeros(20)),
    caixa(
      'mdia',
      caixa('hdlr', zeros(8), tipo, zeros(12)),
      caixa('minf', caixa('stbl', caixa('stsd', zeros(4), [0, 0, 0, 1], caixa(codec, zeros(16))))),
    ),
  )
const indice = (codec) => caixa('moov', caixa('mvhd', zeros(20)), faixa('soun', 'mp4a'), faixa('vide', codec))
const ftyp = caixa('ftyp', 'isom', zeros(4))
const recheio = new Blob([bytes([0, 0x2d, 0xc6, 0xc8], 'mdat'), zeros(3_000_000)]) // 3 MB
const video = (partes, name = 'a.mp4', type = 'video/mp4') => new File(partes, name, { type })

it('acha o codec do vídeo com o índice no começo, no meio ou no fim', async () => {
  for (const partes of [
    [ftyp, indice('avc1'), recheio],
    [ftyp, recheio, indice('avc1'), recheio],
    [ftyp, recheio, indice('avc1')],
  ]) {
    expect(await lerMp4(new Blob(partes))).toEqual({ ehMp4: true, codec: 'avc1' })
  }
})

it('não confunde dados soltos com o codec', async () => {
  const solto = caixa('free', 'stsd hvc1 hev1')
  expect((await lerMp4(new Blob([ftyp, solto, indice('avc1'), solto]))).codec).toBe('avc1')
})

it('não trava com arquivo estranho', async () => {
  expect(await lerMp4(new Blob(['qualquer coisa que não é vídeo']))).toEqual({ ehMp4: false, codec: null })
  expect(await lerMp4(new Blob([ftyp, bytes([0, 0, 0, 2], 'moov')]))).toEqual({ ehMp4: true, codec: null })
  expect(await lerMp4(new Blob([ftyp, indice('avc1').slice(0, 60)]))).toEqual({ ehMp4: true, codec: null })
  expect(await lerMp4(new Blob([]))).toEqual({ ehMp4: false, codec: null })
})

it('aceita H.264 com qualquer nome ou tipo informado', async () => {
  for (const [nome, tipo] of [['VIDEO.MP4', 'video/mp4'], ['1000012', ''], ['IMG_1.MOV', 'video/quicktime'], ['a.m4v', 'video/x-m4v']]) {
    expect((await conferirVideo(video([ftyp, indice('avc1')], nome, tipo))).arquivo.type).toBe('video/mp4')
  }
})

it('explica quando o navegador não converte', async () => {
  const recusa = (codec) => expect(conferirVideo(video([ftyp, indice(codec)]))).rejects
  await recusa('hvc1').toThrow('HEVC (H.265)')
  await recusa('dvh1').toThrow('HEVC (H.265)')
  await recusa('vp09').toThrow('VP9')
  await recusa('av01').toThrow('AV1')
  await expect(conferirVideo(video([ftyp, recheio]))).rejects.toThrow('incompleto')
  await expect(conferirVideo(video(['texto qualquer']))).rejects.toThrow('não é um vídeo')
  await expect(conferirVideo(video([]))).rejects.toThrow('vazio')
  const grande = video([ftyp, indice('avc1')])
  Object.defineProperty(grande, 'size', { value: MAX_TOPO + 1 })
  await expect(prepararVideoTopo(grande)).rejects.toThrow('100 MB')
  await expect(prepararVideoTopo(video(['webm'], 'a.webm', 'video/webm'))).rejects.toThrow('MP4 ou MOV')
})

it('reconhece vídeo pela extensão quando o aparelho não informa o tipo', () => {
  expect(pareceVideo({ type: '', name: 'A.MP4' })).toBe(true)
  expect(pareceVideo({ type: 'image/png', name: 'a.mp4' })).toBe(false)
  expect(pareceVideo({ type: '', name: 'a.png' })).toBe(false)
})

it('converte para 720p sem mudar a proporção, sempre em medidas pares', () => {
  expect(medidas(2160, 3840)).toEqual({ width: 720, height: 1280 })
  expect(medidas(1920, 1080)).toEqual({ width: 1280, height: 720 })
  expect(medidas(465, 833)).toEqual({ width: 466, height: 834 })
})

it('não deixa um vídeo leve crescer demais', () => {
  expect([100_000, 1_000_000, 20_000_000].map(bitrateDe)).toEqual([800_000, 1_700_000, 3_000_000])
})
