import { useEffect, useRef, useState } from 'react'
import { FaPause, FaPlay, FaVolumeHigh } from 'react-icons/fa6'
import MidiaModal from './MidiaModal.jsx'
import capa from '../assets/capa.webp'
import { comTransicao } from '../lib/transicao.js'

const COMPLETO = {
  id: 'capa',
  titulo: 'GueZ em real time',
  mensagem: 'Vi o vídeo da página inicial e quero saber mais sobre a cobertura em real time.',
  midia: { kind: 'file', src: '/videos/capa-completa.mp4', capa },
}

const prefereParado = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)

// Trecho curto e mudo, em repetição. Tocar abre o vídeo completo com som.
export default function HeroVideo({ className = '' }) {
  const videoRef = useRef(null)
  const [parado, setParado] = useState(prefereParado)
  const [aberto, setAberto] = useState(false)
  const [visivel, setVisivel] = useState(false)

  // Só gasta dados e bateria enquanto está na tela.
  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.25 })
    observador.observe(videoRef.current)
    return () => observador.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    video.muted = true // o React não grava o atributo, e sem ele o celular bloqueia
    if (visivel && !parado && !aberto) video.play().catch(() => {}) // bloqueado: fica a capa
    else video.pause()
  }, [visivel, parado, aberto])

  return (
    <div className={`relative overflow-hidden rounded-lg bg-marrom shadow-soft ${className}`}>
      <video
        ref={videoRef}
        src="/videos/capa.mp4"
        poster={capa}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        aria-hidden="true"
        className="block w-full h-full object-cover object-[50%_12%]"
      />
      <button
        type="button"
        onClick={() => comTransicao(() => setAberto(true))}
        className="group absolute inset-0 flex items-end p-3 md:p-4 focus-visible:outline-offset-[-4px]"
      >
        <span className="inline-flex items-center gap-2.5 min-h-11 px-4 rounded-pill bg-laranja-cta group-hover:bg-laranja-cta-hover text-papel text-sm font-semibold">
          <FaVolumeHigh size={16} aria-hidden="true" /> Assistir com som
        </span>
      </button>
      <button
        type="button"
        onClick={() => setParado((p) => !p)}
        aria-label={parado ? 'Rodar o vídeo' : 'Pausar o vídeo'}
        className="absolute top-3 right-3 md:top-4 md:right-4 grid place-items-center w-11 h-11 rounded-full bg-marrom/80 text-creme hover:bg-marrom"
      >
        {parado ? <FaPlay className="ml-0.5" size={13} aria-hidden="true" /> : <FaPause size={14} aria-hidden="true" />}
      </button>
      {aberto && (
        <MidiaModal item={COMPLETO} posicao={1} total={1} onAnterior={null} onProximo={null} onClose={() => comTransicao(() => setAberto(false))} />
      )}
    </div>
  )
}
