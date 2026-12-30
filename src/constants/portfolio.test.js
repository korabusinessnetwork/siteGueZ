import { describe, expect, it } from 'vitest'
import { CASES_DESTAQUE, cardsDaHome, filtrosComItens, montarPortfolio, montarVagas, soltarMidias, videosParaReels } from './portfolio.js'

const item = (titulo, vaga = null, cat = 'foto') => ({ id: titulo, titulo, vaga, cat })
const titulos = (itens) => itens.map((i) => i.titulo)

describe('página inicial', () => {
  it('sem mídia, mostra os 4 cases', () => {
    expect(titulos(cardsDaHome([]))).toEqual(CASES_DESTAQUE)
  })
  it('cada mídia fica no seu espaço, qualquer que seja o nome', () => {
    expect(titulos(cardsDaHome([item('Bynice', 2)]))).toEqual(['Beca Malheiros', 'Bynice', 'Escola Fernanda Carvalho', 'Abitar Home'])
  })
  it('case levado para outro espaço não aparece duas vezes', () => {
    expect(titulos(cardsDaHome([item('Beca Malheiros', 2)]))).toEqual(['Bynice Modas', 'Beca Malheiros', 'Escola Fernanda Carvalho', 'Abitar Home'])
  })
  it('usa os nomes configurados no painel', () => {
    const nomes = ['Um', 'Dois', 'Três', 'Quatro']
    expect(titulos(cardsDaHome([item('Teste', 4)], nomes))).toEqual(['Um', 'Dois', 'Três', 'Teste'])
  })
  it('são sempre 4 espaços', () => {
    expect(montarVagas([1, 2, 3, 4].map((v) => item(`Case ${v}`, v))).every((v) => v.item)).toBe(true)
    expect(cardsDaHome([item('A'), item('B', 1)])).toHaveLength(4)
  })
})

it('no portfólio completo, avulsos vêm depois', () => {
  expect(titulos(montarPortfolio([item('Avulso'), item('X', 1)]))).toEqual(['X', 'Bynice Modas', 'Escola Fernanda Carvalho', 'Abitar Home', 'Avulso'])
})

it('faixa de reels só aparece com 5 vídeos ou mais, e só com vídeos', () => {
  const video = (i) => ({ ...item(`V${i}`), midias: [{ id: `v${i}`, kind: 'file' }] })
  const foto = { ...item('F'), midias: [{ id: 'f', kind: 'foto' }] }
  expect(videosParaReels([1, 2, 3, 4].map(video).concat(foto))).toEqual([])
  expect(videosParaReels([1, 2, 3, 4, 5].map(video).concat(foto, item('vazio')))).toHaveLength(5)
})

it('solta os arquivos do carrossel na ordem, com o nome do card', () => {
  const card = { ...item('A'), midias: [{ id: 'a1', kind: 'foto' }, { id: 'a2', kind: 'file' }] }
  expect(soltarMidias([card, item('vazio')]).map((i) => [i.id, i.titulo, i.midia.kind])).toEqual([
    ['a1', 'A', 'foto'],
    ['a2', 'A', 'file'],
  ])
})

it('só mostra filtros quando há o que filtrar', () => {
  expect(filtrosComItens([item('A')])).toEqual([])
  expect(filtrosComItens([item('A'), item('B', null, 'video')]).map((f) => f.id)).toEqual(['todos', 'foto', 'video'])
})
