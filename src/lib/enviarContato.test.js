import { afterEach, describe, expect, it, vi } from 'vitest'

const DADOS = { nome: 'Teste', email: 't@exemplo.com', whatsapp: '', tipo: 'Plano mensal', mensagem: 'Oi', botcheck: false }

async function carregar(chave) {
  vi.stubEnv('VITE_WEB3FORMS_KEY', chave)
  vi.stubEnv('DEV', false)
  vi.resetModules()
  return (await import('./enviarContato.js')).enviarContato
}
const responder = (corpo, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(corpo, { status })))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('enviarContato', () => {
  it('no site publicado, sem chave, falha em vez de fingir sucesso', async () => {
    const enviar = await carregar('')
    await expect(enviar(DADOS)).rejects.toThrow()
  })
  it('manda os dados no corpo, nunca na URL', async () => {
    responder({ success: true })
    const enviar = await carregar('chave-teste')
    await expect(enviar(DADOS)).resolves.toEqual({ ok: true })
    const [url, opcoes] = fetch.mock.calls[0]
    expect(url).toBe('https://api.web3forms.com/submit')
    expect(JSON.parse(opcoes.body)).toMatchObject({ access_key: 'chave-teste', name: 'Teste', email: 't@exemplo.com' })
  })
  it('trata recusa do provedor como erro, mesmo com status 200', async () => {
    responder({ success: false })
    const enviar = await carregar('chave-teste')
    await expect(enviar(DADOS)).rejects.toThrow()
  })
})
