// Contas da lista de arquivos do editor do painel, antes de publicar.

export function mover(lista, indice, passo) {
  const nova = [...lista]
  ;[nova[indice], nova[indice + passo]] = [nova[indice + passo], nova[indice]]
  return nova
}

// O que publicar para o card sair de `antes` e chegar em `agora`. Arquivo novo tem
// `arquivo`; o que já está no site, não.
export function diferenca(antes, agora) {
  const ficaram = new Set(agora.map((m) => m.id))
  const removidos = antes.filter((m) => !ficaram.has(m.id)).map((m) => m.id)
  const novos = agora.filter((m) => m.arquivo)
  // Depois de enviar, o servidor deixa os novos no fim: só reordena se isso não bastar.
  const natural = [...antes.filter((m) => ficaram.has(m.id)), ...novos].map((m) => m.id)
  const reordenar = agora.some((m, i) => m.id !== natural[i])
  return { removidos, novos, reordenar, mudou: removidos.length > 0 || novos.length > 0 || reordenar }
}
