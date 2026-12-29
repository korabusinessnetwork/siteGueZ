import { expect, it } from 'vitest'
import { ehHevc } from './capaVideo.js'

const enchimento = 'x'.repeat(3_000_000)

it('reconhece HEVC com o índice no começo ou no fim', async () => {
  expect(await ehHevc(new Blob(['ftyp moov stsd hvc1', enchimento]))).toBe(true)
  expect(await ehHevc(new Blob([enchimento, 'moov stsd hev1']))).toBe(true)
})
it('deixa passar H.264', async () => {
  expect(await ehHevc(new Blob(['ftyp moov stsd avc1', enchimento]))).toBe(false)
})
