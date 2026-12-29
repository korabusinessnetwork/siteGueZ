import { Link } from 'react-router-dom'
import { SITE, NAV } from '../constants/site.js'
import logoCreme from '../assets/logo-creme.png'

export default function Footer() {
  return (
    <footer className="bg-marrom text-creme-sobre-escuro">
      <div className="mx-auto max-w-6xl px-4 md:px-8 pt-10 md:pt-12 pb-24 xl:pb-12 flex flex-col md:flex-row md:justify-between gap-8">
        <div className="max-w-sm">
          <img src={logoCreme} alt="GueZ" className="h-10 w-auto mb-3" />
          <p className="text-[13.5px] leading-relaxed text-creme-rodape">{SITE.tagline}</p>
        </div>

        <nav aria-label="Rodapé" className="flex flex-col text-sm">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="inline-flex items-center min-h-11 md:min-h-8 text-creme-sobre-escuro no-underline hover:text-dourado">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col text-sm text-creme-rodape">
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 md:min-h-8 text-creme-rodape no-underline hover:text-dourado">
            @{SITE.instagram}
          </a>
          <a href={`mailto:${SITE.email}`} className="inline-flex items-center min-h-11 md:min-h-8 text-creme-rodape no-underline hover:text-dourado">
            {SITE.email}
          </a>
          <span className="inline-flex items-center min-h-11 md:min-h-8">{SITE.local}</span>
          <Link to="/privacidade" className="inline-flex items-center min-h-11 md:min-h-8 text-dourado no-underline hover:underline">
            Política de Privacidade
          </Link>
        </div>
      </div>
    </footer>
  )
}
