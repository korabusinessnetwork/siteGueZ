// Dados institucionais da GueZ. Fonte: memory/identity.md.
export const SITE = {
  nome: 'GueZ',
  wordmark: 'GueZ.',
  tagline: 'Marketing e mídias sociais boutique, de Novo Hamburgo para o mundo, com histórias contadas de verdade.',
  local: 'Novo Hamburgo / RS',
  // Vazios de propósito: a GueZ trabalha sob demanda. Preenchidos, aparecem na
  // Home e no Contato.
  horario: '', // ex.: 'Segunda a sexta, das 9h às 18h'
  atende: '', // ex.: 'Novo Hamburgo e Vale do Sinos'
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
const DESCRICAO_PADRAO =
  'Agência boutique de marketing e social media de Novo Hamburgo. Storytelling, redes sociais e cobertura de eventos em tempo real.'
const DESCRICOES = {
  '/servicos': 'Planos mensais de social media, cobertura de eventos em real time e trabalhos avulsos da GueZ, em Novo Hamburgo e Vale do Sinos.',
  '/portfolio': 'Cases da GueZ em real time, social media, foto e vídeo.',
  '/sobre': 'Conheça a Lucy e a Érica, a dupla por trás da GueZ, e como elas trabalham do briefing à entrega.',
  '/contato': 'Fale com a GueZ sobre a sua marca ou o seu evento.',
}

const TITULOS = {
  '/': TITULO_PADRAO,
  '/servicos': 'Serviços | GueZ',
  '/portfolio': 'Portfólio | GueZ',
  '/sobre': 'Sobre | GueZ',
  '/contato': 'Contato | GueZ',
  '/admin': 'Painel | GueZ',
  '/privacidade': 'Política de Privacidade | GueZ',
}

const semBarra = (pathname) => pathname.replace(/\/+$/, '') || '/'

export const descricaoDaRota = (pathname) => DESCRICOES[semBarra(pathname)] || DESCRICAO_PADRAO

// Título da aba por rota; aceita barra no final ('/sobre/').
export const tituloDaRota = (pathname) =>
  TITULOS[semBarra(pathname)] || 'Página não encontrada | GueZ'
