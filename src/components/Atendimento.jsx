import { SITE } from '../constants/site.js'

// Horário e região. Sem os dados preenchidos em site.js, não aparece nada.
export default function Atendimento({ className = '' }) {
  const linhas = [
    ['Horário', SITE.horario],
    ['Atendemos', SITE.atende],
  ].filter(([, valor]) => valor)
  if (!linhas.length) return null
  return (
    <dl className={`m-0 text-sm flex flex-col gap-1.5 ${className}`}>
      {linhas.map(([nome, valor]) => (
        <div key={nome} className="flex gap-1.5">
          <dt className="font-bold">{nome}</dt>
          <dd className="m-0">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}
