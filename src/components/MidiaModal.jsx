import { useLayoutEffect, useRef } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6'
import { IoClose } from 'react-icons/io5'
import Button from './Button.jsx'
import PalcoMidia from './PalcoMidia.jsx'

const DESLIZE_MINIMO = 60
const AREA_DOS_CONTROLES = 90 // px de baixo do vídeo, onde o dedo arrasta o tempo

const icone =
  'shrink-0 grid place-items-center w-11 h-11 rounded-full border-[1.5px] border-creme/50 text-creme hover:bg-creme/10 disabled:opacity-30 disabled:hover:bg-transparent'

// Player de foto e vídeo, dentro do site. O <dialog> nativo prende o foco, fecha
// no Esc e devolve o foco ao card. Setas do teclado e deslizar trocam de item.
export default function MidiaModal({ item, posicao, total, onAnterior, onProximo, onClose, previa = false }) {
  const dialogRef = useRef(null)
  const toque = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden' // trava o scroll do fundo
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflowAnterior
    }
  }, [])

  const onKeyDown = (e) => {
    if (e.target.tagName === 'VIDEO') return // com o foco no vídeo, as setas avançam o tempo
    if (e.key === 'ArrowLeft') onAnterior?.()
    if (e.key === 'ArrowRight') onProximo?.()
  }
  const onTouchStart = (e) => {
    const { clientX, clientY } = e.touches[0]
    const naBarra = e.target.tagName === 'VIDEO' && clientY > e.target.getBoundingClientRect().bottom - AREA_DOS_CONTROLES
    toque.current = e.touches.length === 1 && !naBarra ? { x: clientX, y: clientY } : null
  }
  const onTouchEnd = (e) => {
    if (!toque.current) return
    const dx = e.changedTouches[0].clientX - toque.current.x
    const dy = e.changedTouches[0].clientY - toque.current.y
    toque.current = null
    if (Math.abs(dx) < DESLIZE_MINIMO || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (dx > 0) onAnterior?.()
    else onProximo?.()
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation() // o painel abre o player dentro de outro dialog
        onClose()
      }}
      onKeyDown={onKeyDown}
      aria-label={item.titulo}
      className="m-0 w-full h-dvh max-w-none max-h-none border-0 bg-marrom p-0 text-creme backdrop:bg-transparent"
    >
      <div className="flex flex-col baixa:flex-row-reverse gap-3 h-full p-3 md:p-5">
        <div className="flex items-center gap-3 baixa:items-start">
          <p className="flex-1 min-w-0 truncate font-display text-lg md:text-xl baixa:hidden">{item.titulo}</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className={icone}>
            <IoClose size={22} aria-hidden="true" />
          </button>
        </div>

        <div
          className="flex-1 min-h-0 min-w-0 flex items-center justify-center [container-type:size]"
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <PalcoMidia key={item.id} item={item} />
        </div>

        <div className="flex baixa:flex-col items-center justify-center gap-3">
          {total > 1 && (
            <button type="button" onClick={onAnterior ?? undefined} disabled={!onAnterior} aria-label="Anterior" className={icone}>
              <FaChevronLeft size={16} aria-hidden="true" />
            </button>
          )}
          {!previa && (
            <Button
              to="/contato"
              state={{ mensagem: item.mensagem ?? `Vi "${item.titulo}" no portfólio e quero um conteúdo assim.` }}
              variant="gold"
              className="baixa:hidden"
            >
              Quero um conteúdo assim
            </Button>
          )}
          {total > 1 && (
            <button type="button" onClick={onProximo ?? undefined} disabled={!onProximo} aria-label="Próximo" className={icone}>
              <FaChevronRight size={16} aria-hidden="true" />
            </button>
          )}
          <span className="sr-only" aria-live="polite">{`${posicao} de ${total}: ${item.titulo}`}</span>
        </div>
      </div>
    </dialog>
  )
}
