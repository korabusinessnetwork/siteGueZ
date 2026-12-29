import { useCallback, useEffect, useState } from 'react'
import { VIDEO_PADRAO, fonteDoTopo } from '../constants/topo.js'
import { buscarTopo } from '../lib/portfolioApi.js'

const ESPERA_MAXIMA = 3000 // ms; depois disso abre com o vídeo do código

let guardada = null // vale enquanto a pessoa navega

// Vídeo do topo: o do painel, ou o do código. É null até saber qual, para a pessoa
// não ver um vídeo e logo em seguida outro.
export function useVideoTopo() {
  const [fonte, setFonte] = useState(guardada)

  useEffect(() => {
    if (guardada) return
    let ativo = true
    const usar = (nova) => {
      if (ativo) setFonte((atual) => atual ?? nova)
    }
    const prazo = setTimeout(() => usar(VIDEO_PADRAO), ESPERA_MAXIMA)
    buscarTopo()
      .then((video) => {
        guardada = fonteDoTopo(video)
        usar(guardada)
      })
      .catch(() => usar(VIDEO_PADRAO))
      .finally(() => clearTimeout(prazo))
    return () => {
      ativo = false
      clearTimeout(prazo)
    }
  }, [])

  const usarPadrao = useCallback(() => {
    guardada = null
    setFonte(VIDEO_PADRAO)
  }, [])
  return { fonte, usarPadrao }
}
