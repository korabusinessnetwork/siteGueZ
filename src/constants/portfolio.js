// Portfólio. Fotos, vídeos e avulsos entram pelo painel (/admin, ver ADR-007).
export const FILTROS = [
  { id: 'todos', label: 'Todos' },
  { id: 'realtime', label: 'Real time / Eventos' },
  { id: 'social', label: 'Social' },
  { id: 'foto', label: 'Foto' },
  { id: 'video', label: 'Vídeo' },
]

// Os 4 espaços da página inicial, na ordem. Seguram o lugar até ganharem mídia.
export const CASES_DESTAQUE = ['Beca Malheiros', 'Bynice Modas', 'Escola Fernanda Carvalho', 'Abitar Home']

const chave = (titulo) => titulo.trim().toLowerCase()

// Os espaços com o que está em cada um: { vaga, nome, item | null }. Espaço vazio
// mostra o case dele, ou outro que ainda não apareça, para não repetir nome.
export function montarVagas(itens) {
  const usados = new Set(itens.filter((i) => i.vaga).map((i) => chave(i.titulo)))
  const vagas = CASES_DESTAQUE.map((nome, i) => {
    const item = itens.find((m) => m.vaga === i + 1) ?? null
    if (item) return { vaga: i + 1, nome: item.titulo, item }
    const livre = !usados.has(chave(nome))
    if (livre) usados.add(chave(nome))
    return { vaga: i + 1, nome: livre ? nome : null, item: null }
  })
  return vagas.map((v) => {
    if (v.nome) return v
    const nome = CASES_DESTAQUE.find((c) => !usados.has(chave(c))) ?? 'Em breve'
    usados.add(chave(nome))
    return { ...v, nome }
  })
}

export const cardsDaHome = (itens) =>
  montarVagas(itens).map(({ vaga, nome, item }) => item ?? { id: `vaga-${vaga}`, titulo: nome, vaga })

// Portfólio completo: página inicial primeiro, avulsos depois.
export const montarPortfolio = (itens) => [...cardsDaHome(itens), ...itens.filter((i) => !i.vaga)]

// Só os filtros que têm algum trabalho; com menos de dois, não há o que filtrar.
export function filtrosComItens(itens) {
  const uteis = FILTROS.filter((f) => f.id === 'todos' || itens.some((i) => i.cat === f.id))
  return uteis.length > 2 ? uteis : []
}
