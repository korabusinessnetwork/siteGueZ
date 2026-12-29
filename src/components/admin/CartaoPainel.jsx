import MidiaDoCartao from './MidiaDoCartao.jsx'

// Cartão de um avulso: tocar abre a edição.
export default function CartaoPainel({ item, detalhe, onAbrir, children }) {
  return (
    <li className="flex flex-col gap-2 min-w-0">
      <button
        type="button"
        onClick={onAbrir}
        className="group flex-1 flex flex-col text-left rounded-md overflow-hidden border bg-papel border-linha shadow-soft hover:border-marrom-label"
      >
        <MidiaDoCartao item={item} />
        <span className="block px-3 py-2.5">
          <span className="sr-only">Editar </span>
          <span className="block text-sm font-semibold leading-tight break-words">{item.titulo}</span>
          <span className="block text-[13px] text-marrom-label mt-0.5">{detalhe}</span>
        </span>
      </button>
      {children}
    </li>
  )
}
