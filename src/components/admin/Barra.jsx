// Barra de andamento, de 0 a 100. A do navegador ignora as cores do site.
export default function Barra({ valor, rotulo }) {
  return (
    <div role="progressbar" aria-label={rotulo} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full rounded-pill bg-creme-escuro overflow-hidden">
      <div className="h-full rounded-pill bg-laranja-cta" style={{ width: `${valor}%` }} />
    </div>
  )
}
