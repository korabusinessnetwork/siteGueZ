import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

it('no site publicado, sem provedor, falha em vez de fingir sucesso', async () => {
  vi.stubEnv('VITE_FORM_ENDPOINT', '')
  vi.stubEnv('DEV', false)
  const { enviarContato } = await import('./enviarContato.js')
  await expect(enviarContato({ nome: 'Teste' })).rejects.toThrow()
})
