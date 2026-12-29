// Login do painel: confere o token RS256 do Cloudflare Access (ADR-007).
const RSA = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
const VALIDADE_DAS_CHAVES = 60 * 60 * 1000
const INTERVALO_MINIMO = 30 * 1000 // chave desconhecida não pode forçar busca a cada chamada

let cache = { dominio: '', buscadoEm: 0, chaves: new Map() }

const bytes = (base64url) =>
  Uint8Array.from(atob(base64url.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const lerParte = (parte) => JSON.parse(new TextDecoder().decode(bytes(parte)))

async function buscarChave(dominio, kid) {
  const idade = cache.dominio === dominio ? Date.now() - cache.buscadoEm : Infinity
  if (idade > VALIDADE_DAS_CHAVES || (!cache.chaves.has(kid) && idade > INTERVALO_MINIMO)) {
    const resp = await fetch(dominio + '/cdn-cgi/access/certs')
    if (!resp.ok) throw new Error('chaves do Access indisponíveis')
    const chaves = new Map()
    for (const { kid: id, kty, n, e } of (await resp.json()).keys) {
      chaves.set(id, await crypto.subtle.importKey('jwk', { kty, n, e }, RSA, false, ['verify']))
    }
    cache = { dominio, buscadoEm: Date.now(), chaves }
  }
  return cache.chaves.get(kid)
}

// Devolve o e-mail autorizado, ou null. Qualquer configuração faltando fecha o admin.
export async function autenticar(request, env) {
  const { TEAM_DOMAIN, POLICY_AUD, ADMIN_EMAILS } = env
  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!TEAM_DOMAIN || !POLICY_AUD || !ADMIN_EMAILS || !token) return null
  try {
    const partes = token.split('.')
    if (partes.length !== 3) return null
    const [cabecalho, corpo, assinatura] = partes
    const { alg, kid } = lerParte(cabecalho)
    if (alg !== 'RS256') return null
    const chave = await buscarChave(TEAM_DOMAIN, kid)
    if (!chave) return null
    const assinado = new TextEncoder().encode(cabecalho + '.' + corpo)
    if (!(await crypto.subtle.verify(RSA, chave, bytes(assinatura), assinado))) return null

    const { iss, aud, exp, nbf, email } = lerParte(corpo)
    const agora = Date.now() / 1000
    if (iss !== TEAM_DOMAIN || ![aud].flat().includes(POLICY_AUD)) return null
    if (typeof exp !== 'number' || exp <= agora || (nbf !== undefined && !(nbf <= agora + 60))) return null

    const quem = String(email || '').toLowerCase()
    const permitidos = ADMIN_EMAILS.toLowerCase().split(',').map((e) => e.trim())
    return quem && permitidos.includes(quem) ? quem : null
  } catch {
    return null
  }
}
