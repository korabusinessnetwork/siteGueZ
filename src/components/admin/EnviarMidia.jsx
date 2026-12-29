import { useRef, useState } from 'react'
import Button from '../Button.jsx'
import CamposMidia from './CamposMidia.jsx'
import { TIPOS_ACEITOS, erroDoArquivo, erroDosDados } from '../../constants/midia.js'
import { ehHevc, gerarCapa } from '../../lib/capaVideo.js'
import { enviarCapa, enviarMidia } from '../../lib/portfolioApi.js'

const VAZIO = { titulo: '', categoria: 'realtime', destaque: false }

export default function EnviarMidia({ onEnviado }) {
  const [dados, setDados] = useState(VAZIO)
  const [arquivo, setArquivo] = useState(null)
  const [erro, setErro] = useState('')
  const [progresso, setProgresso] = useState(null) // null = parado
  const inputRef = useRef(null)

  const onSubmit = async (e) => {
    e.preventDefault()
    const problema = (arquivo ? erroDoArquivo(arquivo) : 'Escolha uma foto ou um vídeo.') ?? erroDosDados(dados)
    setErro(problema ?? '')
    if (problema) return
    setProgresso(0)
    try {
      const ehVideo = TIPOS_ACEITOS[arquivo.type] === 'video'
      if (ehVideo && (await ehHevc(arquivo))) {
        throw new Error('Este vídeo está em HEVC, que não abre em muitos celulares. Exporte em MP4 (H.264) e tente de novo.')
      }
      const { id } = await enviarMidia({ arquivo, ...dados }, setProgresso)
      if (ehVideo) await gerarCapa(arquivo).then((capa) => enviarCapa(id, capa)).catch(() => {}) // sem capa, o site usa o próprio vídeo
      setDados(VAZIO)
      setArquivo(null)
      inputRef.current.value = ''
      onEnviado(`"${dados.titulo.trim()}" já está no portfólio.`)
    } catch (falha) {
      setErro(falha.message)
    } finally {
      setProgresso(null)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 bg-papel border border-linha rounded-md p-5">
      <h2 className="font-display text-[21px]">Adicionar foto ou vídeo</h2>
      <div>
        <label htmlFor="arquivo" className="text-[13px] text-marrom-2 block mb-1.5">Arquivo</label>
        <input
          ref={inputRef}
          id="arquivo"
          type="file"
          accept={Object.keys(TIPOS_ACEITOS).join(',')}
          aria-describedby="arquivo-ajuda"
          onChange={(e) => setArquivo(e.target.files[0] ?? null)}
          className="block w-full text-sm file:mr-3 file:min-h-11 file:px-4 file:rounded-pill file:border-0 file:bg-marrom file:text-creme file:font-semibold file:cursor-pointer"
        />
        <p id="arquivo-ajuda" className="text-[13px] text-marrom-label mt-1.5">
          JPG, PNG, WebP, AVIF, MP4 ou WebM, até 95 MB.
        </p>
      </div>
      <CamposMidia dados={dados} onChange={setDados} />
      {erro && <p role="alert" className="text-sm text-laranja-cta">{erro}</p>}
      {progresso !== null && (
        <progress value={progresso} max="100" aria-label="Envio do arquivo" className="w-full accent-laranja-cta" />
      )}
      <Button type="submit" block disabled={progresso !== null}>
        {progresso === null ? 'Adicionar ao portfólio' : progresso < 100 ? `Enviando ${progresso}%` : 'Salvando…'}
      </Button>
    </form>
  )
}
