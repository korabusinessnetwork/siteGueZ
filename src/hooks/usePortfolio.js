import { useEffect, useState } from 'react'
import { montarPortfolio } from '../constants/portfolio.js'
import { listarPortfolio } from '../lib/portfolioApi.js'

// Destaques primeiro, avulsos depois. Sem painel (ou fora do ar), só os cases fixos.
export function usePortfolio() {
  const [itens, setItens] = useState(() => montarPortfolio([]))
  useEffect(() => {
    let ativo = true
    listarPortfolio()
      .then((doPainel) => ativo && setItens(montarPortfolio(doPainel)))
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [])
  return itens
}
