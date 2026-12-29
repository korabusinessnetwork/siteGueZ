import { useEffect, useRef, useState } from 'react'
import Button from '../Button.jsx'
import Barra from './Barra.jsx'
import CardPortfolio from '../CardPortfolio.jsx'
import MidiaModal from '../MidiaModal.jsx'
import CamposMidia from './CamposMidia.jsx'
import Convertendo from './Convertendo.jsx'
import EscolherArquivo from './EscolherArquivo.jsx'
import Janela from './Janela.jsx'
import { SEM_SOM, TIPOS_ACEITOS, erroDoArquivo, erroDosDados, pareceVideo } from '../../constants/midia.js'
import { useAvisoAoSair } from '../../hooks/useAvisoAoSair.js'
import { usePreparoDeVideo } from '../../hooks/usePreparoDeVideo.js'
import { VideoNaoAbre, conferirVideo, gerarCapa } from '../../lib/capaVideo.js'
import { emTamanho, reduzirFoto } from '../../lib/prepararFoto.js'
import { editarMidia, enviarCapa, enviarMidia, excluirMidia, paraCard } from '../../lib/portfolioApi.js'

// Sem capa o vídeo ainda serve, e o painel tenta de novo depois. Sem abrir, não.
const semCapa = (e) => {
  if (e instanceof VideoNaoAbre) throw e
  return null
}

async function prepararMidia(original, opcoes) {
  const ehVideo = pareceVideo(original)
  const { arquivo, convertido, semSom } = ehVideo ? await conferirVideo(original, opcoes) : { arquivo: original }
  const problema = erroDoArquivo({ type: arquivo.type, size: ehVideo ? arquivo.size : 1 })
  if (problema) throw new Error(problema)
  if (!ehVideo) return { arquivo: await reduzirFoto(arquivo), capa: null }
  return { arquivo, convertido, semSom, capa: await gerarCapa(arquivo).catch(semCapa) }
}

// Janela única do painel: adiciona (sem `item`) ou edita, sempre com a prévia do
// cartão como o visitante vai ver. Só publica no botão.
export default function EditorMidia({ item, inicial, itens, nomes, onPronto, onTrocarArquivo, onFechar }) {
  const tituloRef = useRef(null)
  const categoriaRef = useRef(null)
  const arquivoRef = useRef(null)
  const [dados, setDados] = useState(inicial)
  const [midia, setMidia] = useState(null) // { arquivo, original, url, capa, capaUrl, convertido, semSom }
  const { preparando, conversao, preparar, cancelar } = usePreparoDeVideo()
  const [progresso, setProgresso] = useState(null) // null = parado
  const [erros, setErros] = useState({}) // { arquivo, titulo, categoria, geral }
  const [pergunta, setPergunta] = useState(null) // 'sair' | 'excluir'
  const [vendo, setVendo] = useState(false)
  const ocupado = progresso !== null

  useAvisoAoSair(ocupado)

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
    try {
      const nova = await preparar((opcoes) => prepararMidia(original, opcoes))
      if (nova) {
        const { arquivo, capa } = nova
        setMidia({ ...nova, original, url: URL.createObjectURL(arquivo), capaUrl: capa && URL.createObjectURL(capa) })
      }
    } catch (e) {
      setErros({ arquivo: e.message })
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
  const reduziu = midia && midia.arquivo.size < midia.original.size

  return (
    <Janela titulo={item ? 'Editar' : 'Adicionar foto ou vídeo'} onFechar={fechar} ocupado={ocupado}>
      <form onSubmit={publicar} noValidate className="flex-1 min-h-0 flex flex-col">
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
            ) : conversao !== null ? (
              <Convertendo progresso={conversao} onCancelar={cancelar} />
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
                nomes={nomes}
                idAtual={item?.id}
                erros={erros}
                tituloRef={tituloRef}
                categoriaRef={categoriaRef}
              />
              {midia && (
                <div className="mt-4">
                  {conversao !== null ? (
                    <Convertendo progresso={conversao} onCancelar={cancelar} />
                  ) : (
                    <EscolherArquivo trocar onEscolher={escolher} ocupado={preparando} erro={erros.arquivo} inputRef={arquivoRef} />
                  )}
                  {midia.semSom && <p className="text-sm mb-1.5">{SEM_SOM}</p>}
                  <p className="text-[13px] text-marrom-label">
                    {midia.convertido
                      ? `Convertido de ${midia.convertido} para abrir em todo celular. Tamanho: ${emTamanho(midia.arquivo.size)}.`
                      : reduziu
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
                  <Barra valor={progresso} rotulo="Envio do arquivo" />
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
    </Janela>
  )
}
