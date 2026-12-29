import { useEffect, useState } from 'react'
import Button from '../Button.jsx'
import Retrato from '../Retrato.jsx'
import EnquadrarFoto from './EnquadrarFoto.jsx'
import { DUPLA } from '../../constants/dupla.js'
import { TIPOS_ACEITOS } from '../../constants/midia.js'
import { comFotos } from '../../hooks/useDupla.js'
import { abrirFoto } from '../../lib/prepararFoto.js'
import { tirarRetrato } from '../../lib/portfolioApi.js'

const TIPOS_DE_FOTO = Object.keys(TIPOS_ACEITOS).filter((t) => TIPOS_ACEITOS[t] === 'foto')

const temOriginal = ({ id }) => Boolean(DUPLA.find((p) => p.id === id).foto)

// Fotos da Lucy e da Érica. `fotos` traz as trocadas pelo painel: { lucy, erica }.
export default function FotosDaDupla({ fotos, onPronto }) {
  const [escolhida, setEscolhida] = useState(null) // { pessoa, imagem, url }
  const [abrindo, setAbrindo] = useState(null) // id
  const [tirando, setTirando] = useState(null) // id à espera de confirmação
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState(null) // { id, texto }

  useEffect(
    () => () => {
      if (!escolhida) return
      URL.revokeObjectURL(escolhida.url)
      escolhida.imagem.close()
    },
    [escolhida],
  )

  const escolher = async (pessoa, arquivo) => {
    setErro(null)
    setTirando(null)
    setAbrindo(pessoa.id)
    try {
      if (!TIPOS_DE_FOTO.includes(arquivo.type)) throw new Error('Escolha uma foto em JPG, PNG, WebP ou AVIF.')
      setEscolhida({ pessoa, imagem: await abrirFoto(arquivo), url: URL.createObjectURL(arquivo) })
    } catch (e) {
      setErro({ id: pessoa.id, texto: e.message })
    } finally {
      setAbrindo(null)
    }
  }

  const tirar = async (pessoa) => {
    setOcupado(true)
    setErro(null)
    try {
      await tirarRetrato(pessoa.id)
      setTirando(null)
      await onPronto(`A foto de ${pessoa.nome} voltou ao que era.`)
    } catch (e) {
      setErro({ id: pessoa.id, texto: e.message })
    }
    setOcupado(false)
  }

  return (
    <>
      <ul className="list-none p-0 m-0 grid grid-cols-2 gap-3 md:gap-4 max-w-lg">
        {comFotos(fotos).map((pessoa) => (
          <li key={pessoa.id} className="min-w-0 flex flex-col items-center gap-3 rounded-md border border-linha bg-papel shadow-soft p-4 text-center">
            <Retrato pessoa={pessoa} className="w-28 h-28" />
            <h3 className="font-sans text-sm font-semibold leading-tight">{pessoa.nome}</h3>
            {tirando === pessoa.id ? (
              <div className="w-full flex flex-col gap-1.5">
                <p className="text-[13px]">
                  {`Tirar esta foto? O site volta a mostrar ${temOriginal(pessoa) ? 'a foto original' : `a letra ${pessoa.inicial}`}.`}
                </p>
                <Button type="button" size="sm" block autoFocus variant="outline" disabled={ocupado} onClick={() => setTirando(null)}>Manter</Button>
                <Button type="button" size="sm" block disabled={ocupado} onClick={() => tirar(pessoa)}>Tirar foto</Button>
              </div>
            ) : (
              <div className="w-full flex flex-col gap-1.5">
                <label className="relative grid place-items-center min-h-11 px-3 rounded-pill bg-laranja-cta hover:bg-laranja-cta-hover text-papel text-[13px] font-semibold cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-laranja-cta">
                  <input
                    type="file"
                    accept={TIPOS_DE_FOTO.join(',')}
                    disabled={Boolean(abrindo)}
                    onChange={(e) => {
                      const [arquivo] = e.target.files
                      e.target.value = ''
                      if (arquivo) escolher(pessoa, arquivo)
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <span>
                    {abrindo === pessoa.id ? 'Abrindo…' : pessoa.foto ? 'Trocar foto' : 'Colocar foto'}
                    <span className="sr-only">{` de ${pessoa.nome}`}</span>
                  </span>
                </label>
                {fotos?.[pessoa.id] && (
                  <Button type="button" size="sm" block variant="outline" onClick={() => setTirando(pessoa.id)}>
                    Tirar foto<span className="sr-only">{` de ${pessoa.nome}`}</span>
                  </Button>
                )}
              </div>
            )}
            {erro?.id === pessoa.id && <p role="alert" className="text-[13px] text-laranja-cta">{erro.texto}</p>}
          </li>
        ))}
      </ul>
      {escolhida && (
        <EnquadrarFoto
          {...escolhida}
          onFechar={() => setEscolhida(null)}
          onPronto={async (texto) => {
            await onPronto(texto)
            setEscolhida(null)
          }}
        />
      )}
    </>
  )
}
