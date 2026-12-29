import { useState } from 'react'
import Button from '../Button.jsx'
import Janela from './Janela.jsx'
import { MAX_TITULO, erroDoNome } from '../../constants/midia.js'
import { renomearVagas } from '../../lib/portfolioApi.js'

const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

// Nomes dos 4 espaços da página inicial, com ou sem mídia.
export default function NomesDosEspacos({ vagas, onPronto, onFechar }) {
  const [nomes, setNomes] = useState(() => vagas.map((v) => v.nome))
  const [erros, setErros] = useState([])
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [perguntando, setPerguntando] = useState(false)

  const mudados = vagas.filter((v, i) => nomes[i].trim() !== v.nome)

  const salvar = async (e) => {
    e.preventDefault()
    const problemas = nomes.map((nome, i) => {
      const repetido = nomes.findIndex((outro) => igual(outro, nome))
      return erroDoNome(nome) ?? (repetido < i ? `Este nome já está no espaço ${repetido + 1}.` : null)
    })
    setErros(problemas)
    const primeiro = problemas.findIndex(Boolean)
    if (primeiro >= 0) return document.getElementById(`espaco-${primeiro + 1}`)?.focus()

    setSalvando(true)
    setErroGeral('')
    try {
      await renomearVagas(Object.fromEntries(mudados.map(({ vaga }) => [vaga, nomes[vaga - 1].trim()])))
      onPronto('Nomes publicados.')
    } catch (falha) {
      setErroGeral(falha.message)
      setSalvando(false)
    }
  }

  const fechar = () => {
    if (salvando) return
    if (mudados.length) setPerguntando(true)
    else onFechar()
  }

  return (
    <Janela titulo="Nomes dos espaços" onFechar={fechar} ocupado={salvando}>
      <form onSubmit={salvar} noValidate className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5">
          <p className="text-sm text-marrom-2 mb-5">O nome novo vale no site e na lista "Onde aparece".</p>
          <fieldset disabled={salvando} className="min-w-0 flex flex-col gap-4">
            {vagas.map(({ vaga, item }, i) => (
              <div key={vaga}>
                <label htmlFor={`espaco-${vaga}`} className="text-[13px] text-marrom-2 block mb-1.5">
                  {`Espaço ${vaga}${item ? '' : ' (ainda sem mídia)'}`}
                </label>
                <input
                  id={`espaco-${vaga}`}
                  className="w-full px-3.5 py-3 rounded-sm border-[1.5px] border-linha bg-papel text-marrom text-base md:text-sm aria-[invalid=true]:border-laranja-cta"
                  maxLength={MAX_TITULO}
                  value={nomes[i]}
                  onChange={(e) => {
                    setNomes(nomes.map((n, k) => (k === i ? e.target.value : n)))
                    setErros([])
                  }}
                  aria-invalid={Boolean(erros[i])}
                  aria-describedby={erros[i] ? `espaco-${vaga}-erro` : undefined}
                />
                {erros[i] && <p id={`espaco-${vaga}-erro`} className="text-[13px] text-laranja-cta mt-1">{erros[i]}</p>}
              </div>
            ))}
          </fieldset>
        </div>
        <div className="px-4 md:px-6 py-3 border-t border-linha bg-papel">
          {erroGeral && <p role="alert" className="text-sm text-laranja-cta mb-2.5">{erroGeral}</p>}
          {perguntando ? (
            <div role="alertdialog" aria-labelledby="nomes-pergunta" className="flex flex-wrap items-center gap-2.5">
              <p id="nomes-pergunta" className="w-full md:w-auto md:flex-1 text-sm">Sair sem publicar? Os nomes novos se perdem.</p>
              <Button type="button" size="sm" variant="outline" autoFocus onClick={() => setPerguntando(false)}>Continuar aqui</Button>
              <Button type="button" size="sm" onClick={onFechar}>Sair sem publicar</Button>
            </div>
          ) : (
            <Button type="submit" block disabled={salvando || !mudados.length}>
              {salvando ? 'Publicando…' : 'Publicar nomes'}
            </Button>
          )}
        </div>
      </form>
    </Janela>
  )
}
