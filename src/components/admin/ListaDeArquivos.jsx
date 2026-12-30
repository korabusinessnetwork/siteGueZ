import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6'
import { IoClose } from 'react-icons/io5'
import ImagemDoCard from '../ImagemDoCard.jsx'

const botao = 'flex-1 grid place-items-center min-h-11 hover:bg-creme-escuro disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-offset-[-3px]'

// Fotos e vídeos do card, na ordem em que passam. `midias` = [{ id, kind, src, capa }].
export default function ListaDeArquivos({ midias, onMover, onRemover, desligado }) {
  const nome = (m, i) => `${m.kind === 'foto' ? 'foto' : 'vídeo'} ${i + 1}`
  return (
    <ol className="list-none p-0 m-0 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2.5">
      {midias.map((m, i) => (
        <li key={m.id} className="min-w-0 rounded-sm overflow-hidden border border-linha bg-papel">
          <div className="relative">
            <ImagemDoCard midia={m} className="aspect-square" />
            <span aria-hidden="true" className="absolute top-1.5 left-1.5 grid place-items-center w-6 h-6 rounded-full bg-marrom text-creme text-xs font-bold">
              {i + 1}
            </span>
            {m.kind !== 'foto' && (
              <span className="absolute top-1.5 right-1.5 rounded-pill bg-laranja-cta text-papel px-2 py-0.5 text-[11px] font-bold">Vídeo</span>
            )}
          </div>
          <div className="flex">
            <button type="button" className={botao} disabled={desligado || i === 0} onClick={() => onMover(i, -1)} aria-label={`Mover ${nome(m, i)} para antes`}>
              <FaArrowLeft size={13} aria-hidden="true" />
            </button>
            <button type="button" className={botao} disabled={desligado || midias.length < 2} onClick={() => onRemover(i)} aria-label={`Remover ${nome(m, i)}`}>
              <IoClose size={19} aria-hidden="true" />
            </button>
            <button type="button" className={botao} disabled={desligado || i === midias.length - 1} onClick={() => onMover(i, 1)} aria-label={`Mover ${nome(m, i)} para depois`}>
              <FaArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}
