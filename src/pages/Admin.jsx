import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button.jsx'
import EnviarMidia from '../components/admin/EnviarMidia.jsx'
import ItemMidia from '../components/admin/ItemMidia.jsx'
import logoMarrom from '../assets/logo-marrom.png'
import { tituloDaRota } from '../constants/site.js'
import { gerarCapa } from '../lib/capaVideo.js'
import { editarMidia, enviarCapa, excluirMidia, listarMidias, ordenarMidias } from '../lib/portfolioApi.js'

const emGB = (bytes) => (bytes / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 })

// Painel do portfólio (ADR-007). O login é do Cloudflare Access, antes desta página.
export default function Admin() {
  const [painel, setPainel] = useState(null) // { itens, usado, limite }
  const [bloqueio, setBloqueio] = useState(null) // ErroApi que impede o uso
  const [aviso, setAviso] = useState(null) // { tipo: 'ok' | 'erro', texto }
  const [ocupado, setOcupado] = useState(false)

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
    const semCapa = painel?.itens.find((i) => i.tipo === 'video' && !i.capa && !tentadas.current.has(i.id))
    if (!semCapa) return
    tentadas.current.add(semCapa.id)
    gerarCapa(semCapa.url)
      .then((capa) => enviarCapa(semCapa.id, capa))
      .catch(() => {})
      .finally(carregar)
  }, [painel, carregar])

  // Roda a ação, avisa o resultado e recarrega a lista do servidor.
  const executar = async (acao, texto) => {
    setOcupado(true)
    setAviso(null)
    try {
      await acao()
      if (texto) setAviso({ tipo: 'ok', texto })
      return true
    } catch (e) {
      setAviso({ tipo: 'erro', texto: e.message })
      return false
    } finally {
      await carregar()
      setOcupado(false)
    }
  }

  const mover = (indice, passo) => {
    const ids = painel.itens.map((i) => i.id)
    ;[ids[indice], ids[indice + passo]] = [ids[indice + passo], ids[indice]]
    return executar(() => ordenarMidias(ids))
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-linha">
        <div className="mx-auto max-w-5xl px-4 md:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center min-h-11">
            <img src={logoMarrom} alt="GueZ, voltar ao site" className="h-7 w-auto" />
          </Link>
          {painel && (
            <a href="/cdn-cgi/access/logout" className="inline-flex items-center min-h-11 text-sm font-semibold text-laranja-cta">
              Sair
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 md:px-8 py-8 md:py-10">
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
          <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start">
            <EnviarMidia onEnviado={(texto) => executar(async () => {}, texto)} />
            <section>
              <h2 className="font-display text-[21px] mb-1">No portfólio</h2>
              <p className="text-[13px] text-marrom-label mb-4">
                {emGB(painel.usado)} de {emGB(painel.limite)} GB usados
              </p>
              <div aria-live="polite">
                {aviso && (
                  <p className={`px-4 py-3 mb-4 rounded-md border text-sm ${aviso.tipo === 'ok' ? 'bg-papel border-dourado-escuro' : 'bg-erro-suave border-laranja-cta'}`}>
                    {aviso.texto}
                  </p>
                )}
              </div>
              {painel.itens.length ? (
                <ul className="list-none p-0 m-0 flex flex-col gap-3">
                  {painel.itens.map((item, i) => (
                    <ItemMidia
                      key={item.id}
                      item={item}
                      primeiro={i === 0}
                      ultimo={i === painel.itens.length - 1}
                      ocupado={ocupado}
                      onMover={(passo) => mover(i, passo)}
                      onSalvar={(dados) => executar(() => editarMidia(item.id, dados), 'Alterações salvas.')}
                      onExcluir={() => executar(() => excluirMidia(item.id), `"${item.titulo}" foi excluído.`)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-marrom-2">
                  Nada por aqui ainda. O site mostra os 4 cases sem foto até você adicionar a mídia com o mesmo nome.
                </p>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
