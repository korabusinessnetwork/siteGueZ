import { useState } from 'react'
import Button from '../Button.jsx'
import Barra from './Barra.jsx'
import HeroVideo from '../HeroVideo.jsx'
import Janela from './Janela.jsx'
import { SEM_SOM, TOPO_PESADO } from '../../constants/midia.js'
import { fonteDoTopo } from '../../constants/topo.js'
import { useAvisoAoSair } from '../../hooks/useAvisoAoSair.js'
import { trocarTopo } from '../../lib/portfolioApi.js'
import { emTamanho } from '../../lib/prepararFoto.js'

// Prévia do vídeo como fica no topo do site. Só publica no botão.
export default function TrocarVideoTopo({ video, apagaAnterior, onPronto, onFechar }) {
  const [progresso, setProgresso] = useState(null) // null = parado
  const [erro, setErro] = useState('')
  const [fonte] = useState(() => fonteDoTopo({ url: video.url, capa: video.capaUrl }))
  const ocupado = progresso !== null
  useAvisoAoSair(ocupado)

  const publicar = async (e) => {
    e.preventDefault()
    setProgresso(0)
    setErro('')
    try {
      await trocarTopo(video, setProgresso)
      await onPronto('O vídeo novo está no topo do site.')
    } catch (falha) {
      setErro(falha.message)
      setProgresso(null)
    }
  }

  return (
    <Janela titulo="Vídeo do topo" onFechar={() => !ocupado && onFechar()} ocupado={ocupado}>
      <form onSubmit={publicar} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5 flex flex-col items-center gap-3">
          <p className="text-sm text-marrom-2">Como fica no celular</p>
          <HeroVideo fonte={fonte} onFalha={() => setErro('Este vídeo parou de abrir. Escolha de novo.')} className="w-60 max-w-full aspect-[4/5] shrink-0" />
          <p className="text-[13px] text-marrom-label text-center">
            {video.convertido ? `Convertido de ${video.convertido} para abrir em todo celular. ` : ''}
            {`Tamanho: ${emTamanho(video.arquivo.size)}.`}
          </p>
          {video.semSom && <p className="text-sm max-w-sm text-center">{SEM_SOM}</p>}
          {video.arquivo.size > TOPO_PESADO && (
            <p className="text-sm max-w-sm text-center">
              Este vídeo é pesado e pode demorar para abrir no 4G. Exportar em 720p deixa o site mais rápido.
            </p>
          )}
          {video.deitado && (
            <p className="text-sm max-w-sm text-center">Este vídeo está deitado, então o site corta as laterais. Um vídeo em pé aparece melhor.</p>
          )}
          {apagaAnterior && (
            <p className="text-sm max-w-sm text-center">Ao publicar, o vídeo que está no topo agora é apagado.</p>
          )}
        </div>
        <div className="px-4 md:px-6 py-3 border-t border-linha bg-papel">
          {erro && <p role="alert" className="text-sm text-laranja-cta mb-2.5">{erro}</p>}
          {ocupado && (
            <div className="mb-2.5">
              <Barra valor={progresso} rotulo="Envio do vídeo" />
              <p className="text-[13px] text-marrom-2 mt-1">Não feche esta página até terminar.</p>
            </div>
          )}
          <Button type="submit" block disabled={ocupado}>
            {!ocupado ? 'Publicar no site' : progresso < 100 ? `Enviando ${progresso}%` : 'Publicando…'}
          </Button>
        </div>
      </form>
    </Janela>
  )
}
