import { useId, useState } from 'react'
import Button from '../Button.jsx'
import MidiaDoCartao from './MidiaDoCartao.jsx'
import { MAX_TITULO, erroDoNome } from '../../constants/midia.js'

const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

// Espaço da página inicial: a mídia em cima e o nome embaixo, editável ali mesmo.
// `onRenomear` publica e devolve a mensagem de erro, ou null se deu certo.
export default function CartaoEspaco({ vaga, nome, item, detalhe, outrosNomes, onAbrir, onRenomear }) {
  const id = useId()
  const [texto, setTexto] = useState(nome)
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const mudou = texto.trim() !== nome

  const salvar = async (e) => {
    e.preventDefault()
    if (!mudou || salvando) return
    const problema = erroDoNome(texto) ?? (outrosNomes.some((outro) => igual(outro, texto)) ? 'Outro espaço já usa este nome.' : null)
    setErro(problema)
    if (problema) return document.getElementById(id)?.focus()
    setSalvando(true)
    setErro(await onRenomear(texto.trim()))
    setSalvando(false)
  }
  const desfazer = () => {
    setTexto(nome)
    setErro(null)
  }

  return (
    <li
      className={`flex flex-col min-w-0 rounded-md overflow-hidden border ${
        item ? 'bg-papel border-linha shadow-soft' : 'border-dashed border-marrom-label'
      }`}
    >
      <button
        type="button"
        onClick={onAbrir}
        className="group block w-full focus-visible:outline-offset-[-2px]"
      >
        <MidiaDoCartao item={item} espaco={vaga} />
        <span className="sr-only">{item ? `Editar ${nome}` : ` em ${nome}`}</span>
      </button>
      <form onSubmit={salvar} className="flex flex-col gap-2 p-2.5">
        <label htmlFor={id} className="text-[13px] text-marrom-2">
          Nome<span className="sr-only">{` do espaço ${vaga}`}</span>
        </label>
        <textarea
          id={id}
          rows={2}
          maxLength={MAX_TITULO}
          value={texto}
          disabled={salvando}
          onChange={(e) => {
            setTexto(e.target.value.replace(/\n/g, ' '))
            setErro(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') salvar(e)
            if (e.key === 'Escape') desfazer()
          }}
          enterKeyHint="done"
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `${id}-erro` : undefined}
          className="w-full -mt-1 px-2.5 py-2 resize-none rounded-sm border-[1.5px] border-linha bg-papel text-base md:text-sm font-semibold leading-tight aria-[invalid=true]:border-laranja-cta"
        />
        {erro && <p id={`${id}-erro`} role="alert" className="text-[13px] text-laranja-cta">{erro}</p>}
        {mudou ? (
          <div className="flex flex-col gap-1.5">
            <Button type="submit" size="sm" block disabled={salvando}>{salvando ? 'Publicando…' : 'Publicar nome'}</Button>
            <Button type="button" size="sm" variant="outline" block disabled={salvando} onClick={desfazer}>Desfazer</Button>
          </div>
        ) : (
          <p className="text-[13px] text-marrom-label">{detalhe}</p>
        )}
      </form>
    </li>
  )
}
