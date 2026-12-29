import { createRemoteJWKSet, jwtVerify } from 'jose'

let chaves
let dominioDasChaves

// Confere o token do Cloudflare Access e devolve o e-mail autorizado, ou null.
// Qualquer configuração faltando fecha o admin.
export async function autenticar(request, env) {
  const { TEAM_DOMAIN, POLICY_AUD, ADMIN_EMAILS } = env
  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!TEAM_DOMAIN || !POLICY_AUD || !ADMIN_EMAILS || !token) return null

  if (dominioDasChaves !== TEAM_DOMAIN) {
    chaves = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', TEAM_DOMAIN))
    dominioDasChaves = TEAM_DOMAIN
  }
  try {
    const { payload } = await jwtVerify(token, chaves, {
      issuer: TEAM_DOMAIN,
      audience: POLICY_AUD,
      algorithms: ['RS256'],
    })
    const email = String(payload.email || '').toLowerCase()
    const permitidos = ADMIN_EMAILS.toLowerCase().split(',').map((e) => e.trim())
    return email && permitidos.includes(email) ? email : null
  } catch {
    return null
  }
}
