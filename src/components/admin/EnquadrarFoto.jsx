import { useEffect, useMemo, useRef, useState } from 'react'
import Button from '../Button.jsx'
import Janela from './Janela.jsx'
import { useAvisoAoSair } from '../../hooks/useAvisoAoSair.js'
import { recortarRetrato } from '../../lib/prepararFoto.js'
import { trocarRetrato } from '../../lib/portfolioApi.js'
import { ZOOM_MAXIMO, ajustar, ladoDoRecorte, recorteInicial } from '../../lib/recorte.js'

const PASSO_DO_TECLADO = 0.04 // fração do quadro a cada seta

// Enquadra o rosto no círculo: arrastar move, o controle aproxima. Só publica no botão.
export default function EnquadrarFoto({ pessoa, imagem, url, onPronto, onFechar }) {
  const quadroRef = useRef(null)
  const arrasto = useRef(null)
  const foto = useMemo(() => ({ largura: imagem.width, altura: imagem.height }), [imagem])
  const [recorte, setRecorte] = useState(() => recorteInicial(foto))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const lado = ladoDoRecorte(foto, recorte.zoom)

  useAvisoAoSair(salvando)
  useEffect(() => quadroRef.current.focus(), [])

  const mudar = (parte) => setRecorte((r) => ajustar(foto, { ...r, ...parte }))

  const onPointerDown = (e) => {
    if (salvando) return
    e.currentTarget.setPointerCapture(e.pointerId)
    arrasto.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: recorte.x, y: recorte.y }
  }
  const onPointerMove = (e) => {
    const a = arrasto.current
    if (a?.id !== e.pointerId) return
    const escala = lado / quadroRef.current.clientWidth
    mudar({ x: a.x - (e.clientX - a.px) * escala, y: a.y - (e.clientY - a.py) * escala })
  }
  const soltar = () => {
    arrasto.current = null
  }
  const onKeyDown = (e) => {
    const [dx, dy] = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key] ?? []
    if (dx === undefined) return
    e.preventDefault()
    mudar({ x: recorte.x + dx * lado * PASSO_DO_TECLADO, y: recorte.y + dy * lado * PASSO_DO_TECLADO })
  }

  const publicar = async (e) => {
    e.preventDefault()
    setSalvando(true)
    setErro('')
    try {
      await trocarRetrato(pessoa.id, await recortarRetrato(imagem, recorte, lado))
      onPronto(`A foto de ${pessoa.nome} está no site.`)
    } catch (falha) {
      setErro(falha.message)
      setSalvando(false)
    }
  }

  return (
    <Janela titulo={`Foto de ${pessoa.nome}`} onFechar={() => !salvando && onFechar()} ocupado={salvando}>
      <form onSubmit={publicar} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5 flex flex-col items-center gap-5">
          <p id="enquadrar-ajuda" className="text-sm text-marrom-2 text-center">Arraste a foto para centralizar o rosto.</p>
          <div
            ref={quadroRef}
            role="group"
            tabIndex={0}
            aria-label="Enquadramento da foto"
            aria-describedby="enquadrar-ajuda enquadrar-teclado"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={soltar}
            onPointerCancel={soltar}
            onLostPointerCapture={soltar}
            onKeyDown={onKeyDown}
            className="relative w-72 max-w-full aspect-square shrink-0 rounded-full overflow-hidden bg-creme-escuro border border-linha cursor-grab active:cursor-grabbing touch-none select-none"
          >
            <img
              src={url}
              alt=""
              draggable={false}
              className="absolute max-w-none pointer-events-none"
              style={{
                width: `${(foto.largura / lado) * 100}%`,
                left: `${(0.5 - recorte.x / lado) * 100}%`,
                top: `${(0.5 - recorte.y / lado) * 100}%`,
              }}
            />
          </div>
          <span id="enquadrar-teclado" className="sr-only">No teclado, use as setas.</span>
          <div className="w-72 max-w-full">
            <label htmlFor="enquadrar-zoom" className="text-[13px] text-marrom-2 block mb-1">Aproximar</label>
            <input
              id="enquadrar-zoom"
              type="range"
              min="1"
              max={ZOOM_MAXIMO}
              step="0.05"
              value={recorte.zoom}
              disabled={salvando}
              onChange={(e) => mudar({ zoom: Number(e.target.value) })}
              className="w-full h-11 accent-laranja-cta"
            />
          </div>
        </div>
        <div className="px-4 md:px-6 py-3 border-t border-linha bg-papel">
          {erro && <p role="alert" className="text-sm text-laranja-cta mb-2.5">{erro}</p>}
          <Button type="submit" block disabled={salvando}>{salvando ? 'Publicando…' : 'Publicar no site'}</Button>
        </div>
      </form>
    </Janela>
  )
}
