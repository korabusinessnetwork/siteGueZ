import { FaImages, FaPlay, FaPlus } from 'react-icons/fa6'

// Parte de cima dos cartões do painel: a foto, a capa do vídeo ou o convite.
export default function MidiaDoCartao({ item, espaco }) {
  const imagem = item && (item.tipo === 'foto' ? item.url : item.capa)
  return (
    <span className="relative block w-full aspect-[4/5] bg-creme-escuro overflow-hidden">
      {imagem && <img src={imagem} alt="" loading="lazy" className="w-full h-full object-cover" />}
      {item && !imagem && (
        <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className="w-full h-full object-cover" />
      )}
      {!item && (
        <span className="absolute inset-0 grid place-content-center justify-items-center gap-2.5 p-3 text-center text-sm font-semibold">
          <span className="grid place-items-center w-11 h-11 rounded-full bg-laranja-cta text-papel group-hover:bg-laranja-cta-hover">
            <FaPlus size={16} aria-hidden="true" />
          </span>
          Colocar foto ou vídeo
        </span>
      )}
      {espaco && (
        <span aria-hidden="true" className="absolute top-2 left-2 grid place-items-center w-7 h-7 rounded-full bg-marrom text-creme text-[13px] font-bold">
          {espaco}
        </span>
      )}
      {item?.arquivos.length > 1 ? (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 h-8 px-2.5 rounded-pill bg-laranja-cta text-papel text-[13px] font-bold">
          <FaImages size={13} aria-hidden="true" /> {item.arquivos.length}
          <span className="sr-only"> fotos e vídeos</span>
        </span>
      ) : item?.tipo === 'video' && (
        <span className="absolute bottom-2 right-2 grid place-items-center w-8 h-8 rounded-full bg-laranja-cta text-papel">
          <FaPlay className="ml-0.5" size={11} aria-hidden="true" />
        </span>
      )}
    </span>
  )
}
