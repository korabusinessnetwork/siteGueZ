// Camada de serviço do portfólio: único ponto que fala com /api (ADR-007).
import { FILTROS } from '../constants/portfolio.js'

export class ErroApi extends Error {
  // motivo: 'acesso' | 'inativo' | 'falha'
  constructor(motivo, mensagem) {
    super(mensagem)
    this.motivo = motivo
  }
}

function interpretar(status, tipo, corpo) {
  // Sem o backend publicado, o site devolve o HTML da página no lugar do JSON.
  if (!tipo?.includes('application/json')) throw new ErroApi('inativo', 'O painel ainda não está ativado.')
  const dados = JSON.parse(corpo)
  if (status === 401) throw new ErroApi('acesso', dados.erro)
  if (status >= 400) throw new ErroApi('falha', dados.erro)
  return dados
}

async function chamar(caminho, { metodo = 'GET', dados } = {}) {
  let resp
  try {
    resp = await fetch(caminho, {
      method: metodo,
      ...(dados && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }),
    })
  } catch {
    throw new ErroApi('falha', 'Sem resposta. Confira a internet ou recarregue a página para entrar de novo.')
  }
  return interpretar(resp.status, resp.headers.get('Content-Type'), await resp.text())
}

export const paraCard = (m) => ({
  id: m.id,
  titulo: m.titulo,
  cat: m.categoria,
  tag: FILTROS.find((f) => f.id === m.categoria)?.label ?? '',
  isRealtime: m.categoria === 'realtime',
  destaque: m.destaque,
  midia: { kind: m.tipo === 'video' ? 'file' : 'foto', src: m.url, capa: m.capa },
})

export const listarPortfolio = async () => (await chamar('/api/portfolio')).itens.map(paraCard)

export const listarMidias = () => chamar('/api/admin/midias')
export const editarMidia = (id, dados) => chamar(`/api/admin/midias/${id}`, { metodo: 'PATCH', dados })
export async function enviarCapa(id, capa) {
  const resp = await fetch(`/api/admin/midias/${id}/capa`, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: capa })
  return interpretar(resp.status, resp.headers.get('Content-Type'), await resp.text())
}
export const excluirMidia = (id) => chamar(`/api/admin/midias/${id}`, { metodo: 'DELETE' })
export const ordenarMidias = (ids) => chamar('/api/admin/ordem', { metodo: 'PUT', dados: { ids } })

// XMLHttpRequest porque o fetch não informa o progresso do envio.
export function enviarMidia({ arquivo, titulo, categoria, destaque }, aoProgredir) {
  const params = new URLSearchParams({ titulo, categoria, destaque: destaque ? '1' : '0' })
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/admin/midias?${params}`)
    xhr.setRequestHeader('Content-Type', arquivo.type)
    xhr.upload.onprogress = (e) => e.lengthComputable && aoProgredir(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      try {
        resolve(interpretar(xhr.status, xhr.getResponseHeader('Content-Type'), xhr.responseText))
      } catch (e) {
        reject(e)
      }
    }
    xhr.onerror = () => reject(new ErroApi('falha', 'O envio foi interrompido. Confira a internet e tente de novo.'))
    xhr.send(arquivo)
  })
}
