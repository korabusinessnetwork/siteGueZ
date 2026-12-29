import { describe, expect, it } from 'vitest'
import { ZOOM_MAXIMO, ajustar, ladoDoRecorte, recorteInicial } from './recorte.js'

const emPe = { largura: 1000, altura: 2000 }

describe('recorte do retrato', () => {
  it('começa com a largura toda, puxado para cima', () => {
    expect(recorteInicial(emPe)).toEqual({ zoom: 1, x: 500, y: 700 })
  })
  it('nunca sai da foto', () => {
    expect(ajustar(emPe, { zoom: 1, x: -50, y: 9999 })).toEqual({ zoom: 1, x: 500, y: 1500 })
    expect(ajustar(emPe, { zoom: 2, x: 0, y: 0 })).toEqual({ zoom: 2, x: 250, y: 250 })
  })
  it('limita o zoom', () => {
    expect(ajustar(emPe, { zoom: 0.2, x: 500, y: 500 }).zoom).toBe(1)
    expect(ajustar(emPe, { zoom: 99, x: 500, y: 500 }).zoom).toBe(ZOOM_MAXIMO)
    expect(ladoDoRecorte(emPe, 2)).toBe(500)
  })
})
