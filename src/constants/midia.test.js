import { describe, expect, it } from 'vitest'
import { MAX_ARQUIVO, erroDoArquivo, erroDosDados, lerVaga } from './midia.js'

describe('regras de mídia', () => {
  it('aceita foto e vídeo dentro do limite', () => {
    expect(erroDoArquivo({ type: 'image/jpeg', size: 10 })).toBeNull()
    expect(erroDoArquivo({ type: 'video/mp4', size: MAX_ARQUIVO })).toBeNull()
  })
  it('recusa formato perigoso, vazio e grande demais', () => {
    expect(erroDoArquivo({ type: 'image/svg+xml', size: 10 })).toMatch('Formato')
    expect(erroDoArquivo({ type: 'constructor', size: 10 })).toMatch('Formato')
    expect(erroDoArquivo({ type: 'image/png', size: 0 })).toMatch('vazio')
    expect(erroDoArquivo({ type: 'image/png', size: NaN })).toMatch('vazio')
    expect(erroDoArquivo({ type: 'video/mp4', size: MAX_ARQUIVO + 1 })).toMatch('95 MB')
  })
  it('exige título e categoria válidos', () => {
    expect(erroDosDados({ titulo: 'Case', categoria: 'foto', vaga: null })).toBeNull()
    expect(erroDosDados({ titulo: '  ', categoria: 'foto', vaga: null })).toMatch('título')
    expect(erroDosDados({ titulo: 'x'.repeat(81), categoria: 'foto', vaga: null })).toMatch('80')
    expect(erroDosDados({ titulo: 'Case', categoria: 'todos', vaga: null })).toMatch('categoria')
  })
  it('aceita só os 4 espaços ou avulso', () => {
    expect([lerVaga('1'), lerVaga(4), lerVaga(''), lerVaga(null)]).toEqual([1, 4, null, null])
    expect([lerVaga('0'), lerVaga(5), lerVaga('x'), lerVaga(1.5)]).toEqual([undefined, undefined, undefined, undefined])
    expect(erroDosDados({ titulo: 'Case', categoria: 'foto', vaga: undefined })).toMatch('onde')
  })
})
