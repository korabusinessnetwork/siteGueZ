import { useLayoutEffect, useRef } from 'react'
import { IoClose } from 'react-icons/io5'

// Lightbox de foto e vídeo, DENTRO do site:
//   kind 'foto'  → <img>
//   kind 'file'  → <video> nativo (autoplay ao abrir, controles, inline)
//   kind youtube/vimeo → player embutido (iframe), 16:9
// O player só é montado enquanto o modal está aberto (lazy). O <dialog> nativo
// prende o foco, fecha no Esc e devolve o foco ao card de origem.
export default function MidiaModal({ kind, src, titulo, onClose }) {
  const dialogRef = useRef(null)
  const isFile = kind === 'file' || kind === 'foto'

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

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={onClose}
      aria-label={titulo}
      className="m-0 w-full h-full max-w-none max-h-none border-0 bg-marrom/85 p-4 backdrop:bg-transparent"
    >
      <div className="flex min-h-full items-center justify-center">
        <div
          className={`relative w-full ${isFile ? 'max-w-2xl' : 'max-w-3xl'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="mb-3 ml-auto grid place-items-center w-11 h-11 rounded-full bg-creme text-marrom hover:bg-papel focus-visible:outline-dourado"
          >
            <IoClose size={20} aria-hidden="true" />
          </button>

          {kind === 'foto' ? (
            <img src={src} alt={titulo} className="block mx-auto max-w-full max-h-[75vh] rounded-md shadow-soft" />
          ) : kind === 'file' ? (
            <video
              src={src}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[75vh] rounded-md bg-black shadow-soft"
            />
          ) : (
            <div className="relative w-full aspect-video overflow-hidden rounded-md bg-black shadow-soft">
              <iframe
                src={src}
                title={titulo}
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
              />
            </div>
          )}

          <div className="mt-3 text-center text-sm text-creme-sobre-escuro">{titulo}</div>
        </div>
      </div>
    </dialog>
  )
}
