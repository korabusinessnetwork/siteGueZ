import { flushSync } from 'react-dom'

// Aplica uma mudança de tela com fusão suave (View Transitions). Navegador sem
// suporte muda na hora; o CSS dá a entrada da página nesse caso.
export function comTransicao(mudar) {
  if (!document.startViewTransition) {
    mudar()
    return
  }
  const transicao = document.startViewTransition(() => flushSync(mudar))
  transicao.ready.catch(() => {}) // outra troca começou antes: esta só é pulada
}
