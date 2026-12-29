// Botão que abre a escolha de arquivo, com a cara do botão principal.
export default function BotaoArquivo({ tipos, ocupado, onEscolher, children, ...props }) {
  return (
    <label className="relative grid place-items-center min-h-11 px-3 rounded-pill bg-laranja-cta hover:bg-laranja-cta-hover text-papel text-[13px] font-semibold cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-laranja-cta">
      <input
        type="file"
        accept={tipos.join(',')}
        disabled={ocupado}
        onChange={(e) => {
          const [arquivo] = e.target.files
          e.target.value = '' // permite escolher o mesmo arquivo de novo
          if (arquivo) onEscolher(arquivo)
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        {...props}
      />
      <span>{children}</span>
    </label>
  )
}
