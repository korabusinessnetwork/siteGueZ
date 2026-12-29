import { useId } from 'react'
import { FILTROS, montarVagas } from '../../constants/portfolio.js'
import { MAX_TITULO } from '../../constants/midia.js'

const inputCls =
  'w-full px-3.5 py-3 rounded-sm border-[1.5px] border-linha bg-papel text-marrom text-base md:text-sm placeholder:text-marrom-label aria-[invalid=true]:border-laranja-cta'
const labelCls = 'text-[13px] text-marrom-2 block mb-1.5'

// Título, onde aparece e categoria: os mesmos campos ao adicionar e ao editar.
export default function CamposMidia({ dados, onChange, itens, nomes, idAtual, erros, tituloRef, categoriaRef }) {
  const id = useId()
  const set = (campo, valor) => onChange({ ...dados, [campo]: valor })

  const vagas = montarVagas(itens, nomes)
  const ocupante = vagas.find((v) => v.vaga === dados.vaga)?.item
  const atual = itens.find((i) => i.id === idAtual)
  const troca = ocupante && ocupante.id !== idAtual
  const destinoDoOutro = atual?.vaga ? `vai para o espaço ${atual.vaga}` : 'vai para Avulsos'

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label htmlFor={`${id}-titulo`} className={labelCls}>Nome</label>
        <input
          ref={tituloRef}
          id={`${id}-titulo`}
          className={inputCls}
          maxLength={MAX_TITULO}
          placeholder="Nome do cliente ou do trabalho"
          value={dados.titulo}
          onChange={(e) => set('titulo', e.target.value)}
          aria-invalid={Boolean(erros.titulo)}
          aria-describedby={erros.titulo ? `${id}-erro` : undefined}
        />
        {erros.titulo && <p id={`${id}-erro`} className="text-[13px] text-laranja-cta mt-1">{erros.titulo}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-onde`} className={labelCls}>Onde aparece</label>
        <select
          id={`${id}-onde`}
          className={inputCls}
          value={dados.vaga ?? ''}
          onChange={(e) => set('vaga', e.target.value ? Number(e.target.value) : null)}
          aria-describedby={troca ? `${id}-troca` : undefined}
        >
          <optgroup label="Página inicial, espaço">
            {vagas.map((v) => (
              <option key={v.vaga} value={v.vaga}>
                {`${v.vaga}. ${v.nome}`}
              </option>
            ))}
          </optgroup>
          <option value="">Avulsos</option>
        </select>
        <p className="text-[13px] text-marrom-label mt-1">Para trocar estes nomes, use Mudar nomes, na Página inicial do painel.</p>
        {troca && (
          <p id={`${id}-troca`} className="text-[13px] text-marrom-2 mt-1">
            {`"${ocupante.titulo}" sai deste espaço e ${destinoDoOutro}.`}
          </p>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-categoria`} className={labelCls}>Categoria</label>
        <select
          ref={categoriaRef}
          id={`${id}-categoria`}
          className={inputCls}
          value={dados.categoria}
          onChange={(e) => set('categoria', e.target.value)}
          aria-invalid={Boolean(erros.categoria)}
          aria-describedby={erros.categoria ? `${id}-erro-categoria` : undefined}
        >
          <option value="" disabled>Escolha</option>
          {FILTROS.filter((f) => f.id !== 'todos').map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
        {erros.categoria && <p id={`${id}-erro-categoria`} className="text-[13px] text-laranja-cta mt-1">{erros.categoria}</p>}
      </div>
    </div>
  )
}
