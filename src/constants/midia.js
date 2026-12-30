// Regras de mídia do portfólio, usadas pelo painel e pelo Worker (ADR-007).
export const TIPOS_ACEITOS = {
  'image/jpeg': 'foto',
  'image/png': 'foto',
  'image/webp': 'foto',
  'image/avif': 'foto',
  'video/mp4': 'video',
  'video/webm': 'video',
}
export const CATEGORIAS = ['realtime', 'social', 'foto', 'video']
export const MAX_TITULO = 80
export const MAX_ARQUIVO = 95 * 1000 * 1000 // o Cloudflare grátis recusa acima de 100 MB
export const MAX_POR_CARD = 20 // fotos e vídeos no carrossel de um card
export const MAX_CAPA = 600 * 1000
export const MAX_TOTAL = 9 * 1000 * 1000 * 1000 // abaixo dos 10 GB grátis do R2

export const PESSOAS = ['lucy', 'erica'] // fotos da dupla
export const MAX_RETRATO = 600 * 1000

// Para o seletor de arquivos. O iPhone grava em MOV, e alguns aparelhos só dão a extensão.
export const ESCOLHA_VIDEO = ['video/mp4', 'video/quicktime', '.mp4', '.mov', '.m4v']
export const MAX_TOPO = 100 * 1024 * 1024 // o máximo por envio no Cloudflare grátis, medido em 2026-12-29
export const MAX_CONVERSAO = 500 * 1000 * 1000 // antes de converter; o convertido fica bem menor
export const TOPO_PESADO = 30 * 1000 * 1000 // daqui para cima o painel avisa que demora no 4G

export const SEM_SOM = 'O vídeo ficou sem som, porque este aparelho não conseguiu converter o áudio. Para manter o som, envie por outro aparelho ou exporte em H.264.'

export const TOTAL_VAGAS = 4 // espaços da página inicial

// Espaço da página inicial: 1 a 4, null para avulso, undefined se inválido.
export function lerVaga(valor) {
  if (valor === null || valor === undefined || valor === '') return null
  const n = Number(valor)
  return Number.isInteger(n) && n >= 1 && n <= TOTAL_VAGAS ? n : undefined
}

export function erroDoNome(nome) {
  if (typeof nome !== 'string' || !nome.trim()) return 'Informe um nome.'
  if (nome.trim().length > MAX_TITULO) return `Use um nome de até ${MAX_TITULO} caracteres.`
  return null
}

// Devolve a mensagem de erro, ou null se os dados servem.
export function erroDosDados({ titulo, categoria, vaga }) {
  const nome = erroDoNome(titulo)
  if (nome) return nome
  if (!CATEGORIAS.includes(categoria)) return 'Escolha uma categoria.'
  if (vaga === undefined) return 'Escolha onde ele aparece.'
  return null
}

// Pelo tipo ou, quando o aparelho não informa, pela extensão.
export const pareceVideo = ({ type, name = '' }) =>
  type ? type.startsWith('video/') : /\.(mp4|mov|m4v|webm)$/i.test(name)

export function erroDoArquivo({ type, size }) {
  if (!Object.hasOwn(TIPOS_ACEITOS, type)) return 'Formato não aceito. Use JPG, PNG, WebP, AVIF, MP4 ou WebM.'
  if (!(size > 0)) return 'O arquivo está vazio.'
  if (size > MAX_ARQUIVO) return 'O arquivo passa de 95 MB. Exporte uma versão mais leve.'
  return null
}
