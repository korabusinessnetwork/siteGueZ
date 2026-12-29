import { useId } from 'react'
import { FILTROS } from '../../constants/portfolio.js'
import { MAX_TITULO } from '../../constants/midia.js'

const inputCls =
  'w-full px-3.5 py-3 rounded-sm border-[1.5px] border-linha bg-papel text-marrom text-base md:text-sm placeholder:text-marrom-label'

// Título, categoria e destaque: os mesmos campos ao enviar e ao editar.
export default function CamposMidia({ dados, onChange }) {
  const id = useId()
  const set = (campo, valor) => onChange({ ...dados, [campo]: valor })
  return (
    <>
      <div>
        <label htmlFor={`${id}-titulo`} className="text-[13px] text-marrom-2 block mb-1.5">Título</label>
        <input
          id={`${id}-titulo`}
          className={inputCls}
          maxLength={MAX_TITULO}
          placeholder="Ex.: Beca Malheiros"
          value={dados.titulo}
          onChange={(e) => set('titulo', e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={`${id}-categoria`} className="text-[13px] text-marrom-2 block mb-1.5">Categoria</label>
        <select
          id={`${id}-categoria`}
          className={inputCls}
          value={dados.categoria}
          onChange={(e) => set('categoria', e.target.value)}
        >
          {FILTROS.filter((f) => f.id !== 'todos').map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="flex gap-3 items-center min-h-11 text-sm">
          <input
            type="checkbox"
            className="shrink-0 w-6 h-6"
            checked={dados.destaque}
            onChange={(e) => set('destaque', e.target.checked)}
          />
          Case em destaque (aparece na página inicial)
        </label>
        <p className="text-[13px] text-marrom-label">
          Sem marcar, é um avulso: aparece só no portfólio completo. A página inicial mostra os 4 primeiros destaques.
        </p>
      </div>
    </>
  )
}
