import { FaPlus } from 'react-icons/fa6'
import { ESCOLHA_VIDEO, TIPOS_ACEITOS } from '../../constants/midia.js'

// Botão de arquivo com texto próprio (o do navegador muda de idioma e de cara).
export default function EscolherArquivo({ onEscolher, ocupado, trocar = false, erro, inputRef }) {
  return (
    <div>
      <label
        className={`relative flex items-center justify-center gap-2.5 rounded-md border-[1.5px] border-dashed text-center font-semibold cursor-pointer hover:bg-creme-escuro/50 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-laranja-cta ${
          trocar ? 'min-h-11 px-4 text-[13px]' : 'min-h-40 px-5 text-[15px]'
        } ${erro ? 'border-laranja-cta' : 'border-marrom-label'}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={[...Object.keys(TIPOS_ACEITOS), ...ESCOLHA_VIDEO].join(',')}
          disabled={ocupado}
          onChange={(e) => {
            const [arquivo] = e.target.files
            e.target.value = '' // permite escolher o mesmo arquivo de novo
            if (arquivo) onEscolher(arquivo)
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-invalid={Boolean(erro)}
          aria-describedby="arquivo-ajuda"
        />
        {!trocar && <FaPlus className="text-laranja-cta" size={16} aria-hidden="true" />}
        {ocupado ? 'Preparando…' : trocar ? 'Escolher outro arquivo' : 'Escolher foto ou vídeo'}
      </label>
      <p id="arquivo-ajuda" className={erro ? 'text-[13px] text-laranja-cta mt-1.5' : 'text-[13px] text-marrom-label mt-1.5'}>
        {erro || (trocar ? '' : 'Foto em JPG, PNG, WebP ou AVIF. Vídeo em MP4, MOV ou WebM, até 95 MB.')}
      </p>
    </div>
  )
}
