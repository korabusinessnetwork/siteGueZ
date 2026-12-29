import { describe, expect, it } from 'vitest'
import { tituloDaRota } from './site.js'

describe('tituloDaRota', () => {
  it('dá um título próprio a cada rota, com ou sem barra no final', () => {
    expect(tituloDaRota('/')).toContain('Novo Hamburgo')
    expect(tituloDaRota('/sobre')).toBe('Sobre | GueZ')
    expect(tituloDaRota('/sobre/')).toBe('Sobre | GueZ')
  })
  it('identifica rota desconhecida', () => {
    expect(tituloDaRota('/nao-existe')).toBe('Página não encontrada | GueZ')
  })
})
