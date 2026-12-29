import { FaPlay } from 'react-icons/fa6'
import ImagePlaceholder from './ImagePlaceholder.jsx'

function Capa({ item, altura }) {
  const cls = `block w-full object-cover bg-creme-escuro ${altura}`
  if (item.midia?.kind === 'foto') return <img src={item.midia.src} alt="" loading="lazy" className={cls} />
  if (item.midia?.kind === 'file') {
    // #t=0.1 faz o navegador mostrar o primeiro quadro como capa.
    return <video src={`${item.midia.src}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className={cls} />
  }
  return (
    <ImagePlaceholder
      label={`Imagem de ${item.titulo} em breve`}
      marca
      bordered={false}
      rounded="rounded-none"
      className={`w-full ${altura}`}
    />
  )
}

export default function CardPortfolio({ item, onAbrir, altura, titulo: Titulo = 'h3' }) {
  const { midia } = item
  const capa = (
    <>
      <Capa item={item} altura={altura} />
      {midia && midia.kind !== 'foto' && (
        <span className="absolute inset-0 grid place-items-center pointer-events-none">
          <span className="grid place-items-center w-10 h-10 rounded-full bg-marrom/70">
            <FaPlay className="text-papel ml-0.5" size={13} aria-hidden="true" />
          </span>
        </span>
      )}
    </>
  )
  return (
    <div className="bg-papel border border-linha rounded-md overflow-hidden shadow-soft">
      <div className="relative">
        {midia ? (
          <button
            type="button"
            onClick={() => onAbrir({ ...midia, titulo: item.titulo })}
            aria-label={`${midia.kind === 'foto' ? 'Ver foto' : 'Assistir'}: ${item.titulo}`}
            className="relative block w-full focus-visible:outline-offset-[-2px]"
          >
            {capa}
          </button>
        ) : (
          capa
        )}
        {item.isRealtime && (
          <span className="pointer-events-none absolute top-2 left-2 bg-papel rounded-pill px-2 py-0.5 text-[11px] font-bold text-laranja-cta">
            REAL TIME
          </span>
        )}
      </div>
      <div className="px-3 py-2.5">
        <Titulo className="font-sans text-sm font-semibold leading-tight break-words">{item.titulo}</Titulo>
        {item.tag && <div className="text-[13px] text-marrom-label mt-0.5">{item.tag}</div>}
      </div>
    </div>
  )
}
