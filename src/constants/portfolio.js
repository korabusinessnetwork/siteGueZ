// Portfólio. As fotos, os vídeos e os trabalhos avulsos entram pelo painel
// (/admin, ver ADR-007). Aqui ficam só os 4 cases em destaque, que seguram o
// lugar na Home até cada um ganhar mídia no painel com o mesmo título.
export const FILTROS = [
  { id: 'todos', label: 'Todos' },
  { id: 'realtime', label: 'Real time / Eventos' },
  { id: 'social', label: 'Social' },
  { id: 'foto', label: 'Foto' },
  { id: 'video', label: 'Vídeo' },
]

export const MAX_DESTAQUES = 4

export const CASES_DESTAQUE = [
  { id: 'beca-malheiros', titulo: 'Beca Malheiros' },
  { id: 'bynice-modas', titulo: 'Bynice Modas' },
  { id: 'escola-fernanda-carvalho', titulo: 'Escola Fernanda Carvalho' },
  { id: 'abitar-home', titulo: 'Abitar Home' },
].map((c) => ({ ...c, destaque: true }))

const chave = (titulo) => titulo.trim().toLowerCase()

// Junta o painel com os cases fixos: destaques primeiro (completados com os
// cases que ainda não têm mídia, até 4) e os avulsos depois.
export function montarPortfolio(doPainel, fixos = CASES_DESTAQUE) {
  const destaques = doPainel.filter((i) => i.destaque)
  const avulsos = doPainel.filter((i) => !i.destaque)
  const usados = new Set(destaques.map((i) => chave(i.titulo)))
  const faltam = Math.max(0, MAX_DESTAQUES - destaques.length)
  const semMidia = fixos.filter((c) => !usados.has(chave(c.titulo))).slice(0, faltam)
  return [...destaques, ...semMidia, ...avulsos]
}

// Só os filtros que têm algum trabalho; com menos de dois, não há o que filtrar.
export function filtrosComItens(itens) {
  const uteis = FILTROS.filter((f) => f.id === 'todos' || itens.some((i) => i.cat === f.id))
  return uteis.length > 2 ? uteis : []
}
