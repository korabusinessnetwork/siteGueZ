import { useEffect } from 'react'

// Enquanto `ativo`, o navegador pergunta antes de fechar ou recarregar a página.
export function useAvisoAoSair(ativo) {
  useEffect(() => {
    if (!ativo) return
    const perguntar = (e) => {
      e.preventDefault()
      e.returnValue = '' // exigido por navegadores mais antigos
    }
    window.addEventListener('beforeunload', perguntar)
    return () => window.removeEventListener('beforeunload', perguntar)
  }, [ativo])
}
