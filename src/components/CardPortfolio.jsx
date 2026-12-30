import { FaPlay } from 'react-icons/fa6'
import CarrosselDoCard from './CarrosselDoCard.jsx'
import ImagePlaceholder from './ImagePlaceholder.jsx'
import ImagemDoCard from './ImagemDoCard.jsx'

// Card do portfólio. Com uma mídia, fica parado; com várias, vira carrossel. `onAbrir`
// recebe o id da mídia tocada, e `parado` segura os carrosséis.
export default function CardPortfolio({ item, onAbrir, parado = false, emPe = false, titulo: Titulo = 'h3' }) {
  const proporcao = emPe ? 'aspect-[9/16]' : 'aspect-[4/5]' // a maior parte do conteúdo é vertical
  const { midia, midias = [] } = item
  const ehVideo = midia && midia.kind !== 'foto'
  return (
    <div className="group min-w-0 bg-papel border border-linha rounded-md overflow-hidden shadow-soft">
      <div className="relative overflow-hidden">
        {midias.length > 1 ? (
          <CarrosselDoCard item={item} proporcao={proporcao} parado={parado} onAbrir={onAbrir} />
        ) : midia ? (
          <button
            type="button"
            onClick={() => onAbrir?.(midia.id)}
            aria-label={`${ehVideo ? 'Assistir' : 'Ver foto'}: ${item.titulo}`}
            className="block w-full focus-visible:outline-offset-[-2px]"
          >
            <ImagemDoCard midia={midia} className={`transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03] ${proporcao}`} />
            {ehVideo && (
              <span className="absolute bottom-2.5 right-2.5 grid place-items-center w-11 h-11 rounded-full bg-laranja-cta">
                <FaPlay className="text-papel ml-0.5" size={14} aria-hidden="true" />
              </span>
            )}
          </button>
        ) : (
          <ImagePlaceholder
            label={`Imagem de ${item.titulo} em breve`}
            marca
            bordered={false}
            rounded="rounded-none"
            className={`w-full ${proporcao}`}
          />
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
