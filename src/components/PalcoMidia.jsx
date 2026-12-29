import { useState } from 'react'
import Button from './Button.jsx'

// Foto ou vídeo do player, no maior tamanho que cabe e na proporção original
// (sem faixas pretas). O pai precisa ter `container-type: size`.
export default function PalcoMidia({ item }) {
  const { kind, src, capa } = item.midia
  const [proporcao, setProporcao] = useState(kind === 'youtube' || kind === 'vimeo' ? 16 / 9 : 9 / 16)
  const [estado, setEstado] = useState('carregando') // carregando | pronto | erro
  const [tentativa, setTentativa] = useState(0)

  const medir = (largura, altura) => largura && altura && setProporcao(largura / altura)
  const caixa = {
    width: `min(100cqw, calc(100cqh * ${proporcao}))`,
    aspectRatio: String(proporcao),
  }
  const cls = 'block w-full h-full rounded-md bg-marrom object-contain'

  if (estado === 'erro') {
    return (
      <div role="alert" className="max-w-xs text-center text-creme">
        <p className="mb-4">{kind === 'foto' ? 'A foto não carregou.' : 'O vídeo não abriu.'} Confira a internet e tente de novo.</p>
        <Button
          type="button"
          variant="gold"
          onClick={() => {
            setEstado('carregando')
            setTentativa((t) => t + 1)
          }}
        >
          Tentar de novo
        </Button>
      </div>
    )
  }

  return (
    <div className="relative" style={caixa}>
      {kind === 'foto' && (
        <img
          key={tentativa}
          src={src}
          alt={item.titulo}
          className={cls}
          onLoad={(e) => {
            medir(e.target.naturalWidth, e.target.naturalHeight)
            setEstado('pronto')
          }}
          onError={() => setEstado('erro')}
        />
      )}
      {kind === 'file' && (
        <video
          key={tentativa}
          src={src}
          poster={capa ?? undefined}
          controls
          controlsList="nodownload"
          autoPlay
          playsInline
          aria-label={item.titulo}
          className={cls}
          onLoadedMetadata={(e) => medir(e.target.videoWidth, e.target.videoHeight)}
          onCanPlay={() => setEstado('pronto')}
          onPlaying={() => setEstado('pronto')}
          onWaiting={() => setEstado('carregando')}
          onError={() => setEstado('erro')}
        />
      )}
      {(kind === 'youtube' || kind === 'vimeo') && (
        <iframe
          src={src}
          title={item.titulo}
          className={`${cls} border-0`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          onLoad={() => setEstado('pronto')}
        />
      )}
      {estado === 'carregando' && (
        <span role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="sr-only">Carregando</span>
          <span className="w-10 h-10 rounded-full border-4 border-creme/40 border-t-creme animate-spin motion-reduce:animate-none" />
        </span>
      )}
    </div>
  )
}
