import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { descricaoDaRota, tituloDaRota } from '../constants/site.js'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = tituloDaRota(pathname)
    document.querySelector('meta[name="description"]')?.setAttribute('content', descricaoDaRota(pathname))
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-papel focus:text-marrom focus:px-4 focus:py-3 focus:rounded-sm"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
