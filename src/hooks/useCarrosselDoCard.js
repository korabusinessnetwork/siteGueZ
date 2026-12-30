import { useCallback, useEffect, useRef, useState } from 'react'
import { prefereParado } from '../lib/movimento.js'

const TEMPO_DA_FOTO = 4000
const PAUSA_DO_TOQUE = 6000 // depois que a pessoa mexe
const ASSENTAR = 120 // ms sem rolar até considerar que parou em um arquivo

// Faixa de rolagem que anda sozinha: foto fica 4 s, vídeo vai até o fim. `midias` é a
// lista, e `parado` segura tudo (player aberto, por exemplo).
export function useCarrosselDoCard(midias, parado) {
  const total = midias.length
  const faixaRef = useRef(null)
  const [posicao, setPosicao] = useState(0) // acompanha o dedo (bolinhas)
  const [atual, setAtual] = useState(0) // onde parou (tempo e vídeo)
  const [visivel, setVisivel] = useState(false)
  const [mexeu, setMexeu] = useState(0) // quando a pessoa mexeu por último
  const [noTeclado, setNoTeclado] = useState(false)
  const [terminou, setTerminou] = useState(false) // o vídeo atual chegou ao fim, ou não abriu
  const [calmo] = useState(prefereParado)

  useEffect(() => {
    const faixa = faixaRef.current
    let naTela = false
    let espera
    const conferir = () => setVisivel(naTela && !document.hidden)
    const emQual = () => Math.min(total - 1, Math.max(0, Math.round(faixa.scrollLeft / (faixa.clientWidth || 1))))
    const aoRolar = () => {
      setPosicao(emQual())
      clearTimeout(espera)
      // Na volta do último ao primeiro a faixa passa por todos: só vale onde ela para.
      espera = setTimeout(() => setAtual(emQual()), ASSENTAR)
    }
    const naJanela = new IntersectionObserver(
      ([e]) => {
        naTela = e.isIntersecting
        conferir()
      },
      { threshold: 0.35 },
    )
    let largura = faixa.clientWidth
    const noTamanho = new ResizeObserver(() => {
      if (faixa.clientWidth === largura) return
      const onde = Math.round(faixa.scrollLeft / (largura || 1))
      largura = faixa.clientWidth
      faixa.scrollTo({ left: onde * largura, behavior: 'instant' })
    })
    naJanela.observe(faixa)
    noTamanho.observe(faixa)
    faixa.addEventListener('scroll', aoRolar, { passive: true })
    document.addEventListener('visibilitychange', conferir)
    aoRolar() // a lista pode ter diminuído, na prévia do painel
    return () => {
      clearTimeout(espera)
      naJanela.disconnect()
      noTamanho.disconnect()
      faixa.removeEventListener('scroll', aoRolar)
      document.removeEventListener('visibilitychange', conferir)
    }
  }, [total])

  const idAtual = midias[atual]?.id
  useEffect(() => setTerminou(false), [idAtual])

  const passar = useCallback(
    (passo) => {
      const faixa = faixaRef.current
      faixa.scrollTo({ left: ((atual + passo + total) % total) * faixa.clientWidth, behavior: calmo ? 'auto' : 'smooth' })
    },
    [atual, total, calmo],
  )

  const ativo = visivel && !parado && !calmo
  const ehVideo = midias[atual]?.kind === 'file'
  useEffect(() => {
    if (!ativo || noTeclado || (ehVideo && !terminou)) return
    const pausa = Math.max(0, mexeu + PAUSA_DO_TOQUE - Date.now())
    const proximo = setTimeout(() => passar(1), ehVideo ? pausa : Math.max(TEMPO_DA_FOTO, pausa))
    return () => clearTimeout(proximo)
  }, [ativo, noTeclado, ehVideo, terminou, mexeu, idAtual, passar])

  const segurar = () => setMexeu(Date.now())
  return {
    faixaRef,
    posicao,
    atual,
    tocando: ativo && ehVideo, // o vídeo atual pode carregar e tocar
    aoTerminar: () => setTerminou(true),
    irPara: (passo) => {
      segurar()
      passar(passo)
    },
    // Setas do teclado: o foco acompanha, e enquanto ele está aqui nada anda sozinho.
    irParaNoTeclado: (passo) => {
      setNoTeclado(true)
      passar(passo)
      faixaRef.current.children[(atual + passo + total) % total].focus({ preventScroll: true })
    },
    eventos: {
      onPointerDown: () => {
        segurar()
        setNoTeclado(false)
      },
      onTouchMove: segurar,
      onWheel: (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && segurar(),
      // Quem navega pelo teclado não perde o lugar: com o foco à vista, não anda.
      onFocus: (e) => e.target.matches(':focus-visible') && setNoTeclado(true),
      onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && setNoTeclado(false),
    },
  }
}
