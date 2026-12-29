import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { IoClose } from 'react-icons/io5'
import Button from '../Button.jsx'
import CardPortfolio from '../CardPortfolio.jsx'
import MidiaModal from '../MidiaModal.jsx'
import CamposMidia from './CamposMidia.jsx'
import EscolherArquivo from './EscolherArquivo.jsx'
import { TIPOS_ACEITOS, erroDoArquivo, erroDosDados } from '../../constants/midia.js'
import { useAvisoAoSair } from '../../hooks/useAvisoAoSair.js'
import { ehHevc, gerarCapa } from '../../lib/capaVideo.js'
import { emTamanho, reduzirFoto } from '../../lib/prepararFoto.js'
import { editarMidia, enviarCapa, enviarMidia, excluirMidia, paraCard } from '../../lib/portfolioApi.js'

// Janela única do painel: adiciona (sem `item`) ou edita, sempre com a prévia do
// cartão como o visitante vai ver. Só publica no botão.
export default function EditorMidia({ item, inicial, itens, onPronto, onTrocarArquivo, onFechar }) {
  const dialogRef = useRef(null)
  const tituloRef = useRef(null)
  const categoriaRef = useRef(null)
  const arquivoRef = useRef(null)
  const [dados, setDados] = useState(inicial)
  const [midia, setMidia] = useState(null) // { arquivo, original, url, capa, capaUrl }
  const [preparando, setPreparando] = useState(false)
  const [progresso, setProgresso] = useState(null) // null = parado
  const [erros, setErros] = useState({}) // { arquivo, titulo, categoria, geral }
  const [pergunta, setPergunta] = useState(null) // 'sair' | 'excluir'
  const [vendo, setVendo] = useState(false)
  const ocupado = progresso !== null

  useAvisoAoSair(ocupado)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflowAnterior
    }
  }, [])

  useEffect(
    () => () => {
      if (midia) [midia.url, midia.capaUrl].forEach((u) => u && URL.revokeObjectURL(u))
    },
    [midia],
  )

  const mudou = Boolean(midia) || ['titulo', 'categoria', 'vaga'].some((c) => dados[c] !== inicial[c])

  const fechar = () => {
    if (ocupado) return
    if (mudou) setPergunta('sair')
    else onFechar()
  }

  const escolher = async (original) => {
    setErros({})
    setPreparando(true)
    try {
      const ehVideo = TIPOS_ACEITOS[original.type] === 'video'
      const tipoErrado = erroDoArquivo({ type: original.type, size: ehVideo ? original.size : 1 })
      if (tipoErrado) throw new Error(tipoErrado)
      if (ehVideo && (await ehHevc(original))) {
        throw new Error('Este vídeo está em HEVC, que não abre em muitos celulares. Exporte em MP4 (H.264) e escolha de novo.')
      }
      const arquivo = ehVideo ? original : await reduzirFoto(original)
      const capa = ehVideo ? await gerarCapa(original).catch(() => null) : null
      setMidia({ arquivo, original, capa, url: URL.createObjectURL(arquivo), capaUrl: capa && URL.createObjectURL(capa) })
    } catch (e) {
      setErros({ arquivo: e.message })
    } finally {
      setPreparando(false)
    }
  }

  const publicar = async (e) => {
    e.preventDefault()
    const faltaArquivo = item ? null : midia ? erroDoArquivo(midia.arquivo) : 'Escolha uma foto ou um vídeo.'
    const faltaDado = erroDosDados(dados)
    const campo = erroDosDados({ ...dados, categoria: 'foto' }) ? 'titulo' : 'categoria'
    setErros({ arquivo: faltaArquivo, [campo]: faltaDado })
    if (faltaArquivo) return arquivoRef.current?.focus()
    if (faltaDado) return (campo === 'titulo' ? tituloRef : categoriaRef).current?.focus()

    setProgresso(0)
    try {
      if (item) {
        await editarMidia(item.id, dados)
      } else {
        const { id } = await enviarMidia({ arquivo: midia.arquivo, ...dados }, setProgresso)
        if (midia.capa) await enviarCapa(id, midia.capa).catch(() => {}) // o painel tenta de novo ao abrir
      }
      onPronto(item ? 'Alterações publicadas.' : `"${dados.titulo.trim()}" está no site.`)
    } catch (falha) {
      setErros({ geral: falha.message })
      setProgresso(null)
    }
  }

  const excluir = async () => {
    setProgresso(0)
    try {
      await excluirMidia(item.id)
      onPronto(`"${item.titulo}" foi excluído.`)
    } catch (falha) {
      setErros({ geral: falha.message })
      setProgresso(null)
      setPergunta(null)
    }
  }

  const tipo = item?.tipo ?? (midia && TIPOS_ACEITOS[midia.arquivo.type])
  const previa =
    tipo &&
    paraCard({
      id: 'previa',
      ...dados,
      titulo: dados.titulo.trim() || 'Sem nome',
      tipo,
      url: item?.url ?? midia.url,
      capa: item ? item.capa : midia.capaUrl,
    })
  const reduziu = midia && midia.arquivo !== midia.original

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        fechar()
      }}
      aria-labelledby="editor-titulo"
      className="m-0 md:m-auto w-full md:max-w-3xl h-dvh md:h-auto max-w-none max-h-none md:max-h-[92dvh] p-0 border-0 md:rounded-lg bg-creme text-marrom backdrop:bg-marrom/70"
    >
      <form onSubmit={publicar} noValidate className="flex flex-col h-full md:max-h-[92dvh]">
        <div className="flex items-center gap-3 px-4 md:px-6 py-3 border-b border-linha">
          <h2 id="editor-titulo" className="flex-1 min-w-0 font-display text-[21px]">
            {item ? 'Editar' : 'Adicionar foto ou vídeo'}
          </h2>
          <button type="button" onClick={fechar} disabled={ocupado} aria-label="Fechar" className="grid place-items-center w-11 h-11 rounded-full hover:bg-creme-escuro disabled:opacity-40">
            <IoClose size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5">
          <fieldset disabled={ocupado} className="min-w-0 grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
            {previa ? (
              <div className="w-44 md:w-full mx-auto">
                <p className="text-[13px] text-marrom-2 mb-1.5">Como fica no site</p>
                <CardPortfolio item={previa} onAbrir={() => setVendo(true)} />
                <p className="text-[13px] text-marrom-label mt-2">
                  {tipo === 'video' ? 'Toque para assistir.' : 'Toque para ver inteira.'}
                </p>
              </div>
            ) : (
              <EscolherArquivo onEscolher={escolher} ocupado={preparando} erro={erros.arquivo} inputRef={arquivoRef} />
            )}
            <div>
              <CamposMidia
                dados={dados}
                onChange={(novos) => {
                  setDados(novos)
                  setErros((er) => ({ ...er, titulo: null, categoria: null }))
                }}
                itens={itens}
                idAtual={item?.id}
                erros={erros}
                tituloRef={tituloRef}
                categoriaRef={categoriaRef}
              />
              {midia && (
                <div className="mt-4">
                  <EscolherArquivo trocar onEscolher={escolher} ocupado={preparando} erro={erros.arquivo} inputRef={arquivoRef} />
                  <p className="text-[13px] text-marrom-label">
                    {reduziu
                      ? `Foto reduzida de ${emTamanho(midia.original.size)} para ${emTamanho(midia.arquivo.size)}, para o site abrir rápido.`
                      : `Tamanho: ${emTamanho(midia.arquivo.size)}.`}
                  </p>
                </div>
              )}
              {item && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {item.vaga && (
                    <Button type="button" size="sm" variant="outline" onClick={() => onTrocarArquivo(item)}>
                      Colocar outra mídia no lugar
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="outline" onClick={() => setPergunta('excluir')}>
                    Excluir
                  </Button>
                </div>
              )}
            </div>
          </fieldset>
        </div>

        <div className="px-4 md:px-6 py-3 border-t border-linha bg-papel">
          {erros.geral && <p role="alert" className="text-sm text-laranja-cta mb-2.5">{erros.geral}</p>}
          {pergunta ? (
            <div role="alertdialog" aria-labelledby="editor-pergunta" className="flex flex-wrap items-center gap-2.5">
              <p id="editor-pergunta" className="w-full md:w-auto md:flex-1 text-sm">
                {pergunta === 'sair'
                  ? 'Sair sem publicar? O que você mudou aqui se perde.'
                  : 'Excluir de vez? O arquivo sai do site e não dá para recuperar.'}
              </p>
              <Button type="button" size="sm" variant="outline" autoFocus disabled={ocupado} onClick={() => setPergunta(null)}>
                {pergunta === 'sair' ? 'Continuar aqui' : 'Manter'}
              </Button>
              <Button type="button" size="sm" disabled={ocupado} onClick={pergunta === 'sair' ? onFechar : excluir}>
                {pergunta === 'sair' ? 'Sair sem publicar' : 'Excluir de vez'}
              </Button>
            </div>
          ) : (
            <>
              {ocupado && !item && (
                <div className="mb-2.5">
                  <progress value={progresso} max="100" aria-label="Envio do arquivo" className="block w-full accent-laranja-cta" />
                  <p className="text-[13px] text-marrom-2 mt-1">Não feche esta página até terminar.</p>
                </div>
              )}
              <Button type="submit" block disabled={ocupado || preparando || (Boolean(item) && !mudou)}>
                {!ocupado ? (item ? 'Publicar alterações' : 'Publicar no site') : !item && progresso < 100 ? `Enviando ${progresso}%` : 'Publicando…'}
              </Button>
            </>
          )}
        </div>
      </form>

      {vendo && <MidiaModal previa item={previa} posicao={1} total={1} onAnterior={null} onProximo={null} onClose={() => setVendo(false)} />}
    </dialog>
  )
}
