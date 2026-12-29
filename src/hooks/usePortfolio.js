import { useEffect, useState } from 'react'
import { montarPortfolio } from '../constants/portfolio.js'
import { listarPortfolio } from '../lib/portfolioApi.js'

// Página inicial primeiro, avulsos depois. Sem painel, só os nomes dos espaços.
export function usePortfolio() {
  const [itens, setItens] = useState(() => montarPortfolio([]))
  useEffect(() => {
    let ativo = true
    listarPortfolio()
      .then(({ itens, nomes }) => ativo && setItens(montarPortfolio(itens, nomes)))
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [])
  return itens
}
