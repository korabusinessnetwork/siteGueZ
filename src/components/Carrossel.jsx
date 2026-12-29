import { useEffect, useRef, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6'

const setaCls =
  'grid place-items-center w-11 h-11 rounded-full border-[1.5px] border-marrom hover:bg-marrom/5 disabled:opacity-30 disabled:hover:bg-transparent'

// Faixa de arrastar com o dedo; no computador ganha setas quando não cabe tudo.
// Nunca anda sozinha.
export default function Carrossel({ rotulo, className = '', children }) {
  const faixaRef = useRef(null)
  const [pontas, setPontas] = useState({ inicio: true, fim: true })

  useEffect(() => {
    const faixa = faixaRef.current
    const medir = () =>
      setPontas({
        inicio: faixa.scrollLeft < 8,
        fim: faixa.scrollLeft + faixa.clientWidth > faixa.scrollWidth - 8,
      })
    medir()
    faixa.addEventListener('scroll', medir, { passive: true })
    const observador = new ResizeObserver(medir)
    observador.observe(faixa)
    return () => {
      faixa.removeEventListener('scroll', medir)
      observador.disconnect()
    }
  }, [children])

  const andar = (sentido) => faixaRef.current.scrollBy({ left: sentido * faixaRef.current.clientWidth * 0.8, behavior: 'smooth' })
  const cabeTudo = pontas.inicio && pontas.fim

  return (
    <div>
      <div
        ref={faixaRef}
        role="region"
        aria-label={rotulo}
        tabIndex={0}
        className={`faixa -mx-4 px-4 scroll-px-4 md:mx-0 md:px-0 md:scroll-px-0 pb-5 overflow-x-auto snap-x snap-mandatory ${className}`}
      >
        {children}
      </div>
      {!cabeTudo && (
        <div className="hidden md:flex gap-2">
          <button type="button" className={setaCls} disabled={pontas.inicio} onClick={() => andar(-1)} aria-label={`${rotulo}: voltar`}>
            <FaChevronLeft size={15} aria-hidden="true" />
          </button>
          <button type="button" className={setaCls} disabled={pontas.fim} onClick={() => andar(1)} aria-label={`${rotulo}: avançar`}>
            <FaChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
