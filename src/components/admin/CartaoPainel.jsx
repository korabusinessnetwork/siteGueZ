import { FaPlay, FaPlus } from 'react-icons/fa6'

// Cartão do painel: tocar abre a edição, ou o envio se o espaço está vazio.
export default function CartaoPainel({ nome, item, espaco, detalhe, onAbrir, children }) {
  const imagem = item && (item.tipo === 'foto' ? item.url : item.capa)
  return (
    <li className="flex flex-col gap-2 min-w-0">
      <button
        type="button"
        onClick={onAbrir}
        className={`group flex-1 flex flex-col text-left rounded-md overflow-hidden border hover:border-marrom-label ${
          item ? 'bg-papel border-linha shadow-soft' : 'border-dashed border-marrom-label'
        }`}
      >
        <span className="relative block w-full aspect-[4/5] bg-creme-escuro overflow-hidden">
          {imagem && <img src={imagem} alt="" loading="lazy" className="w-full h-full object-cover" />}
          {item && !imagem && (
            <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className="w-full h-full object-cover" />
          )}
          {!item && (
            <span className="absolute inset-0 grid place-content-center justify-items-center gap-2.5 p-3 text-center text-sm font-semibold">
              <span className="grid place-items-center w-11 h-11 rounded-full bg-laranja-cta text-papel group-hover:bg-laranja-cta-hover">
                <FaPlus size={16} aria-hidden="true" />
              </span>
              Colocar foto ou vídeo
            </span>
          )}
          {espaco && (
            <span aria-hidden="true" className="absolute top-2 left-2 grid place-items-center w-7 h-7 rounded-full bg-marrom text-creme text-[13px] font-bold">
              {espaco}
            </span>
          )}
          {item?.tipo === 'video' && (
            <span className="absolute bottom-2 right-2 grid place-items-center w-8 h-8 rounded-full bg-laranja-cta text-papel">
              <FaPlay className="ml-0.5" size={11} aria-hidden="true" />
            </span>
          )}
        </span>
        <span className="block px-3 py-2.5">
          {item && <span className="sr-only">Editar </span>}
          <span className="block text-sm font-semibold leading-tight break-words">{nome}</span>
          <span className="block text-[13px] text-marrom-label mt-0.5">{detalhe}</span>
        </span>
      </button>
      {children}
    </li>
  )
}
