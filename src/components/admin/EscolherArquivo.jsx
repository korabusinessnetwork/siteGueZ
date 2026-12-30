import { FaPlus } from 'react-icons/fa6'
import { ESCOLHA_VIDEO, TIPOS_ACEITOS } from '../../constants/midia.js'

// Botão de arquivos com texto próprio (o do navegador muda de idioma e de cara).
// `mais` = o card já tem alguma mídia. `ocupado` = texto do andamento, ou vazio.
export default function EscolherArquivo({ onEscolher, ocupado, mais = false, erro, desligado, inputRef }) {
  return (
    <div>
      <label
        className={`relative flex items-center justify-center gap-2.5 rounded-md border-[1.5px] border-dashed text-center font-semibold cursor-pointer hover:bg-creme-escuro/50 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-laranja-cta ${
          mais ? 'min-h-12 px-4 text-sm' : 'min-h-40 px-5 text-[15px]'
        } ${erro ? 'border-laranja-cta' : 'border-marrom-label'}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={[...Object.keys(TIPOS_ACEITOS), ...ESCOLHA_VIDEO].join(',')}
          disabled={Boolean(ocupado) || desligado}
          onChange={(e) => {
            const arquivos = [...e.target.files]
            e.target.value = '' // permite escolher o mesmo arquivo de novo
            if (arquivos.length) onEscolher(arquivos)
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-invalid={Boolean(erro)}
          aria-describedby="arquivo-ajuda"
        />
        <FaPlus className="text-laranja-cta" size={mais ? 13 : 16} aria-hidden="true" />
        {ocupado || (mais ? 'Adicionar mais' : 'Escolher fotos ou vídeos')}
      </label>
      <p id="arquivo-ajuda" className="text-[13px] text-marrom-label mt-1.5">
        {mais
          ? 'Com mais de um, o card vira um carrossel nesta ordem.'
          : 'Pode escolher vários de uma vez. Foto em JPG, PNG, WebP ou AVIF. Vídeo em MP4, MOV ou WebM, até 95 MB.'}
      </p>
      {erro && <p role="alert" className="text-[13px] text-laranja-cta mt-1.5 whitespace-pre-line break-words">{erro}</p>}
    </div>
  )
}
