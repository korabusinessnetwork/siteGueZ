import { SignJWT, UnsecuredJWT, exportJWK, generateKeyPair } from 'jose'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { autenticar } from './auth.js'

const env = { TEAM_DOMAIN: 'https://time.exemplo.com', POLICY_AUD: 'aud', ADMIN_EMAILS: 'equipe@exemplo.com' }
let certo
let outro

const assinar = ({ chave = certo, kid = 'k', alg = 'RS256', iss = env.TEAM_DOMAIN, aud = ['aud'], email = 'Equipe@exemplo.com', exp = '1h', nbf } = {}) => {
  const jwt = new SignJWT({ email }).setProtectedHeader({ alg, kid }).setIssuer(iss).setAudience(aud)
  if (exp) jwt.setExpirationTime(exp)
  if (nbf) jwt.setNotBefore(nbf)
  return jwt.sign(alg === 'RS256' ? chave.privateKey : new Uint8Array(32))
}
const entrar = (token, ambiente = env) =>
  autenticar(new Request('https://x', { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} }), ambiente)

beforeAll(async () => {
  certo = await generateKeyPair('RS256')
  outro = await generateKeyPair('RS256')
  const jwk = { ...(await exportJWK(certo.publicKey)), kid: 'k' }
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ keys: [jwk] })))
})

describe('autenticar', () => {
  it('aceita o e-mail liberado, sem diferenciar maiúsculas', async () => {
    expect(await entrar(await assinar())).toBe('equipe@exemplo.com')
  })
  it.each([
    ['assinado por outra chave', () => assinar({ chave: outro })],
    ['chave desconhecida', () => assinar({ kid: 'zz' })],
    ['algoritmo HS256', () => assinar({ alg: 'HS256' })],
    ['outro emissor', () => assinar({ iss: 'https://mau.com' })],
    ['outro aplicativo', () => assinar({ aud: ['outro'] })],
    ['outro e-mail', () => assinar({ email: 'x@exemplo.com' })],
    ['vencido', () => assinar({ exp: 1000 })],
    ['sem validade', () => assinar({ exp: null })],
    ['ainda não válido', () => assinar({ nbf: '30m' })],
    ['sem assinatura (alg none)', () => new UnsecuredJWT({ email: 'equipe@exemplo.com' }).setIssuer(env.TEAM_DOMAIN).setAudience('aud').setExpirationTime('1h').encode()],
    ['corpo trocado', async () => {
      const [c, , a] = (await assinar({ email: 'x@exemplo.com' })).split('.')
      return [c, (await assinar()).split('.')[1], a].join('.')
    }],
    ['texto qualquer', () => 'abc'],
    ['nenhum', () => ''],
  ])('recusa token %s', async (_nome, criar) => {
    expect(await entrar(await criar())).toBeNull()
  })
  it('fecha tudo sem configuração', async () => {
    const token = await assinar()
    for (const campo of Object.keys(env)) expect(await entrar(token, { ...env, [campo]: '' })).toBeNull()
  })
})
