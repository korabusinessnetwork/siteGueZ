import { useCallback, useEffect, useRef, useState } from 'react'
import { useAvisoAoSair } from './useAvisoAoSair.js'

// Preparo de um arquivo antes do envio, com o andamento da conversão (null = não está
// convertendo). Sair da tela cancela.
export function usePreparoDeVideo() {
  const controle = useRef(null)
  const [preparando, setPreparando] = useState(false)
  const [conversao, setConversao] = useState(null)
  useAvisoAoSair(conversao !== null)

  const cancelar = useCallback(() => controle.current?.abort(), [])
  useEffect(() => cancelar, [cancelar])

  // `tarefa` recebe { aoProgredir, sinal }. Devolve o resultado, ou null se cancelado.
  const preparar = useCallback(
    async (tarefa) => {
      cancelar()
      const atual = new AbortController()
      controle.current = atual
      setPreparando(true)
      try {
        const pronto = await tarefa({ aoProgredir: setConversao, sinal: atual.signal })
        return atual.signal.aborted ? null : pronto
      } catch (e) {
        if (atual.signal.aborted) return null
        throw e
      } finally {
        if (controle.current === atual) {
          setPreparando(false)
          setConversao(null)
        }
      }
    },
    [cancelar],
  )
  return { preparando, conversao, preparar, cancelar }
}
