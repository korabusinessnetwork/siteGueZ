import { useState } from 'react'
import { FaArrowDown, FaArrowUp } from 'react-icons/fa6'
import Button from '../Button.jsx'
import CamposMidia from './CamposMidia.jsx'
import { FILTROS } from '../../constants/portfolio.js'
import { erroDosDados } from '../../constants/midia.js'

const iconeCls =
  'grid place-items-center w-11 h-11 rounded-full border border-linha hover:bg-creme disabled:opacity-40 disabled:hover:bg-transparent'

export default function ItemMidia({ item, primeiro, ultimo, ocupado, onMover, onSalvar, onExcluir }) {
  const [modo, setModo] = useState('ver') // ver | editar | excluir
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')

  const editar = () => {
    setDados({ titulo: item.titulo, categoria: item.categoria, destaque: item.destaque })
    setErro('')
    setModo('editar')
  }
  const salvar = async (e) => {
    e.preventDefault()
    const problema = erroDosDados(dados)
    setErro(problema ?? '')
    if (!problema && (await onSalvar(dados))) setModo('ver')
  }
  const cls = 'w-20 h-20 shrink-0 rounded-sm object-cover bg-creme-escuro'

  return (
    <li className="bg-papel border border-linha rounded-md p-4">
      <div className="flex gap-4 items-center">
        {item.tipo === 'video' && !item.capa ? (
          <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline className={cls} />
        ) : (
          <img src={item.capa ?? item.url} alt="" loading="lazy" className={cls} />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-sans text-[15px] font-semibold break-words">{item.titulo}</h3>
          <p className="text-[13px] text-marrom-label">
            {FILTROS.find((f) => f.id === item.categoria)?.label}
            {item.destaque ? ' · Destaque' : ' · Avulso'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-1.5">
          <button type="button" className={iconeCls} disabled={primeiro || ocupado} onClick={() => onMover(-1)} aria-label={`Subir ${item.titulo}`}>
            <FaArrowUp size={14} aria-hidden="true" />
          </button>
          <button type="button" className={iconeCls} disabled={ultimo || ocupado} onClick={() => onMover(1)} aria-label={`Descer ${item.titulo}`}>
            <FaArrowDown size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {modo === 'ver' && (
        <div className="flex gap-2 mt-3">
          <Button type="button" size="sm" variant="outline" onClick={editar} aria-label={`Editar ${item.titulo}`}>Editar</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setModo('excluir')} aria-label={`Excluir ${item.titulo}`}>Excluir</Button>
        </div>
      )}
      {modo === 'excluir' && (
        <div className="mt-3">
          <p className="text-sm mb-2.5">O arquivo sai do site e não dá para recuperar. Excluir?</p>
          <div className="flex gap-2">
            <Button type="button" size="sm" disabled={ocupado} onClick={onExcluir}>Excluir de vez</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setModo('ver')}>Manter</Button>
          </div>
        </div>
      )}
      {modo === 'editar' && (
        <form onSubmit={salvar} className="flex flex-col gap-3 mt-4">
          <CamposMidia dados={dados} onChange={setDados} />
          {erro && <p role="alert" className="text-sm text-laranja-cta">{erro}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={ocupado}>Salvar</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setModo('ver')}>Cancelar</Button>
          </div>
        </form>
      )}
    </li>
  )
}
