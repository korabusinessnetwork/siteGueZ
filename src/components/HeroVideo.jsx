import { useEffect, useRef, useState } from 'react'
import { FaExpand, FaPause, FaPlay, FaVolumeHigh, FaVolumeXmark } from 'react-icons/fa6'

const prefereParado = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)

const TEMPO_DA_OPCAO = 4000 // ms até a opção de tela cheia sumir

const icone = 'grid place-items-center w-11 h-11 rounded-full bg-marrom/80 text-creme'

// Vídeo do topo. O ícone liga e desliga o som sem sair do lugar, como no Instagram;
// tocar no vídeo mostra a opção de tela cheia. Som e tela cheia trocam o trecho mudo
// pelo vídeo inteiro, do começo; no vídeo do painel é um arquivo só, e o som entra onde
// está. `fonte` vem de constants/topo.js, e `onFalha` avisa que ela não abre.
export default function HeroVideo({ fonte, onFalha, className = '' }) {
  const videoRef = useRef(null)
  const [parado, setParado] = useState(prefereParado)
  const [visivel, setVisivel] = useState(false)
  const [som, setSom] = useState(false)
  const [esperando, setEsperando] = useState(false)
  const [opcao, setOpcao] = useState(false) // botão de tela cheia à mostra
  const [cheia, setCheia] = useState(false)

  // O estado muda junto: o aviso do navegador (volumechange) se perde quando o
  // arquivo é trocado em seguida.
  const definirMudo = (mudo) => {
    videoRef.current.muted = mudo
    setSom(!mudo)
  }

  useEffect(() => {
    const video = videoRef.current
    video.muted = true // o React não grava o atributo, e sem ele o celular bloqueia

    // Só gasta dados e bateria enquanto está na tela.
    const observador = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.25 })
    observador.observe(video)

    // Outro vídeo começou com som (um case, por exemplo): este silencia.
    const cederSom = (e) => {
      if (e.target === video || e.target.muted) return
      definirMudo(true)
    }
    document.addEventListener('play', cederSom, true)

    const aoMudarTela = () => {
      const dentro = document.fullscreenElement === video
      setCheia(dentro)
      if (!dentro) setParado(video.paused) // respeita quem pausou na tela cheia
    }
    // iPhone: sair da tela cheia pausa sozinho, então volta a tocar.
    const aoSairNoIphone = () => video.play().catch(() => {})
    video.addEventListener('fullscreenchange', aoMudarTela)
    video.addEventListener('webkitendfullscreen', aoSairNoIphone)
    return () => {
      observador.disconnect()
      video.removeEventListener('fullscreenchange', aoMudarTela)
      video.removeEventListener('webkitendfullscreen', aoSairNoIphone)
      document.removeEventListener('play', cederSom, true)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (visivel && !parado) video.play().catch(() => {}) // bloqueado: fica a capa
    else video.pause()
  }, [visivel, parado])

  useEffect(() => {
    if (!opcao) return
    const fim = setTimeout(() => setOpcao(false), TEMPO_DA_OPCAO)
    return () => clearTimeout(fim)
  }, [opcao])

  // Sempre dentro do toque: o iPhone só libera som em resposta direta a ele.
  const tocarComSom = () => {
    const video = videoRef.current
    if (video.getAttribute('src') !== fonte.completo) {
      setEsperando(true)
      video.src = fonte.completo
    }
    definirMudo(false)
    setParado(false)
    video.play().catch((e) => {
      if (e.name === 'NotAllowedError') definirMudo(true)
    })
  }

  const alternarSom = () => {
    if (som) definirMudo(true)
    else tocarComSom()
  }

  const abrirTelaCheia = () => {
    const video = videoRef.current
    setOpcao(false)
    tocarComSom() // antes: o pedido de tela cheia gasta a permissão de som do toque
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => {}) // recusado: segue tocando no lugar
      return
    }
    // iPhone: só o player do próprio Safari, e só depois de conhecer o vídeo.
    const entrar = () => {
      try {
        video.webkitEnterFullscreen?.()
      } catch {
        // sem tela cheia: segue tocando no lugar
      }
    }
    if (video.readyState >= 1) entrar()
    else video.addEventListener('loadedmetadata', entrar, { once: true })
  }

  // O vídeo inteiro não carregou: volta ao trecho mudo, pronto para tentar de novo.
  const voltarAoTrecho = () => {
    const video = videoRef.current
    setEsperando(false)
    if (video.getAttribute('src') === fonte.trecho) return onFalha?.()
    definirMudo(true)
    video.src = fonte.trecho
    video.play().catch(() => {})
  }

  return (
    <div className={`relative overflow-hidden rounded-lg bg-marrom shadow-soft ${className}`}>
      <video
        ref={videoRef}
        src={fonte.trecho}
        poster={fonte.capa}
        muted
        loop
        playsInline
        preload="none"
        controls={cheia}
        tabIndex={cheia ? 0 : -1}
        aria-hidden={!cheia}
        aria-label="GueZ em real time"
        onVolumeChange={(e) => setSom(!e.target.muted)}
        onWaiting={() => setEsperando(true)}
        onPlaying={() => setEsperando(false)}
        onError={voltarAoTrecho}
        className={`block w-full h-full object-cover ${fonte.enquadro}`}
      />
      <button
        type="button"
        onClick={() => setOpcao((o) => !o)}
        aria-label="Opções do vídeo"
        aria-expanded={opcao}
        className="absolute inset-0 focus-visible:outline-offset-[-4px]"
      />
      {opcao && (
        <button
          type="button"
          onClick={abrirTelaCheia}
          className="absolute inset-0 m-auto w-max h-11 px-5 inline-flex items-center gap-2.5 rounded-pill bg-marrom/90 hover:bg-marrom text-creme text-sm font-semibold"
        >
          <FaExpand size={15} aria-hidden="true" /> Tela cheia
        </button>
      )}
      <button
        type="button"
        onClick={alternarSom}
        aria-label={som ? 'Desligar o som do vídeo' : 'Ligar o som do vídeo'}
        className={`absolute bottom-3 left-3 md:bottom-4 md:left-4 hover:bg-marrom ${icone}`}
      >
        {som && esperando ? (
          <span className="w-5 h-5 rounded-full border-2 border-creme/40 border-t-creme animate-spin motion-reduce:animate-none" />
        ) : som ? (
          <FaVolumeHigh size={18} aria-hidden="true" />
        ) : (
          <FaVolumeXmark size={18} aria-hidden="true" />
        )}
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
