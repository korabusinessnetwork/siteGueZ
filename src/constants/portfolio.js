// Portfólio. Fotos, vídeos e avulsos entram pelo painel (/admin, ver ADR-007).
export const FILTROS = [
  { id: 'todos', label: 'Todos' },
  { id: 'realtime', label: 'Real time / Eventos' },
  { id: 'social', label: 'Social' },
  { id: 'foto', label: 'Foto' },
  { id: 'video', label: 'Vídeo' },
]

// Nomes dos 4 espaços da página inicial se o painel não responder. Os de verdade
// vêm do painel, onde a equipe muda.
export const CASES_DESTAQUE = ['Beca Malheiros', 'Bynice Modas', 'Escola Fernanda Carvalho', 'Abitar Home']

const chave = (titulo) => titulo.trim().toLowerCase()

// Os espaços com o que está em cada um: { vaga, nome, item | null }. Espaço vazio
// mostra o case dele, ou outro que ainda não apareça, para não repetir nome.
export function montarVagas(itens, nomes = CASES_DESTAQUE) {
  const usados = new Set(itens.filter((i) => i.vaga).map((i) => chave(i.titulo)))
  const vagas = nomes.map((nome, i) => {
    const item = itens.find((m) => m.vaga === i + 1) ?? null
    if (item) return { vaga: i + 1, nome: item.titulo, item }
    const livre = !usados.has(chave(nome))
    if (livre) usados.add(chave(nome))
    return { vaga: i + 1, nome: livre ? nome : null, item: null }
  })
  return vagas.map((v) => {
    if (v.nome) return v
    const nome = nomes.find((c) => !usados.has(chave(c))) ?? 'Em breve'
    usados.add(chave(nome))
    return { ...v, nome }
  })
}

export const cardsDaHome = (itens, nomes) =>
  montarVagas(itens, nomes).map(({ vaga, nome, item }) => item ?? { id: `vaga-${vaga}`, titulo: nome, vaga })

// Portfólio completo: página inicial primeiro, avulsos depois.
export const montarPortfolio = (itens, nomes) => [...cardsDaHome(itens, nomes), ...itens.filter((i) => !i.vaga)]

// Cada foto ou vídeo por si, na ordem dos cards: é o que o player percorre.
export const soltarMidias = (itens) =>
  itens.flatMap((item) => (item.midias ?? []).map((midia) => ({ ...item, id: midia.id, midia, midias: [midia] })))

// Vídeos da faixa estilo reels, que só aparece quando há o bastante para arrastar.
export const MINIMO_REELS = 5
export function videosParaReels(itens) {
  const videos = soltarMidias(itens).filter((i) => i.midia.kind === 'file')
  return videos.length >= MINIMO_REELS ? videos : []
}

// Só os filtros que têm algum trabalho; com menos de dois, não há o que filtrar.
export function filtrosComItens(itens) {
  const uteis = FILTROS.filter((f) => f.id === 'todos' || itens.some((i) => i.cat === f.id))
  return uteis.length > 2 ? uteis : []
}
