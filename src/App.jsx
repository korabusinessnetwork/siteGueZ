import { Suspense, lazy, useLayoutEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import TelaCarregando from './components/TelaCarregando.jsx'
import { comTransicao } from './lib/transicao.js'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Servicos from './pages/Servicos.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Sobre from './pages/Sobre.jsx'
import Contato from './pages/Contato.jsx'
import Privacidade from './pages/Privacidade.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

// Só baixa o painel quem abre /admin.
const Admin = lazy(() => import('./pages/Admin.jsx'))

const DURACAO_LOADING = 2000 // ms entre uma página e outra

export default function App() {
  const atual = useLocation()
  const [exibida, setExibida] = useState(atual)
  const [carregando, setCarregando] = useState(false)

  // Troca de página: a nova já monta por baixo do loading, para ir carregando.
  useLayoutEffect(() => {
    if (atual.pathname === exibida.pathname) {
      setCarregando(false) // foi e voltou antes de a troca começar
      return
    }
    let cancelada = false
    comTransicao(() => {
      if (cancelada) return
      setExibida(atual)
      setCarregando(true)
    })
    const fim = setTimeout(() => comTransicao(() => setCarregando(false)), DURACAO_LOADING)
    return () => {
      cancelada = true
      clearTimeout(fim)
    }
  }, [atual.pathname])

  // Mesma página com outro estado: sem loading.
  useLayoutEffect(() => {
    if (atual !== exibida && atual.pathname === exibida.pathname) setExibida(atual)
  }, [atual])

  return (
    <>
      <div inert={carregando ? '' : undefined}>
        <Routes location={exibida}>
          <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/servicos" element={<Servicos />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/contato" element={<Contato />} />
            <Route path="/privacidade" element={<Privacidade />} />
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </div>
      {carregando && <TelaCarregando duracao={DURACAO_LOADING} />}
    </>
  )
}
