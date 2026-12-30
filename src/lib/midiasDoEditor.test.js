import { expect, it } from 'vitest'
import { diferenca, mover } from './midiasDoEditor.js'

const m = (id, arquivo) => ({ id, arquivo })
const [a, b, c] = [m('a'), m('b'), m('c')]
const novo = m('n', {})

it('move um arquivo sem mexer na lista original', () => {
  const lista = [a, b, c]
  expect(mover(lista, 2, -1)).toEqual([a, c, b])
  expect(lista).toEqual([a, b, c])
})

it('só pede o que mudou', () => {
  expect(diferenca([a, b], [a, b])).toEqual({ removidos: [], novos: [], reordenar: false, mudou: false })
  expect(diferenca([a, b], [b, a])).toMatchObject({ reordenar: true, mudou: true })
  expect(diferenca([a, b, c], [a, c])).toMatchObject({ removidos: ['b'], reordenar: false, mudou: true })
})

it('novo no fim não reordena, no começo sim', () => {
  expect(diferenca([a], [a, novo])).toMatchObject({ novos: [novo], reordenar: false })
  expect(diferenca([a], [novo, a])).toMatchObject({ novos: [novo], reordenar: true })
  expect(diferenca([a], [novo])).toMatchObject({ removidos: ['a'], novos: [novo], reordenar: false })
})
