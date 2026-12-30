import { useEffect, useRef, useState } from 'react'
import Barra from './Barra.jsx'
import Button from '../Button.jsx'
import CardPortfolio from '../CardPortfolio.jsx'
import MidiaModal from '../MidiaModal.jsx'
import CamposMidia from './CamposMidia.jsx'
import Convertendo from './Convertendo.jsx'
import EscolherArquivo from './EscolherArquivo.jsx'
import Janela from './Janela.jsx'
import ListaDeArquivos from './ListaDeArquivos.jsx'
import { MAX_POR_CARD, SEM_SOM, erroDoArquivo, erroDosDados, pareceVideo } from '../../constants/midia.js'
import { soltarMidias } from '../../constants/portfolio.js'
import { useAvisoAoSair } from '../../hooks/useAvisoAoSair.js'
import { usePreparoDeVideo } from '../../hooks/usePreparoDeVideo.js'
import { VideoNaoAbre, conferirVideo, gerarCapa } from '../../lib/capaVideo.js'
import { diferenca, mover } from '../../lib/midiasDoEditor.js'
import { emTamanho, reduzirFoto } from '../../lib/prepararFoto.js'
import {
  editarMidia,
  enviarArquivo,
  enviarCapa,
  enviarMidia,
  excluirArquivo,
  excluirMidia,
  ordenarArquivos,
  paraCard,
} from '../../lib/portfolioApi.js'

const CAMPOS = ['titulo', 'categoria', 'vaga']

// Sem capa o vídeo ainda serve, e o painel tenta de novo depois. Sem abrir, não.
const semCapa = (e) => {
  if (e instanceof VideoNaoAbre) throw e
  return null
}

// Devolve a mídia pronta para a lista e para o envio.
async function prepararMidia(original, opcoes) {
  const ehVideo = pareceVideo(original)
  const conferido = ehVideo ? await conferirVideo(original, opcoes) : { arquivo: original }
  const problema = erroDoArquivo({ type: conferido.arquivo.type, size: ehVideo ? conferido.arquivo.size : 1 })
  if (problema) throw new Error(problema)
  const arquivo = ehVideo ? conferido.arquivo : await reduzirFoto(original)
  const capaArquivo = ehVideo ? await gerarCapa(arquivo).catch(semCapa) : null
  return {
    id: crypto.randomUUID(), // provisório, até o servidor dar o definitivo
    kind: ehVideo ? 'file' : 'foto',
    src: URL.createObjectURL(arquivo),
    capa: capaArquivo && URL.createObjectURL(capaArquivo),
    arquivo,
    capaArquivo,
    convertido: conferido.convertido,
    semSom: conferido.semSom,
  }
}

const soltarUrls = (m) => m.arquivo && [m.src, m.capa].forEach((u) => u && URL.revokeObjectURL(u))

// Janela única do painel: adiciona (sem `item`) ou edita um card, sempre com a prévia
// de como o visitante vai ver. Só publica no botão.
export default function EditorMidia({ item, inicial, itens, nomes, onPronto, onTrocarCard, onFechar }) {
  const tituloRef = useRef(null)
  const categoriaRef = useRef(null)
  const arquivoRef = useRef(null)
  const [dados, setDados] = useState(inicial)
  const [midias, setMidias] = useState(() => (item ? paraCard(item).midias : []))
  // O que já está no site. Avança a cada passo publicado: se algo falhar no meio,
  // tentar de novo continua de onde parou, sem enviar nada duas vezes.
  const noSite = useRef({ card: item?.id ?? null, dados: inicial, midias })
  const publicouAlgo = useRef(false)
  const { preparando, conversao, preparar, cancelar } = usePreparoDeVideo()
  const [vez, setVez] = useState(null) // { n, de }: qual arquivo está sendo preparado
  const [envio, setEnvio] = useState(null) // { texto, progresso }; null = parado
  const [erros, setErros] = useState({}) // { arquivo, titulo, categoria, geral }
  const [pergunta, setPergunta] = useState(null) // 'sair' | 'excluir'
  const [vendo, setVendo] = useState(null) // id da mídia no player
  const ocupado = envio !== null

  useAvisoAoSair(ocupado)

  const todas = useRef([]) // para soltar da memória ao fechar
  useEffect(() => () => todas.current.forEach(soltarUrls), [])

  const mudouDados = CAMPOS.some((c) => dados[c] !== noSite.current.dados[c])
  const mudou = mudouDados || diferenca(noSite.current.midias, midias).mudou

  const sair = () => onFechar(publicouAlgo.current)
  const fechar = () => {
    if (ocupado) return
    if (mudou || preparando) setPergunta('sair')
    else sair()
  }

  const escolher = async (originais) => {
    const cabem = MAX_POR_CARD - midias.length
    const problemas = originais.length > cabem ? [`Cada card aceita até ${MAX_POR_CARD}. Os que passaram disso ficaram de fora.`] : []
    const fila = originais.slice(0, cabem)
    setErros({})
    for (const [i, original] of fila.entries()) {
      setVez({ n: i + 1, de: fila.length })
      try {
        const nova = await preparar((opcoes) => prepararMidia(original, opcoes))
        if (!nova) break // cancelou
        todas.current.push(nova)
        setMidias((lista) => [...lista, nova])
      } catch (e) {
        problemas.push(fila.length > 1 ? `${original.name}: ${e.message}` : e.message)
      }
    }
    setVez(null)
    if (problemas.length) setErros({ arquivo: problemas.join('\n') })
  }

  // Envia uma mídia e a coloca, já com o id definitivo, no que está no site.
  const enviar = async (midia, texto) => {
    const progredir = (progresso) => setEnvio({ texto, progresso })
    progredir(0)
    const site = noSite.current
    const { id } = site.card
      ? await enviarArquivo(site.card, midia.arquivo, progredir)
      : await enviarMidia({ arquivo: midia.arquivo, ...dados }, progredir)
    if (midia.capaArquivo) await enviarCapa(id, midia.capaArquivo).catch(() => {}) // o painel tenta de novo ao abrir
    const pronta = { ...midia, id, arquivo: undefined }
    noSite.current = { card: site.card ?? id, dados: site.card ? site.dados : dados, midias: [...site.midias, pronta] }
    publicouAlgo.current = true
    return pronta
  }

  const publicar = async (e) => {
    e.preventDefault()
    const faltaArquivo = midias.length ? null : 'Escolha uma foto ou um vídeo.'
    const faltaDado = erroDosDados(dados)
    const campo = erroDosDados({ ...dados, categoria: 'foto' }) ? 'titulo' : 'categoria'
    setErros({ arquivo: faltaArquivo, [campo]: faltaDado })
    if (faltaArquivo) return arquivoRef.current?.focus()
    if (faltaDado) return (campo === 'titulo' ? tituloRef : categoriaRef).current?.focus()

    const criando = !noSite.current.card
    let lista = midias
    setEnvio({ texto: 'Publicando…', progresso: null })
    try {
      if (!criando && mudouDados) {
        await editarMidia(noSite.current.card, dados)
        noSite.current = { ...noSite.current, dados }
        publicouAlgo.current = true
      }
      const { novos } = diferenca(noSite.current.midias, lista)
      for (const [i, nova] of novos.entries()) {
        const pronta = await enviar(nova, novos.length > 1 ? `Enviando ${i + 1} de ${novos.length}` : 'Enviando')
        lista = lista.map((m) => (m.id === nova.id ? pronta : m))
        setMidias(lista)
      }
      setEnvio({ texto: 'Publicando…', progresso: null })
      const { removidos, reordenar } = diferenca(noSite.current.midias, lista)
      if (reordenar) await ordenarArquivos(noSite.current.card, lista.map((m) => m.id))
      for (const id of removidos) {
        await excluirArquivo(id)
        noSite.current = { ...noSite.current, midias: noSite.current.midias.filter((m) => m.id !== id) }
        publicouAlgo.current = true
      }
      await onPronto(criando ? `"${dados.titulo.trim()}" está no site.` : 'Alterações publicadas.')
    } catch (falha) {
      const parte = publicouAlgo.current ? ' Uma parte já foi publicada. Toque em publicar para continuar de onde parou.' : ''
      setErros({ geral: falha.message + parte })
      setEnvio(null)
    }
  }

  const excluir = async () => {
    setEnvio({ texto: 'Excluindo…', progresso: null })
    try {
      await excluirMidia(item.id)
      await onPronto(`"${item.titulo}" foi excluído.`)
    } catch (falha) {
      setErros({ geral: falha.message })
      setEnvio(null)
      setPergunta(null)
    }
  }

  const previa = midias.length > 0 && {
    ...paraCard({ id: 'previa', ...dados, titulo: dados.titulo.trim() || 'Sem nome', arquivos: [{}] }),
    midias,
    midia: midias[0],
  }
  const noPlayer = previa ? soltarMidias([previa]) : []
  const posicao = noPlayer.findIndex((i) => i.id === vendo)
  const irPara = (i) => (noPlayer[i] ? () => setVendo(noPlayer[i].id) : null)

  const novas = midias.filter((m) => m.arquivo)
  const convertidos = [...new Set(novas.map((m) => m.convertido).filter(Boolean))]
  const andamento = preparando ? (vez?.de > 1 ? `Preparando ${vez.n} de ${vez.de}…` : 'Preparando…') : ''
  const editando = Boolean(item)

  return (
    <Janela titulo={editando ? 'Editar card' : 'Adicionar fotos ou vídeos'} onFechar={fechar} ocupado={ocupado}>
      <form onSubmit={publicar} noValidate className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5">
          <fieldset disabled={ocupado} className="min-w-0 grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
            {previa && (
              <div className="w-44 md:w-full mx-auto">
                <p className="text-[13px] text-marrom-2 mb-1.5">Como fica no site</p>
                <CardPortfolio item={previa} parado={vendo !== null} onAbrir={setVendo} />
                <p className="text-[13px] text-marrom-label mt-2">Toque para ver em tela cheia.</p>
              </div>
            )}
            <div className={`min-w-0 flex flex-col gap-6 ${previa ? '' : 'md:col-span-2'}`}>
              <div className="flex flex-col gap-3">
                {midias.length > 0 && (
                  <ListaDeArquivos
                    midias={midias}
                    desligado={preparando}
                    onMover={(i, passo) => setMidias(mover(midias, i, passo))}
                    onRemover={(i) => setMidias(midias.filter((_, n) => n !== i))}
                  />
                )}
                {conversao !== null ? (
                  <Convertendo progresso={conversao} titulo={vez?.de > 1 ? `Convertendo o vídeo ${vez.n} de ${vez.de}` : undefined} onCancelar={cancelar} />
                ) : (
                  <EscolherArquivo
                    mais={midias.length > 0}
                    onEscolher={escolher}
                    ocupado={andamento}
                    desligado={midias.length >= MAX_POR_CARD}
                    erro={erros.arquivo}
                    inputRef={arquivoRef}
                  />
                )}
                {novas.length > 0 && (
                  <p className="text-[13px] text-marrom-label">
                    {`Para enviar: ${emTamanho(novas.reduce((soma, m) => soma + m.arquivo.size, 0))}.`}
                    {convertidos.length > 0 && ` Convertido de ${convertidos.join(' e ')} para abrir em todo celular.`}
                  </p>
                )}
                {novas.some((m) => m.semSom) && <p className="text-sm">{SEM_SOM}</p>}
              </div>
              <CamposMidia
                dados={dados}
                onChange={(novos) => {
                  setDados(novos)
                  setErros((er) => ({ ...er, titulo: null, categoria: null }))
                }}
                itens={itens}
                nomes={nomes}
                idAtual={noSite.current.card ?? undefined}
                erros={erros}
                tituloRef={tituloRef}
                categoriaRef={categoriaRef}
              />
              {editando && (
                <div className="flex flex-wrap gap-2">
                  {item.vaga && (
                    <Button type="button" size="sm" variant="outline" onClick={() => onTrocarCard(item)}>
                      Colocar outro card no lugar
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="outline" onClick={() => setPergunta('excluir')}>
                    Excluir card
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
                  : 'Excluir de vez? Todas as fotos e vídeos deste card saem do site e não dá para recuperar.'}
              </p>
              <Button type="button" size="sm" variant="outline" autoFocus disabled={ocupado} onClick={() => setPergunta(null)}>
                {pergunta === 'sair' ? 'Continuar aqui' : 'Manter'}
              </Button>
              <Button type="button" size="sm" disabled={ocupado} onClick={pergunta === 'sair' ? sair : excluir}>
                {pergunta === 'sair' ? 'Sair sem publicar' : 'Excluir de vez'}
              </Button>
            </div>
          ) : (
            <>
              {envio?.progresso != null && (
                <div className="mb-2.5">
                  <Barra valor={envio.progresso} rotulo="Envio do arquivo" />
                  <p className="text-[13px] text-marrom-2 mt-1">Não feche esta página até terminar.</p>
                </div>
              )}
              <Button type="submit" block disabled={ocupado || preparando || (editando && !mudou)}>
                {ocupado
                  ? envio.progresso == null || envio.progresso >= 100
                    ? envio.texto.startsWith('Enviando ') ? `${envio.texto}…` : 'Publicando…'
                    : `${envio.texto}, ${envio.progresso}%`
                  : editando ? 'Publicar alterações' : 'Publicar no site'}
              </Button>
            </>
          )}
        </div>
      </form>

      {posicao >= 0 && (
        <MidiaModal
          previa
          item={noPlayer[posicao]}
          posicao={posicao + 1}
          total={noPlayer.length}
          onAnterior={irPara(posicao - 1)}
          onProximo={irPara(posicao + 1)}
          onClose={() => setVendo(null)}
        />
      )}
    </Janela>
  )
}
