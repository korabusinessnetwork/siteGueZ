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

const SEM_RESPOSTA = 'Sem resposta. Confira a internet ou recarregue a página para entrar de novo.'

async function chamar(caminho, { metodo = 'GET', dados } = {}) {
  let resp
  try {
    resp = await fetch(caminho, {
      method: metodo,
      ...(dados && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }),
    })
  } catch {
    throw new ErroApi('falha', SEM_RESPOSTA)
  }
  return interpretar(resp.status, resp.headers.get('Content-Type'), await resp.text())
}

const paraMidia = (a) => ({ id: a.id, kind: a.tipo === 'video' ? 'file' : 'foto', src: a.url, capa: a.capa })

// `midias` é o carrossel do card; `midia` é a primeira.
export const paraCard = (m) => ({
  id: m.id,
  titulo: m.titulo,
  cat: m.categoria,
  tag: FILTROS.find((f) => f.id === m.categoria)?.label ?? '',
  isRealtime: m.categoria === 'realtime',
  vaga: m.vaga,
  midias: m.arquivos.map(paraMidia),
  midia: paraMidia(m.arquivos[0]),
})

export async function listarPortfolio() {
  const { itens, nomes } = await chamar('/api/portfolio')
  return { itens: itens.map(paraCard), nomes }
}

export const listarRetratos = async () => (await chamar('/api/dupla')).fotos

export const buscarTopo = async () => (await chamar('/api/topo')).video

export const listarMidias = () => chamar('/api/admin/midias')
export const editarMidia = (id, dados) => chamar(`/api/admin/midias/${id}`, { metodo: 'PATCH', dados })
async function enviarImagem(caminho, imagem) {
  let resp
  try {
    resp = await fetch(caminho, { method: 'PUT', headers: { 'Content-Type': imagem.type }, body: imagem })
  } catch {
    throw new ErroApi('falha', SEM_RESPOSTA)
  }
  return interpretar(resp.status, resp.headers.get('Content-Type'), await resp.text())
}
export const enviarCapa = (id, capa) => enviarImagem(`/api/admin/arquivos/${id}/capa`, capa)
export const trocarRetrato = (pessoa, foto) => enviarImagem(`/api/admin/dupla/${pessoa}`, foto)
export const tirarRetrato = (pessoa) => chamar(`/api/admin/dupla/${pessoa}`, { metodo: 'DELETE' })

// A capa vai antes: o vídeo só entra no ar com ela pronta.
export async function trocarTopo({ arquivo, capa }, aoProgredir) {
  const { id } = await enviarImagem('/api/admin/topo/capa', capa)
  return enviarComProgresso('PUT', `/api/admin/topo?id=${id}`, arquivo, aoProgredir)
}
export const tirarTopo = () => chamar('/api/admin/topo', { metodo: 'DELETE' })

export const excluirArquivo = (id) => chamar(`/api/admin/arquivos/${id}`, { metodo: 'DELETE' })
export const ordenarArquivos = (card, ids) => chamar(`/api/admin/midias/${card}/ordem`, { metodo: 'PUT', dados: { ids } })
export const enviarArquivo = (card, arquivo, aoProgredir) =>
  enviarComProgresso('POST', `/api/admin/midias/${card}/arquivos`, arquivo, aoProgredir)
export const excluirMidia = (id) => chamar(`/api/admin/midias/${id}`, { metodo: 'DELETE' })
export const renomearVagas = (nomes) => chamar('/api/admin/vagas', { metodo: 'PUT', dados: { nomes } })
export const ordenarMidias = (ids) => chamar('/api/admin/ordem', { metodo: 'PUT', dados: { ids } })

// XMLHttpRequest porque o fetch não informa o progresso do envio.
function enviarComProgresso(metodo, caminho, arquivo, aoProgredir) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(metodo, caminho)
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

export function enviarMidia({ arquivo, titulo, categoria, vaga }, aoProgredir) {
  const params = new URLSearchParams({ titulo, categoria, vaga: vaga ?? '' })
  return enviarComProgresso('POST', `/api/admin/midias?${params}`, arquivo, aoProgredir)
}
