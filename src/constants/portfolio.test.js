import { describe, expect, it } from 'vitest'
import { filtrosComItens, montarPortfolio } from './portfolio.js'

const item = (titulo, destaque, cat = 'foto') => ({ id: titulo, titulo, destaque, cat })
const titulos = (itens) => itens.map((i) => i.titulo)
const CASES = ['Beca Malheiros', 'Bynice Modas', 'Escola Fernanda Carvalho', 'Abitar Home']

describe('montarPortfolio', () => {
  it('sem painel, mostra os 4 cases', () => {
    expect(titulos(montarPortfolio([]))).toEqual(CASES)
  })
  it('avulso entra depois dos cases e não é destaque', () => {
    const r = montarPortfolio([item('Avulso 1', false)])
    expect(titulos(r)).toEqual([...CASES, 'Avulso 1'])
    expect(r.at(-1).destaque).toBe(false)
  })
  it('mídia com o nome do case substitui o cartão sem foto', () => {
    expect(titulos(montarPortfolio([item('bynice modas ', true)]))).toEqual([
      'bynice modas ', 'Beca Malheiros', 'Escola Fernanda Carvalho', 'Abitar Home',
    ])
  })
  it('com 4 destaques no painel, não sobra cartão sem foto', () => {
    const quatro = ['A', 'B', 'C', 'D'].map((t) => item(t, true))
    expect(montarPortfolio(quatro)).toHaveLength(4)
  })
})

it('só mostra filtros quando há o que filtrar', () => {
  expect(filtrosComItens([item('A', true)])).toEqual([])
  expect(filtrosComItens([item('A', true), item('B', true, 'video')]).map((f) => f.id)).toEqual(['todos', 'foto', 'video'])
})
