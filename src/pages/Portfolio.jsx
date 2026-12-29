import { useState } from 'react'
import Button from '../components/Button.jsx'
import GaleriaPortfolio from '../components/GaleriaPortfolio.jsx'
import { filtrosComItens, videosParaReels } from '../constants/portfolio.js'
import { usePortfolio } from '../hooks/usePortfolio.js'

export default function Portfolio() {
  const [filtro, setFiltro] = useState('todos')
  const itens = usePortfolio()
  const filtros = filtrosComItens(itens)
  const reels = videosParaReels(itens)
  const visiveis = filtro === 'todos' ? itens : itens.filter((i) => i.cat === filtro)

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-10 md:py-12 lg:py-14">
      <h1 className="font-display text-[26px] md:text-[32px] lg:text-4xl leading-tight mb-2">
        Histórias que já contamos
      </h1>
      <p className="text-sm md:text-base text-marrom-2 max-w-2xl">
        Cases de real time, social media, foto e vídeo, sempre com a marca no centro.
      </p>

      {reels.length > 0 && (
        <section className="mt-7">
          <h2 className="font-display text-[21px] md:text-[26px] leading-snug mb-3">Para assistir</h2>
          <GaleriaPortfolio modo="reels" rotulo="Vídeos" itens={reels} />
        </section>
      )}

      {/* FILTROS */}
      {filtros.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-6" role="group" aria-label="Filtrar portfólio">
          {filtros.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
              className={`whitespace-nowrap rounded-pill px-4 min-h-11 text-[13px] transition-colors ${
                filtro === f.id
                  ? 'bg-laranja-cta text-papel font-semibold'
                  : 'bg-papel text-marrom-2 border border-linha font-medium hover:border-marrom-label'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <GaleriaPortfolio itens={visiveis} titulo="h2" className="grid-cols-2 md:grid-cols-3 gap-3.5 md:gap-4 lg:gap-5 mt-5" />

      <div className="mt-10 md:mt-12">
        <h2 className="font-display text-[21px] md:text-[26px] leading-snug mb-4">Quer contar a sua história também?</h2>
        <Button to="/contato" size="lg">Quero um conteúdo assim</Button>
      </div>
    </div>
  )
}
