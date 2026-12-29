import logoMarrom from '../assets/logo-marrom.png'

// Placeholder de imagem/vídeo (troque por <img>/<video>/embed real depois).
// `label` é só para leitor de tela; na tela aparece a inicial (retratos), o logo
// (`marca`, cards) ou apenas a superfície.
export default function ImagePlaceholder({
  label,
  className = '',
  circle = false,
  rounded = 'rounded-md',
  bordered = true,
  inicial,
  marca = false,
  marcaClassName = 'h-8 md:h-10',
}) {
  const shape = circle ? 'rounded-full' : rounded
  const border = bordered ? 'border border-linha' : ''
  return (
    <div
      className={`flex items-center justify-center bg-creme-escuro text-marrom-2 ${border} ${shape} ${className}`}
      role="img"
      aria-label={label}
    >
      {inicial && <span className="font-display text-3xl md:text-4xl">{inicial}</span>}
      {marca && <img src={logoMarrom} alt="" className={`${marcaClassName} w-auto opacity-40`} />}
    </div>
  )
}
