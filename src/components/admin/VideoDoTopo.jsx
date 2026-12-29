import { useEffect, useState } from 'react'
import Button from '../Button.jsx'
import BotaoArquivo from './BotaoArquivo.jsx'
import Convertendo from './Convertendo.jsx'
import TrocarVideoTopo from './TrocarVideoTopo.jsx'
import { ESCOLHA_VIDEO } from '../../constants/midia.js'
import { fonteDoTopo } from '../../constants/topo.js'
import { usePreparoDeVideo } from '../../hooks/usePreparoDeVideo.js'
import { prepararVideoTopo } from '../../lib/capaVideo.js'
import { tirarTopo } from '../../lib/portfolioApi.js'

// Vídeo que abre a página inicial. `topo` = { url, capa }, ou null com o original.
export default function VideoDoTopo({ topo, onPronto }) {
  const [escolhido, setEscolhido] = useState(null) // { arquivo, capa, url, capaUrl, deitado }
  const { preparando, conversao, preparar, cancelar } = usePreparoDeVideo()
  const [confirmando, setConfirmando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(
    () => () => {
      if (escolhido) [escolhido.url, escolhido.capaUrl].forEach((u) => URL.revokeObjectURL(u))
    },
    [escolhido],
  )

  const escolher = async (original) => {
    setErro('')
    setConfirmando(false)
    try {
      const pronto = await preparar((opcoes) => prepararVideoTopo(original, opcoes))
      if (pronto) setEscolhido({ ...pronto, url: URL.createObjectURL(pronto.arquivo), capaUrl: URL.createObjectURL(pronto.capa) })
    } catch (e) {
      setErro(e.message)
    }
  }

  const voltar = async () => {
    setOcupado(true)
    setErro('')
    try {
      await tirarTopo()
      setConfirmando(false)
      await onPronto('O topo voltou ao vídeo original.')
    } catch (e) {
      setErro(e.message)
    }
    setOcupado(false)
  }

  return (
    <>
      <div className="flex items-center gap-4 md:gap-5 max-w-lg rounded-md border border-linha bg-papel shadow-soft p-3 md:p-4">
        <img src={fonteDoTopo(topo).capa} alt="Vídeo que está no topo agora" className="w-24 md:w-28 aspect-[4/5] shrink-0 rounded-md object-cover bg-marrom" />
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <h3 className="font-sans text-sm font-semibold">{topo ? 'Vídeo enviado por vocês' : 'Vídeo original do site'}</h3>
          {confirmando ? (
            <>
              <p className="text-[13px]">Voltar ao vídeo original? O que vocês enviaram é apagado.</p>
              <Button type="button" size="sm" block autoFocus variant="outline" disabled={ocupado} onClick={() => setConfirmando(false)}>Manter</Button>
              <Button type="button" size="sm" block disabled={ocupado} onClick={voltar}>Voltar ao original</Button>
            </>
          ) : conversao !== null ? (
            <Convertendo progresso={conversao} onCancelar={cancelar} />
          ) : (
            <>
              <BotaoArquivo tipos={ESCOLHA_VIDEO} ocupado={preparando} onEscolher={escolher} aria-describedby="topo-ajuda">
                {preparando ? 'Conferindo…' : 'Trocar vídeo'}
              </BotaoArquivo>
              {topo && (
                <Button type="button" size="sm" block variant="outline" onClick={() => setConfirmando(true)}>Voltar ao original</Button>
              )}
            </>
          )}
        </div>
      </div>
      {erro && <p role="alert" className="text-sm text-laranja-cta mt-3 max-w-lg">{erro}</p>}
      <p id="topo-ajuda" className="text-[13px] text-marrom-label mt-3 max-w-lg">Vídeo em pé, em MP4 ou MOV, até 100 MB. Vídeo em H.265, comum no iPhone, é convertido aqui antes de enviar. Quanto mais leve, mais rápido o site abre.</p>
      {escolhido && (
        <TrocarVideoTopo
          key={escolhido.url}
          video={escolhido}
          apagaAnterior={Boolean(topo)}
          onFechar={() => setEscolhido(null)}
          onPronto={async (texto) => {
            await onPronto(texto)
            setEscolhido(null)
          }}
        />
      )}
    </>
  )
}
