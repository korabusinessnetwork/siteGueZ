import capa from '../assets/capa.webp'

// Vídeo que vem no site e vale enquanto ninguém trocar pelo painel. `trecho` são 6 s
// sem áudio, leves para abrir com a página; `completo` entra ao ligar o som.
export const VIDEO_PADRAO = {
  trecho: '/videos/capa.mp4',
  completo: '/videos/capa-completa.mp4',
  capa,
  enquadro: 'object-[50%_12%]',
}

// `video` = { url, capa } do painel, ou null. Do painel vem um arquivo só.
export const fonteDoTopo = (video) =>
  video ? { trecho: video.url, completo: video.url, capa: video.capa, enquadro: 'object-[50%_25%]' } : VIDEO_PADRAO
