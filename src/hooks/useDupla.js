import { useEffect, useState } from 'react'
import { DUPLA } from '../constants/dupla.js'
import { listarRetratos } from '../lib/portfolioApi.js'

let guardadas = null // vale enquanto a pessoa navega, para não piscar entre páginas

export const comFotos = (fotos) => DUPLA.map((p) => ({ ...p, foto: fotos?.[p.id] ?? p.foto }))

// A dupla com as fotos do painel. Até a resposta chegar, `carregando` evita mostrar
// por um instante a foto antiga. Sem painel, valem as fotos do código.
export function useDupla() {
  const [fotos, setFotos] = useState(guardadas)
  useEffect(() => {
    let ativo = true
    listarRetratos()
      .catch(() => guardadas ?? {})
      .then((novas) => {
        guardadas = novas
        if (ativo) setFotos(novas)
      })
    return () => {
      ativo = false
    }
  }, [])
  return comFotos(fotos).map((p) => ({ ...p, carregando: !fotos }))
}
