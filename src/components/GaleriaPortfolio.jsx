import { useState } from 'react'
import CardPortfolio from './CardPortfolio.jsx'
import Carrossel from './Carrossel.jsx'
import MidiaModal from './MidiaModal.jsx'
import { comTransicao } from '../lib/transicao.js'

// Cards + player. Modos: 'grade'; 'cases' (arrastar no celular, 4 lado a lado no
// computador); 'reels' (vídeos em pé, sempre de arrastar). No player,
// anterior/próximo percorre só o que tem mídia.
export default function GaleriaPortfolio({ itens, modo = 'grade', rotulo, className = '', titulo }) {
  const [aberto, setAberto] = useState(null) // id do item no player
  const comMidia = itens.filter((i) => i.midia)
  const indice = comMidia.findIndex((i) => i.id === aberto)

  const cards = itens.map((item) => (
    <CardPortfolio
      key={item.id}
      item={item}
      titulo={titulo}
      emPe={modo === 'reels'}
      onAbrir={() => comTransicao(() => setAberto(item.id))}
    />
  ))

  return (
    <>
      {modo === 'grade' && <div className={`grid items-start ${className}`}>{cards}</div>}
      {modo === 'cases' && (
        <Carrossel rotulo={rotulo} className="flex items-start gap-3 md:grid md:grid-cols-4 md:gap-4 lg:gap-5 *:w-[68vw] *:max-w-72 md:*:w-auto md:*:max-w-none *:shrink-0 *:snap-start">
          {cards}
        </Carrossel>
      )}
      {modo === 'reels' && (
        <Carrossel rotulo={rotulo} className="flex items-start gap-3 md:gap-4 *:w-[56vw] *:max-w-56 *:shrink-0 *:snap-start">
          {cards}
        </Carrossel>
      )}
      {indice >= 0 && (
        <MidiaModal
          item={comMidia[indice]}
          posicao={indice + 1}
          total={comMidia.length}
          onAnterior={indice > 0 ? () => setAberto(comMidia[indice - 1].id) : null}
          onProximo={indice < comMidia.length - 1 ? () => setAberto(comMidia[indice + 1].id) : null}
          onClose={() => comTransicao(() => setAberto(null))}
        />
      )}
    </>
  )
}
