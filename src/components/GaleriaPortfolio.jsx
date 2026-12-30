import { useState } from 'react'
import CardPortfolio from './CardPortfolio.jsx'
import Carrossel from './Carrossel.jsx'
import MidiaModal from './MidiaModal.jsx'
import { soltarMidias } from '../constants/portfolio.js'
import { comTransicao } from '../lib/transicao.js'

// Cards + player. Modos: 'grade'; 'cases' (dois a dois no celular, 4 lado a lado no
// computador; não é faixa de arrastar porque o arrastar é do carrossel de cada card);
// 'reels' (vídeos em pé, um por card, de arrastar). No player, anterior/próximo percorre
// todos os arquivos, card por card.
export default function GaleriaPortfolio({ itens, modo = 'grade', rotulo, className = '', titulo }) {
  const [aberto, setAberto] = useState(null) // id da mídia no player
  const comMidia = soltarMidias(itens)
  const indice = comMidia.findIndex((i) => i.id === aberto)

  const cards = itens.map((item) => (
    <CardPortfolio
      key={item.id}
      item={item}
      titulo={titulo}
      emPe={modo === 'reels'}
      parado={aberto !== null}
      onAbrir={(id) => comTransicao(() => setAberto(id))}
    />
  ))

  return (
    <>
      {modo === 'grade' && <div className={`grid items-start ${className}`}>{cards}</div>}
      {modo === 'cases' && (
        <div role="group" aria-label={rotulo} className="grid grid-cols-2 md:grid-cols-4 items-start gap-3 md:gap-4 lg:gap-5 pb-5">
          {cards}
        </div>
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
