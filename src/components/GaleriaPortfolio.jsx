import { useState } from 'react'
import CardPortfolio from './CardPortfolio.jsx'
import MidiaModal from './MidiaModal.jsx'
import { comTransicao } from '../lib/transicao.js'

// Grade de cards + player. No player, anterior/próximo percorre só o que tem mídia.
export default function GaleriaPortfolio({ itens, className = '', titulo }) {
  const [aberto, setAberto] = useState(null) // id do item no player
  const comMidia = itens.filter((i) => i.midia)
  const indice = comMidia.findIndex((i) => i.id === aberto)

  return (
    <>
      <div className={`grid items-start ${className}`}>
        {itens.map((item) => (
          <CardPortfolio key={item.id} item={item} titulo={titulo} onAbrir={() => comTransicao(() => setAberto(item.id))} />
        ))}
      </div>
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
