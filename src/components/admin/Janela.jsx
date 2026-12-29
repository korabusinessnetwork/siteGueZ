import { useId, useLayoutEffect, useRef } from 'react'
import { IoClose } from 'react-icons/io5'

// Janela do painel: tela cheia no celular, centralizada no computador. Quem usa
// decide em `onFechar` se fecha mesmo ou pergunta antes.
export default function Janela({ titulo, onFechar, ocupado = false, children }) {
  const dialogRef = useRef(null)
  const id = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflowAnterior
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onFechar()
      }}
      aria-labelledby={id}
      className="m-0 md:m-auto w-full md:max-w-3xl h-dvh md:h-auto max-w-none max-h-none md:max-h-[92dvh] p-0 border-0 md:rounded-lg bg-creme text-marrom backdrop:bg-marrom/70"
    >
      <div className="flex flex-col h-full md:max-h-[92dvh]">
        <div className="flex items-center gap-3 px-4 md:px-6 py-3 border-b border-linha">
          <h2 id={id} className="flex-1 min-w-0 font-display text-[21px]">{titulo}</h2>
          <button
            type="button"
            onClick={onFechar}
            disabled={ocupado}
            aria-label="Fechar"
            className="grid place-items-center w-11 h-11 rounded-full hover:bg-creme-escuro disabled:opacity-40"
          >
            <IoClose size={22} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
