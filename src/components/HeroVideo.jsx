import { useEffect, useRef, useState } from 'react'
import { FaPause, FaPlay, FaVolumeHigh, FaVolumeXmark } from 'react-icons/fa6'
import capa from '../assets/capa.webp'

const TRECHO = '/videos/capa.mp4' // 6 s, sem áudio: leve para abrir com a página
const COMPLETO = '/videos/capa-completa.mp4'

const prefereParado = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)

const icone = 'grid place-items-center w-11 h-11 rounded-full bg-marrom/80 text-creme'

// Vídeo do topo, com som como no Instagram: um toque liga, outro desliga, sem sair
// do lugar. O primeiro toque troca o trecho mudo pelo vídeo inteiro, do começo.
export default function HeroVideo({ className = '' }) {
  const videoRef = useRef(null)
  const [parado, setParado] = useState(prefereParado)
  const [visivel, setVisivel] = useState(false)
  const [som, setSom] = useState(false)
  const [esperando, setEsperando] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    video.muted = true // o React não grava o atributo, e sem ele o celular bloqueia

    // Só gasta dados e bateria enquanto está na tela.
    const observador = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.25 })
    observador.observe(video)

    // Outro vídeo começou com som (um case, por exemplo): este silencia.
    const cederSom = (e) => {
      if (e.target === video || e.target.muted) return
      video.muted = true
      setSom(false)
    }
    document.addEventListener('play', cederSom, true)
    return () => {
      observador.disconnect()
      document.removeEventListener('play', cederSom, true)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (visivel && !parado) video.play().catch(() => {}) // bloqueado: fica a capa
    else video.pause()
  }, [visivel, parado])

  // Tudo dentro do toque: o iPhone só libera som em resposta direta a ele.
  const alternarSom = () => {
    const video = videoRef.current
    const ligar = !som
    if (ligar && video.getAttribute('src') !== COMPLETO) {
      setEsperando(true)
      video.src = COMPLETO
    }
    video.muted = !ligar
    setSom(ligar)
    if (!ligar) return
    setParado(false)
    video.play().catch((e) => {
      if (e.name !== 'NotAllowedError') return
      video.muted = true
      setSom(false)
    })
  }

  // O vídeo inteiro não carregou: volta ao trecho mudo, pronto para tentar de novo.
  const voltarAoTrecho = () => {
    const video = videoRef.current
    setEsperando(false)
    setSom(false)
    if (video.getAttribute('src') !== COMPLETO) return
    video.muted = true
    video.src = TRECHO
    video.play().catch(() => {})
  }

  return (
    <div className={`relative overflow-hidden rounded-lg bg-marrom shadow-soft ${className}`}>
      <video
        ref={videoRef}
        src={TRECHO}
        poster={capa}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        aria-hidden="true"
        onWaiting={() => setEsperando(true)}
        onPlaying={() => setEsperando(false)}
        onError={voltarAoTrecho}
        className="block w-full h-full object-cover object-[50%_12%]"
      />
      <button
        type="button"
        onClick={alternarSom}
        aria-label={som ? 'Desligar o som do vídeo' : 'Ligar o som do vídeo'}
        className="absolute inset-0 flex items-end p-3 md:p-4 focus-visible:outline-offset-[-4px]"
      >
        <span className={icone}>
          {som && esperando ? (
            <span className="w-5 h-5 rounded-full border-2 border-creme/40 border-t-creme animate-spin motion-reduce:animate-none" />
          ) : som ? (
            <FaVolumeHigh size={18} aria-hidden="true" />
          ) : (
            <FaVolumeXmark size={18} aria-hidden="true" />
          )}
        </span>
      </button>
      <button
        type="button"
        onClick={() => setParado((p) => !p)}
        aria-label={parado ? 'Rodar o vídeo' : 'Pausar o vídeo'}
        className={`absolute top-3 right-3 md:top-4 md:right-4 hover:bg-marrom ${icone}`}
      >
        {parado ? <FaPlay className="ml-0.5" size={13} aria-hidden="true" /> : <FaPause size={14} aria-hidden="true" />}
      </button>
    </div>
  )
}
