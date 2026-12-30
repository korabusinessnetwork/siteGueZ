import { autenticar } from './auth.js'
import { MAX_CAPA, MAX_POR_CARD, MAX_RETRATO, MAX_TOPO, MAX_TOTAL, PESSOAS, TIPOS_ACEITOS, erroDoArquivo, erroDoNome, erroDosDados, lerVaga } from '../src/constants/midia.js'

const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
const ROTA_MIDIA = new RegExp(`^/midia/(${UUID}(?:-capa)?)$`)
const ROTA_ITEM = new RegExp(`^/api/admin/midias/(${UUID})(/arquivos|/ordem)?$`)
const ROTA_ARQUIVO = new RegExp(`^/api/admin/arquivos/(${UUID})(/capa)?$`)
const ROTA_RETRATO = new RegExp(`^/api/admin/dupla/(${PESSOAS.join('|')})$`)
const ID_VALIDO = new RegExp(`^${UUID}$`)

const json = (dados, status = 200, cache = 'no-store') =>
  Response.json(dados, { status, headers: { 'Cache-Control': cache } })
const erro = (mensagem, status) => json({ erro: mensagem }, status)

const arquivoParaSite = (a) => ({
  id: a.id,
  tipo: a.tipo,
  url: `/midia/${a.id}`,
  capa: a.capa ? `/midia/${a.id}-capa` : null,
})

// O card com o carrossel em `arquivos`. O primeiro também vai solto (tipo, url, capa),
// para páginas que já estavam abertas na versão anterior.
const paraSite = ({ id, titulo, categoria, vaga, arquivos }) => {
  const lista = arquivos.map(arquivoParaSite)
  return { ...lista[0], id, titulo, categoria, vaga, arquivos: lista }
}

async function listar(env) {
  const [cards, arquivos] = await env.DB.batch([
    env.DB.prepare('SELECT id, titulo, categoria, vaga FROM midias ORDER BY ordem, criado_em DESC'),
    env.DB.prepare('SELECT * FROM arquivos ORDER BY midia_id, ordem'),
  ])
  const porCard = Object.groupBy(arquivos.results, (a) => a.midia_id)
  return cards.results.filter((c) => porCard[c.id]).map((c) => ({ ...c, arquivos: porCard[c.id] }))
}

const listarNomes = async (env) =>
  (await env.DB.prepare('SELECT nome FROM vagas ORDER BY vaga').all()).results.map((v) => v.nome)

// { lucy: '/midia/...' | null, erica: ... }
async function listarRetratos(env) {
  const { results } = await env.DB.prepare('SELECT pessoa, arquivo FROM retratos').all()
  const arquivos = Object.fromEntries(results.map((r) => [r.pessoa, `/midia/${r.arquivo}`]))
  return Object.fromEntries(PESSOAS.map((p) => [p, arquivos[p] ?? null]))
}

// Bytes ocupados pelas mídias. As fotos da dupla e as capas são pequenas e ficam de fora.
const somarUso = async (env) =>
  (await env.DB.prepare('SELECT (SELECT COALESCE(SUM(tamanho), 0) FROM arquivos) + (SELECT COALESCE(SUM(tamanho), 0) FROM topo) AS total').first()).total

// { url, capa } do vídeo do topo enviado pelo painel, ou null.
async function buscarTopo(env) {
  const topo = await env.DB.prepare('SELECT arquivo FROM topo').first()
  return topo ? { url: `/midia/${topo.arquivo}`, capa: `/midia/${topo.arquivo}-capa` } : null
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const { pathname } = url
    const { method } = request
    try {
      const midia = pathname.match(ROTA_MIDIA)
      if (midia && (method === 'GET' || method === 'HEAD')) return await servirMidia(request, env, midia[1])
      if (pathname === '/api/portfolio' && method === 'GET') {
        const [itens, nomes] = await Promise.all([listar(env), listarNomes(env)])
        return json({ itens: itens.map(paraSite), nomes })
      }
      if (pathname === '/api/dupla' && method === 'GET') return json({ fotos: await listarRetratos(env) })
      if (pathname === '/api/topo' && method === 'GET') return json({ video: await buscarTopo(env) })
      if (pathname.startsWith('/api/admin/')) {
        if (!(await autenticar(request, env))) return erro('Entre com o e-mail da GueZ.', 401)
        // Bloqueia envio disparado por outro site com a sessão de quem está logada.
        if (method !== 'GET' && request.headers.get('Origin') !== url.origin) {
          return erro('Origem não permitida.', 403)
        }
        return await admin(request, env, url)
      }
      if (pathname.startsWith('/videos/') && (method === 'GET' || method === 'HEAD')) return await servirVideoDoSite(request, env)
      if (/^\/(api|midia)\//.test(pathname)) return erro('Não encontrado.', 404)
      // Páginas do site pedidas por robôs e prévias de link, que não mandam os
      // cabeçalhos de navegação: sem isto receberiam 404.
      return await env.ASSETS.fetch(request)
    } catch (e) {
      console.error('erro na api', method, pathname, e?.message)
      return erro('Algo deu errado. Tente de novo.', 500)
    }
  },
}

async function admin(request, env, url) {
  const { method } = request
  const { pathname } = url

  if (pathname === '/api/admin/midias' && method === 'GET') {
    const [itens, nomes, fotos, topo, usado] = await Promise.all([
      listar(env),
      listarNomes(env),
      listarRetratos(env),
      buscarTopo(env),
      somarUso(env),
    ])
    return json({
      nomes,
      fotos,
      topo,
      itens: itens.map(paraSite),
      usado,
      limite: MAX_TOTAL,
    })
  }
  if (pathname === '/api/admin/midias' && method === 'POST') return enviar(request, env, url)
  if (pathname === '/api/admin/ordem' && method === 'PUT') return ordenar(request, env)
  if (pathname === '/api/admin/vagas' && method === 'PUT') return renomearVagas(request, env)

  if (pathname === '/api/admin/topo/capa' && method === 'PUT') return guardarCapaDoTopo(request, env)
  if (pathname === '/api/admin/topo' && method === 'PUT') return trocarTopo(request, env, url)
  if (pathname === '/api/admin/topo' && method === 'DELETE') return tirarTopo(env)

  const pessoa = pathname.match(ROTA_RETRATO)?.[1]
  if (pessoa && method === 'PUT') return trocarRetrato(request, env, pessoa)
  if (pessoa && method === 'DELETE') return tirarRetrato(env, pessoa)

  const [, arquivo, capa] = pathname.match(ROTA_ARQUIVO) ?? []
  if (capa && method === 'PUT') return guardarCapa(request, env, arquivo)
  if (arquivo && !capa && method === 'DELETE') return excluirArquivo(env, arquivo)

  const [, id, parte] = pathname.match(ROTA_ITEM) ?? []
  if (parte === '/arquivos' && method === 'POST') return enviarArquivo(request, env, id)
  if (parte === '/ordem' && method === 'PUT') return ordenar(request, env, 'arquivos', id)
  if (parte) return erro('Não encontrado.', 404)
  if (id && method === 'PATCH') return editar(request, env, id)
  if (id && method === 'DELETE') {
    const [arquivos, , cards] = await env.DB.batch([
      env.DB.prepare('SELECT id FROM arquivos WHERE midia_id = ?').bind(id),
      env.DB.prepare('DELETE FROM arquivos WHERE midia_id = ?').bind(id),
      env.DB.prepare('DELETE FROM midias WHERE id = ?').bind(id),
    ])
    if (!cards.meta.changes) return erro('Esse item não existe mais.', 404)
    await env.MIDIAS.delete(arquivos.results.flatMap((a) => [a.id, `${a.id}-capa`]))
    return json({ ok: true })
  }
  return erro('Não encontrado.', 404)
}

// Guarda o corpo do pedido no R2 e chama `registrar(id, tipo, tamanho)`, que devolve os
// comandos do banco. Se o banco falhar, o arquivo sai: nada fica solto ocupando espaço.
async function guardarArquivo(request, env, registrar) {
  const type = request.headers.get('Content-Type') ?? ''
  const size = Number(request.headers.get('Content-Length'))
  const problema = erroDoArquivo({ type, size })
  if (problema) return erro(problema, 400)
  if ((await somarUso(env)) + size > MAX_TOTAL) return erro('O espaço grátis acabou. Exclua algum item antes.', 409)

  const id = crypto.randomUUID()
  const salvo = await env.MIDIAS.put(id, request.body, { httpMetadata: { contentType: type } })
  try {
    await env.DB.batch(registrar(id, TIPOS_ACEITOS[type], salvo.size))
  } catch (e) {
    await env.MIDIAS.delete(id)
    throw e
  }
  return json({ id }, 201)
}

// Card novo com o primeiro arquivo, que usa o mesmo id.
async function enviar(request, env, url) {
  const dados = {
    titulo: url.searchParams.get('titulo') ?? '',
    categoria: url.searchParams.get('categoria') ?? '',
    vaga: lerVaga(url.searchParams.get('vaga')),
  }
  const problema = erroDosDados(dados)
  if (problema) return erro(problema, 400)
  return guardarArquivo(request, env, (id, tipo, tamanho) => [
    // Quem ocupava o espaço vai para Avulsos: nada se perde.
    env.DB.prepare('UPDATE midias SET vaga = NULL WHERE vaga = ?').bind(dados.vaga),
    env.DB.prepare(
      `INSERT INTO midias (id, titulo, categoria, tipo, tamanho, vaga, ordem)
       VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MIN(ordem), 0) - 1 FROM midias))`,
    ).bind(id, dados.titulo.trim(), dados.categoria, tipo, tamanho, dados.vaga),
    env.DB.prepare('INSERT INTO arquivos (id, midia_id, tipo, tamanho, ordem) VALUES (?1, ?1, ?2, ?3, 0)').bind(id, tipo, tamanho),
  ])
}

// Mais um arquivo no fim do carrossel de um card.
async function enviarArquivo(request, env, card) {
  const atual = await env.DB.prepare(
    'SELECT (SELECT COUNT(*) FROM arquivos WHERE midia_id = midias.id) AS total FROM midias WHERE id = ?',
  )
    .bind(card)
    .first()
  if (!atual) return erro('Esse item não existe mais.', 404)
  if (atual.total >= MAX_POR_CARD) return erro(`Cada card aceita até ${MAX_POR_CARD} fotos e vídeos.`, 409)
  return guardarArquivo(request, env, (id, tipo, tamanho) => [
    env.DB.prepare(
      `INSERT INTO arquivos (id, midia_id, tipo, tamanho, ordem)
       VALUES (?1, ?2, ?3, ?4, (SELECT COALESCE(MAX(ordem), -1) + 1 FROM arquivos WHERE midia_id = ?2))`,
    ).bind(id, card, tipo, tamanho),
  ])
}

// Tira um arquivo do carrossel. O último não sai por aqui: aí é o card que se exclui.
async function excluirArquivo(env, id) {
  const { meta } = await env.DB.prepare(
    `DELETE FROM arquivos WHERE id = ?1
     AND (SELECT COUNT(*) FROM arquivos WHERE midia_id = (SELECT midia_id FROM arquivos WHERE id = ?1)) > 1`,
  )
    .bind(id)
    .run()
  if (!meta.changes) {
    const existe = await env.DB.prepare('SELECT 1 FROM arquivos WHERE id = ?').bind(id).first()
    return existe ? erro('O card precisa de pelo menos uma foto ou vídeo.', 409) : erro('Esse arquivo não existe mais.', 404)
  }
  await env.MIDIAS.delete([id, `${id}-capa`])
  return json({ ok: true })
}

async function guardarCapa(request, env, id) {
  if (imagemInvalida(request, ['image/jpeg'], MAX_CAPA)) return erro('Capa inválida.', 400)
  const arquivo = await env.DB.prepare('SELECT tipo FROM arquivos WHERE id = ?').bind(id).first()
  if (arquivo?.tipo !== 'video') return erro('Esse vídeo não existe mais.', 404)
  await env.MIDIAS.put(`${id}-capa`, request.body, { httpMetadata: { contentType: 'image/jpeg' } })
  await env.DB.prepare('UPDATE arquivos SET capa = 1 WHERE id = ?').bind(id).run()
  return json({ ok: true })
}

const imagemInvalida = (request, tipos, max) => {
  const size = Number(request.headers.get('Content-Length'))
  return !tipos.includes(request.headers.get('Content-Type')) || !(size > 0) || size > max
}

const buscarRetrato = async (env, pessoa) =>
  (await env.DB.prepare('SELECT arquivo FROM retratos WHERE pessoa = ?').bind(pessoa).first())?.arquivo

// Arquivo novo a cada troca: o endereço muda e ninguém vê a foto antiga guardada.
async function trocarRetrato(request, env, pessoa) {
  if (imagemInvalida(request, ['image/webp', 'image/jpeg'], MAX_RETRATO)) return erro('Foto inválida.', 400)
  const tipo = request.headers.get('Content-Type')
  const anterior = await buscarRetrato(env, pessoa)
  const arquivo = crypto.randomUUID()
  await env.MIDIAS.put(arquivo, request.body, { httpMetadata: { contentType: tipo } })
  try {
    await env.DB.prepare('INSERT INTO retratos (pessoa, arquivo) VALUES (?1, ?2) ON CONFLICT (pessoa) DO UPDATE SET arquivo = ?2')
      .bind(pessoa, arquivo)
      .run()
  } catch (e) {
    await env.MIDIAS.delete(arquivo)
    throw e
  }
  if (anterior) await env.MIDIAS.delete(anterior)
  return json({ ok: true })
}

async function tirarRetrato(env, pessoa) {
  const anterior = await buscarRetrato(env, pessoa)
  await env.DB.prepare('DELETE FROM retratos WHERE pessoa = ?').bind(pessoa).run()
  if (anterior) await env.MIDIAS.delete(anterior)
  return json({ ok: true })
}

async function guardarCapaDoTopo(request, env) {
  if (imagemInvalida(request, ['image/jpeg'], MAX_CAPA)) return erro('Capa inválida.', 400)
  const id = crypto.randomUUID()
  await env.MIDIAS.put(`${id}-capa`, request.body, { httpMetadata: { contentType: 'image/jpeg' } })
  return json({ id }, 201)
}

const apagarTopo = (env, arquivo) => env.MIDIAS.delete([arquivo, `${arquivo}-capa`])

// Entra no ar só depois de vídeo e capa guardados; aí o anterior sai.
async function trocarTopo(request, env, url) {
  const id = url.searchParams.get('id') ?? ''
  const size = Number(request.headers.get('Content-Length'))
  if (!ID_VALIDO.test(id) || !(await env.MIDIAS.head(`${id}-capa`))) return erro('Envie o vídeo de novo.', 400)
  // Id já em uso é de um arquivo no ar: não pode ser sobrescrito.
  if (await env.MIDIAS.head(id)) return erro('Envie o vídeo de novo.', 400)
  if (request.headers.get('Content-Type') !== 'video/mp4' || !(size > 0) || size > MAX_TOPO) {
    await env.MIDIAS.delete(`${id}-capa`)
    return erro('Vídeo inválido. Use MP4 de até 100 MB.', 400)
  }
  if ((await somarUso(env)) + size > MAX_TOTAL) {
    await env.MIDIAS.delete(`${id}-capa`)
    return erro('O espaço grátis acabou. Exclua algum item antes.', 409)
  }
  const anterior = await env.DB.prepare('SELECT arquivo FROM topo').first()
  try {
    const guardado = await env.MIDIAS.put(id, request.body, { httpMetadata: { contentType: 'video/mp4' } })
    await env.DB.prepare('INSERT INTO topo (id, arquivo, tamanho) VALUES (1, ?1, ?2) ON CONFLICT (id) DO UPDATE SET arquivo = ?1, tamanho = ?2')
      .bind(id, guardado.size)
      .run()
  } catch (e) {
    await apagarTopo(env, id)
    throw e
  }
  if (anterior) await apagarTopo(env, anterior.arquivo)
  return json({ ok: true })
}

async function tirarTopo(env) {
  const anterior = await env.DB.prepare('SELECT arquivo FROM topo').first()
  await env.DB.prepare('DELETE FROM topo').run()
  if (anterior) await apagarTopo(env, anterior.arquivo)
  return json({ ok: true })
}

const lerJson = (request) => request.json().catch(() => null)

async function editar(request, env, id) {
  const corpo = await lerJson(request)
  if (!corpo) return erro('Dados inválidos.', 400)
  const dados = { titulo: corpo.titulo, categoria: corpo.categoria, vaga: lerVaga(corpo.vaga) }
  const problema = erroDosDados(dados)
  if (problema) return erro(problema, 400)

  const item = await env.DB.prepare('SELECT vaga FROM midias WHERE id = ?').bind(id).first()
  if (!item) return erro('Esse item não existe mais.', 404)

  const ocupante =
    dados.vaga && dados.vaga !== item.vaga
      ? await env.DB.prepare('SELECT id FROM midias WHERE vaga = ?').bind(dados.vaga).first()
      : null
  const passos = [
    env.DB.prepare('UPDATE midias SET titulo = ?, categoria = ?, vaga = ? WHERE id = ?').bind(
      dados.titulo.trim(), dados.categoria, dados.vaga, id,
    ),
  ]
  if (ocupante) {
    // Os dois trocam de lugar; se este era avulso, o outro vira avulso.
    passos.unshift(env.DB.prepare('UPDATE midias SET vaga = NULL WHERE id = ?').bind(ocupante.id))
    passos.push(env.DB.prepare('UPDATE midias SET vaga = ? WHERE id = ?').bind(item.vaga, ocupante.id))
  }
  await env.DB.batch(passos)
  return json({ ok: true })
}

// `tabela`: 'midias' (avulsos) ou 'arquivos' (carrossel do card `dono`).
async function ordenar(request, env, tabela = 'midias', dono = null) {
  const ids = (await lerJson(request))?.ids
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every((i) => typeof i === 'string')) {
    return erro('Dados inválidos.', 400)
  }
  // Uma consulta só: mantém a troca atômica e longe do limite de consultas.
  await env.DB.prepare(
    `UPDATE ${tabela} SET ordem = (SELECT key FROM json_each(?1) WHERE value = ${tabela}.id)
     WHERE id IN (SELECT value FROM json_each(?1)) AND ${tabela === 'arquivos' ? 'midia_id = ?2' : '?2 IS NULL'}`,
  )
    .bind(JSON.stringify(ids), dono)
    .run()
  return json({ ok: true })
}

// Recebe só os espaços que mudaram: { nomes: { "3": "Nome novo" } }. A mídia que
// está no espaço muda junto, para o nome ser um só no painel e no site.
async function renomearVagas(request, env) {
  const nomes = Object.entries((await lerJson(request))?.nomes ?? {}).map(([vaga, nome]) => [lerVaga(vaga), nome])
  if (!nomes.length || nomes.some(([vaga]) => !vaga)) return erro('Dados inválidos.', 400)
  const problema = nomes.map(([, nome]) => erroDoNome(nome)).find(Boolean)
  if (problema) return erro(problema, 400)
  await env.DB.batch(
    nomes.flatMap(([vaga, nome]) => [
      env.DB.prepare('UPDATE vagas SET nome = ? WHERE vaga = ?').bind(nome.trim(), vaga),
      env.DB.prepare('UPDATE midias SET titulo = ? WHERE vaga = ?').bind(nome.trim(), vaga),
    ]),
  )
  return json({ ok: true })
}

async function servirMidia(request, env, id) {
  const pedeTrecho = request.headers.has('Range')
  let obj
  try {
    obj = await env.MIDIAS.get(id, { onlyIf: request.headers, ...(pedeTrecho && { range: request.headers }) })
  } catch (e) {
    if (pedeTrecho) return new Response(null, { status: 416 })
    throw e
  }
  if (!obj) return erro('Não encontrado.', 404)

  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    ETag: obj.httpEtag,
  })
  obj.writeHttpMetadata(headers)
  if (!obj.body) return new Response(null, { status: 304, headers })

  let status = 200
  let tamanho = obj.size
  if (pedeTrecho && obj.range) {
    const inicio = obj.range.offset ?? obj.size - obj.range.suffix
    tamanho = obj.range.length ?? obj.size - inicio
    const pedido = Number(request.headers.get('Range').match(/^bytes=(\d+)-/)?.[1] ?? 0)
    if (pedido >= obj.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${obj.size}` } })
    headers.set('Content-Range', `bytes ${inicio}-${inicio + tamanho - 1}/${obj.size}`)
    status = 206
  }
  headers.set('Content-Length', String(tamanho))
  return new Response(request.method === 'HEAD' ? null : obj.body, { status, headers })
}

// Vídeos de public/videos. Os arquivos estáticos ignoram o pedido de trechos
// (Range), e sem isso o iPhone não toca. São poucos e pequenos: cabem na memória.
async function servirVideoDoSite(request, env) {
  const resp = await env.ASSETS.fetch(new Request(request.url))
  if (!resp.headers.get('Content-Type')?.startsWith('video/')) return erro('Não encontrado.', 404)
  const dados = await resp.arrayBuffer()
  const total = dados.byteLength
  const headers = new Headers({
    'Content-Type': resp.headers.get('Content-Type'),
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
  })
  const corpo = (parte) => (request.method === 'HEAD' ? null : parte)

  const [, de, ate] = request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/) ?? []
  if (!de && !ate) {
    headers.set('Content-Length', String(total))
    return new Response(corpo(dados), { headers })
  }
  const inicio = de ? Number(de) : Math.max(0, total - Number(ate))
  const fim = de && ate ? Math.min(Number(ate), total - 1) : total - 1
  if (inicio > fim) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } })
  }
  headers.set('Content-Range', `bytes ${inicio}-${fim}/${total}`)
  headers.set('Content-Length', String(fim - inicio + 1))
  return new Response(corpo(dados.slice(inicio, fim + 1)), { status: 206, headers })
}
