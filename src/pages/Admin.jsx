import { useCallback, useEffect, useRef, useState } from 'react'
import { FaArrowLeft, FaArrowRight, FaArrowUpRightFromSquare, FaPlus } from 'react-icons/fa6'
import Button from '../components/Button.jsx'
import CartaoEspaco from '../components/admin/CartaoEspaco.jsx'
import CartaoPainel from '../components/admin/CartaoPainel.jsx'
import EditorMidia from '../components/admin/EditorMidia.jsx'
import FotosDaDupla from '../components/admin/FotosDaDupla.jsx'
import VideoDoTopo from '../components/admin/VideoDoTopo.jsx'
import logoMarrom from '../assets/logo-marrom.png'
import { FILTROS, montarVagas } from '../constants/portfolio.js'
import { tituloDaRota } from '../constants/site.js'
import { gerarCapa } from '../lib/capaVideo.js'
import { enviarCapa, listarMidias, ordenarMidias, renomearVagas } from '../lib/portfolioApi.js'

const emGB = (bytes) => (bytes / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const nomeDaCategoria = (id) => FILTROS.find((f) => f.id === id)?.label
const linkCls = 'inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-laranja-cta no-underline hover:underline'
const setaCls = 'flex-1 grid place-items-center min-h-11 rounded-pill border border-linha hover:bg-papel disabled:opacity-40 disabled:hover:bg-transparent'

// Painel do portfólio (ADR-007). O login é do Cloudflare Access, antes desta página.
export default function Admin() {
  const [painel, setPainel] = useState(null) // { itens, nomes, fotos, topo, usado, limite }
  const [bloqueio, setBloqueio] = useState(null) // ErroApi que impede o uso
  const [editor, setEditor] = useState(null) // { chave, item, inicial }
  const [aviso, setAviso] = useState(null) // { tipo: 'ok' | 'erro', texto }
  const [ordenando, setOrdenando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setPainel(await listarMidias())
      setBloqueio(null)
    } catch (e) {
      setBloqueio(e)
    }
  }, [])

  useEffect(() => {
    document.title = tituloDaRota('/admin')
    carregar()
  }, [carregar])

  // Vídeos antigos ou cuja capa falhou: tenta gerar uma vez por visita.
  const tentadas = useRef(new Set())
  useEffect(() => {
    const semCapa = painel?.itens
      .flatMap((i) => i.arquivos)
      .find((a) => a.tipo === 'video' && !a.capa && !tentadas.current.has(a.id))
    if (!semCapa) return
    tentadas.current.add(semCapa.id)
    gerarCapa(semCapa.url)
      .then((capa) => enviarCapa(semCapa.id, capa))
      .catch(() => {})
      .finally(carregar)
  }, [painel, carregar])

  const adicionar = (inicial) => {
    setAviso(null)
    setEditor({ chave: Date.now(), item: null, inicial: { titulo: '', categoria: '', vaga: null, ...inicial } })
  }
  const editar = (item) => {
    setAviso(null)
    setEditor({ chave: item.id, item, inicial: { titulo: item.titulo, categoria: item.categoria, vaga: item.vaga } })
  }
  const pronto = async (texto) => {
    await carregar()
    setEditor(null)
    setAviso({ tipo: 'ok', texto })
  }

  const mover = async (avulsos, indice, passo) => {
    const ids = avulsos.map((i) => i.id)
    ;[ids[indice], ids[indice + passo]] = [ids[indice + passo], ids[indice]]
    setOrdenando(true)
    setAviso(null)
    try {
      await ordenarMidias(ids)
    } catch (e) {
      setAviso({ tipo: 'erro', texto: e.message })
    }
    await carregar()
    setOrdenando(false)
  }

  const renomear = async (vaga, nome) => {
    setAviso(null)
    try {
      await renomearVagas({ [vaga]: nome })
    } catch (e) {
      return e.message
    }
    await carregar()
    setAviso({ tipo: 'ok', texto: `Espaço ${vaga} agora é "${nome}".` })
    return null
  }

  const vagas = painel ? montarVagas(painel.itens, painel.nomes) : []
  const avulsos = painel?.itens.filter((i) => !i.vaga) ?? []

  return (
    <div className="min-h-screen">
      <header className="border-b border-linha">
        <div className="mx-auto max-w-5xl px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <img src={logoMarrom} alt="GueZ" className="h-7 w-auto" />
          <div className="flex gap-5">
            <a href="/" target="_blank" rel="noopener" className={linkCls}>
              Ver no site <FaArrowUpRightFromSquare size={12} aria-hidden="true" />
            </a>
            {painel && <a href="/cdn-cgi/access/logout" className={linkCls}>Sair</a>}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 md:px-8 pt-6 md:pt-10 pb-28">
        <h1 className="font-display text-[26px] md:text-[32px] leading-tight mb-6">Painel do portfólio</h1>

        {bloqueio ? (
          <div role="alert" className="max-w-md">
            <p className="mb-4">{bloqueio.message}</p>
            {bloqueio.motivo !== 'inativo' && (
              <Button type="button" onClick={() => window.location.reload()}>Tentar de novo</Button>
            )}
          </div>
        ) : !painel ? (
          <p role="status">Carregando…</p>
        ) : (
          <>
            <section aria-labelledby="painel-topo" className="mb-10 md:mb-12">
              <h2 id="painel-topo" className="font-display text-[21px] md:text-2xl">Vídeo do topo</h2>
              <p className="text-sm text-marrom-2 mt-1 mb-4">O primeiro vídeo que aparece na página inicial. Ele começa sem som.</p>
              <VideoDoTopo topo={painel.topo} onPronto={pronto} />
            </section>

            <section aria-labelledby="painel-inicial">
              <h2 id="painel-inicial" className="font-display text-[21px] md:text-2xl">Página inicial</h2>
              <p className="text-sm text-marrom-2 mt-1 mb-4">
                Os 4 cases da capa do site, nesta ordem. Toque na imagem para colocar, trocar ou juntar fotos e vídeos, e no nome para mudar.
              </p>
              <ol className="list-none p-0 m-0 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 items-start">
                {vagas.map(({ vaga, nome, item }) => (
                  <CartaoEspaco
                    key={`${vaga}-${nome}`}
                    vaga={vaga}
                    nome={nome}
                    item={item}
                    detalhe={item ? nomeDaCategoria(item.categoria) : 'Ainda sem mídia'}
                    outrosNomes={vagas.filter((v) => v.vaga !== vaga).map((v) => v.nome)}
                    onAbrir={() => (item ? editar(item) : adicionar({ titulo: nome, vaga }))}
                    onRenomear={(novo) => renomear(vaga, novo)}
                  />
                ))}
              </ol>
            </section>

            <section aria-labelledby="painel-avulsos" className="mt-10 md:mt-12">
              <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                <div>
                  <h2 id="painel-avulsos" className="font-display text-[21px] md:text-2xl">Avulsos</h2>
                  <p className="text-sm text-marrom-2 mt-1">Aparecem só no portfólio completo.</p>
                </div>
                <Button type="button" size="sm" onClick={() => adicionar()}>
                  <span className="inline-flex items-center gap-2"><FaPlus size={12} aria-hidden="true" /> Adicionar avulso</span>
                </Button>
              </div>
              {avulsos.length ? (
                <ol className="list-none p-0 m-0 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {avulsos.map((item, i) => (
                    <CartaoPainel key={item.id} item={item} detalhe={nomeDaCategoria(item.categoria)} onAbrir={() => editar(item)}>
                      {avulsos.length > 1 && (
                        <span className="flex gap-2">
                          <button type="button" className={setaCls} disabled={i === 0 || ordenando} onClick={() => mover(avulsos, i, -1)} aria-label={`Mover ${item.titulo} para antes`}>
                            <FaArrowLeft size={13} aria-hidden="true" />
                          </button>
                          <button type="button" className={setaCls} disabled={i === avulsos.length - 1 || ordenando} onClick={() => mover(avulsos, i, 1)} aria-label={`Mover ${item.titulo} para depois`}>
                            <FaArrowRight size={13} aria-hidden="true" />
                          </button>
                        </span>
                      )}
                    </CartaoPainel>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-marrom-2">Nenhum avulso ainda.</p>
              )}
            </section>

            <section aria-labelledby="painel-dupla" className="mt-10 md:mt-12">
              <h2 id="painel-dupla" className="font-display text-[21px] md:text-2xl">Lucy e Érica</h2>
              <p className="text-sm text-marrom-2 mt-1 mb-4">As fotos de vocês na página inicial e na página Sobre.</p>
              <FotosDaDupla fotos={painel.fotos} onPronto={pronto} />
            </section>

            <p className="text-[13px] text-marrom-label mt-10">{`${emGB(painel.usado)} de ${emGB(painel.limite)} GB usados`}</p>
          </>
        )}
      </main>

      <div aria-live="polite" className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4 pointer-events-none">
        {aviso && (
          <div className={`pointer-events-auto mx-auto max-w-md flex items-center gap-4 rounded-md px-4 py-2 shadow-soft text-sm ${aviso.tipo === 'ok' ? 'bg-marrom text-creme' : 'bg-erro-suave text-marrom border border-laranja-cta'}`}>
            <p className="flex-1 min-w-0 py-2 break-words">{aviso.texto}</p>
            <button type="button" onClick={() => setAviso(null)} className="min-h-11 font-semibold underline underline-offset-2">Ok</button>
          </div>
        )}
      </div>

      {editor && (
        <EditorMidia
          key={editor.chave}
          item={editor.item}
          inicial={editor.inicial}
          itens={painel.itens}
          nomes={painel.nomes}
          onPronto={pronto}
          onTrocarCard={(item) => adicionar({ titulo: item.titulo, categoria: item.categoria, vaga: item.vaga })}
          onFechar={(publicouAlgo) => {
            setEditor(null)
            if (publicouAlgo) carregar()
          }}
        />
      )}
    </div>
  )
}
