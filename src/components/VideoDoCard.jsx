import { useEffect, useRef } from 'react'

const SEM_ABRIR = 6000 // ms; vídeo que não começa não prende o carrossel

// Vídeo do carrossel do card: só existe enquanto é o da vez, toca uma vez sem som e
// avisa quando termina.
export default function VideoDoCard({ midia, onTerminar, className = '' }) {
  const videoRef = useRef(null)
  const barraRef = useRef(null)
  const terminarRef = useRef(onTerminar)
  terminarRef.current = onTerminar

  useEffect(() => {
    const video = videoRef.current
    let prazo = setTimeout(() => terminarRef.current(), SEM_ABRIR)
    const comecou = () => clearTimeout(prazo)
    const travou = () => {
      clearTimeout(prazo)
      prazo = setTimeout(() => terminarRef.current(), SEM_ABRIR)
    }
    video.addEventListener('playing', comecou)
    video.addEventListener('waiting', travou)
    video.muted = true // o React não grava o atributo, e sem ele o celular bloqueia
    video.play().catch(() => {}) // bloqueado: o prazo passa adiante
    return () => {
      clearTimeout(prazo)
      video.removeEventListener('playing', comecou)
      video.removeEventListener('waiting', travou)
      video.removeAttribute('src') // larga o que ainda estava baixando
      video.load()
    }
  }, [])

  return (
    <>
      <video
        ref={videoRef}
        src={midia.src}
        poster={midia.capa ?? undefined}
        muted
        playsInline
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
        onEnded={() => onTerminar()}
        onError={(e) => e.target.getAttribute('src') && onTerminar()}
        onTimeUpdate={({ target: v }) => {
          if (v.duration && barraRef.current) barraRef.current.style.width = `${(100 * v.currentTime) / v.duration}%`
        }}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
      />
      <span ref={barraRef} className="absolute left-0 bottom-0 h-1 w-0 bg-laranja-cta transition-[width] duration-300 ease-linear" />
    </>
  )
}
