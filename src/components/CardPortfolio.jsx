import { FaPlay } from 'react-icons/fa6'
import ImagePlaceholder from './ImagePlaceholder.jsx'

function Capa({ item, proporcao }) {
  const { midia } = item
  const cls = `block w-full object-cover bg-creme-escuro transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03] ${proporcao}`
  const imagem = midia?.kind === 'foto' ? midia.src : midia?.capa
  if (imagem) return <img src={imagem} alt="" loading="lazy" className={cls} />
  if (midia?.kind === 'file') {
    // Vídeo ainda sem capa: #t=0.1 faz o navegador mostrar o primeiro quadro.
    return <video src={`${midia.src}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className={cls} />
  }
  return (
    <ImagePlaceholder
      label={`Imagem de ${item.titulo} em breve`}
      marca
      bordered={false}
      rounded="rounded-none"
      className={`w-full ${proporcao}`}
    />
  )
}

export default function CardPortfolio({ item, onAbrir, emPe = false, titulo: Titulo = 'h3' }) {
  const proporcao = emPe ? 'aspect-[9/16]' : 'aspect-[4/5]' // a maior parte do conteúdo é vertical
  const { midia } = item
  const ehVideo = midia && midia.kind !== 'foto'
  return (
    <div className="group bg-papel border border-linha rounded-md overflow-hidden shadow-soft">
      <div className="relative overflow-hidden">
        {midia ? (
          <button
            type="button"
            onClick={onAbrir}
            aria-label={`${ehVideo ? 'Assistir' : 'Ver foto'}: ${item.titulo}`}
            className="block w-full focus-visible:outline-offset-[-2px]"
          >
            <Capa item={item} proporcao={proporcao} />
          </button>
        ) : (
          <Capa item={item} proporcao={proporcao} />
        )}
        {ehVideo && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 grid place-items-center w-11 h-11 rounded-full bg-laranja-cta">
            <FaPlay className="text-papel ml-0.5" size={14} aria-hidden="true" />
          </span>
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
