// Dados institucionais da GueZ. Fonte: memory/identity.md.
export const SITE = {
  nome: 'GueZ',
  wordmark: 'GueZ.',
  tagline: 'Marketing e mídias sociais boutique, de Novo Hamburgo para o mundo, com histórias contadas de verdade.',
  local: 'Novo Hamburgo / RS',
  email: 'guezagenciamkt@gmail.com',
  instagram: 'guez.com.br',
  instagramUrl: 'https://instagram.com/guez.com.br',
  // Pode ser trocado no build por VITE_WHATSAPP.
  whatsapp: import.meta.env.VITE_WHATSAPP || '5551985908910',
}

export const whatsappUrl = (msg) =>
  `https://wa.me/${SITE.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`

export const NAV = [
  { to: '/servicos', label: 'Serviços' },
  { to: '/portfolio', label: 'Portfólio' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contato', label: 'Contato' },
]

const TITULO_PADRAO = 'GueZ | Marketing e Social Media, Novo Hamburgo/RS'
const TITULOS = {
  '/': TITULO_PADRAO,
  '/servicos': 'Serviços | GueZ',
  '/portfolio': 'Portfólio | GueZ',
  '/sobre': 'Sobre | GueZ',
  '/contato': 'Contato | GueZ',
  '/admin': 'Painel | GueZ',
  '/privacidade': 'Política de Privacidade | GueZ',
}

// Título da aba por rota; aceita barra no final ('/sobre/').
export const tituloDaRota = (pathname) =>
  TITULOS[pathname.replace(/\/+$/, '') || '/'] || 'Página não encontrada | GueZ'
