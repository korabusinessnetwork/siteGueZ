import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6'
import ImagemDoCard from './ImagemDoCard.jsx'
import VideoDoCard from './VideoDoCard.jsx'
import { useCarrosselDoCard } from '../hooks/useCarrosselDoCard.js'

const MAX_BOLINHAS = 7 // acima disso não cabem no card do celular, e vira número
const setaCls =
  'absolute top-1/2 -translate-y-1/2 hidden [@media(hover:hover)_and_(pointer:fine)]:grid place-items-center w-11 h-11 rounded-full bg-papel/95 text-marrom hover:bg-laranja-cta hover:text-papel focus-visible:outline-offset-[-3px]'

// Várias fotos e vídeos no mesmo card: passa sozinho, arrasta no celular e tem setas no
// computador. Tocar em um abre o player nele.
export default function CarrosselDoCard({ item, proporcao, parado, onAbrir }) {
  const { midias, titulo } = item
  const { faixaRef, posicao, atual, tocando, aoTerminar, irPara, irParaNoTeclado, eventos } = useCarrosselDoCard(midias, parado)

  const onKeyDown = (e) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!passo) return
    e.preventDefault()
    irParaNoTeclado(passo)
  }

  return (
    <div role="group" aria-roledescription="carrossel" aria-label={`${titulo}, ${midias.length} fotos e vídeos`} onKeyDown={onKeyDown} {...eventos}>
      <div ref={faixaRef} tabIndex={-1} className="faixa flex overflow-x-auto overscroll-x-contain snap-x snap-mandatory">
        {midias.map((midia, i) => (
          <button
            key={midia.id}
            type="button"
            tabIndex={i === posicao ? 0 : -1}
            onClick={() => onAbrir?.(midia.id)}
            aria-label={`${midia.kind === 'foto' ? 'Ver foto' : 'Assistir'}: ${titulo}, ${i + 1} de ${midias.length}`}
            className="relative shrink-0 w-full snap-start snap-always overflow-hidden focus-visible:outline-offset-[-3px]"
          >
            <ImagemDoCard midia={midia} className={proporcao} />
            {tocando && i === atual && <VideoDoCard midia={midia} onTerminar={aoTerminar} />}
            {midia.kind === 'file' && (
              <span className="absolute top-2 right-2 rounded-pill bg-laranja-cta text-papel px-2 py-0.5 text-[11px] font-bold">Vídeo</span>
            )}
          </button>
        ))}
      </div>
      <button type="button" className={`${setaCls} left-2`} onClick={() => irPara(-1)} aria-label={`${titulo}: voltar`}>
        <FaChevronLeft size={15} aria-hidden="true" />
      </button>
      <button type="button" className={`${setaCls} right-2`} onClick={() => irPara(1)} aria-label={`${titulo}: avançar`}>
        <FaChevronRight size={15} aria-hidden="true" />
      </button>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {midias.length > MAX_BOLINHAS ? (
          <span className="rounded-pill bg-marrom/80 text-creme px-2 py-0.5 text-[11px] font-bold">{`${posicao + 1} de ${midias.length}`}</span>
        ) : (
          midias.map((m, i) => (
            <span
              key={m.id}
              className={`h-2 rounded-full border border-marrom/25 transition-[width] duration-200 ${i === posicao ? 'w-5 bg-laranja-cta' : 'w-2 bg-papel'}`}
            />
          ))
        )}
      </div>
    </div>
  )
}
