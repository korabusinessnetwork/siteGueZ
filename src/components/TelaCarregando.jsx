import { useLayoutEffect } from 'react'
import logoCreme from '../assets/logo-creme.png'

// Tela entre páginas. `duracao` (ms) acerta a animação com o tempo do App.jsx.
export default function TelaCarregando({ duracao }) {
  useLayoutEffect(() => {
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflowAnterior
    }
  }, [])

  return (
    <div
      role="status"
      className="tela-carregando fixed inset-0 z-50 grid place-items-center bg-marrom"
      style={{ '--duracao': `${duracao}ms` }}
    >
      <span className="sr-only">Carregando</span>
      <div className="w-44 md:w-56">
        <img src={logoCreme} alt="" className="carregando-logo w-full h-auto" />
        <div className="mt-6 h-0.5 rounded-pill bg-creme/20 overflow-hidden">
          <div className="carregando-linha h-full bg-dourado origin-left" />
        </div>
      </div>
    </div>
  )
}
