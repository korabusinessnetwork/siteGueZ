import { expect, it } from 'vitest'
import { MAX_TOPO } from '../constants/midia.js'
import { ehHevc, lerCodec, prepararVideoTopo } from './capaVideo.js'

const enchimento = 'x'.repeat(3_000_000)

it('reconhece HEVC com o índice no começo ou no fim', async () => {
  expect(await ehHevc(new Blob(['ftyp moov stsd hvc1', enchimento]))).toBe(true)
  expect(await ehHevc(new Blob([enchimento, 'moov stsd hev1']))).toBe(true)
})
it('deixa passar H.264', async () => {
  expect(await ehHevc(new Blob(['ftyp moov stsd avc1', enchimento]))).toBe(false)
})

const video = (conteudo, name, type = '') => new File([conteudo], name, { type })

it('lê o codec', async () => {
  expect(await lerCodec(new Blob(['ftypqt moov stsd avc1', enchimento]))).toBe('h264')
  expect(await lerCodec(new Blob(['moov stsd dvh1']))).toBe('hevc')
  expect(await lerCodec(new Blob(['moov stsd av01']))).toBe(null)
  expect(await lerCodec(new Blob(['avc1 solto, sem índice']))).toBe(null)
})

it('recusa no topo o que não abre em todo celular', async () => {
  await expect(prepararVideoTopo(video('x', 'a.webm', 'video/webm'))).rejects.toThrow('MP4 ou MOV')
  await expect(prepararVideoTopo(video('', 'a.mp4', 'video/mp4'))).rejects.toThrow('vazio')
  await expect(prepararVideoTopo({ name: 'a.mov', type: 'video/quicktime', size: MAX_TOPO + 1 })).rejects.toThrow('100 MB')
  await expect(prepararVideoTopo(video('moov stsd hvc1', 'IMG_1.MOV'))).rejects.toThrow('HEVC')
  await expect(prepararVideoTopo(video('moov stsd ap4h', 'a.mov'))).rejects.toThrow('H.264')
})
