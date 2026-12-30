// Foto ou capa do vídeo, preenchendo o card.
export default function ImagemDoCard({ midia, className = '' }) {
  const cls = `block w-full object-cover bg-creme-escuro ${className}`
  const imagem = midia.kind === 'foto' ? midia.src : midia.capa
  if (imagem) return <img src={imagem} alt="" loading="lazy" className={cls} />
  if (midia.kind !== 'file') return <span className={cls} />
  // Vídeo ainda sem capa: #t=0.1 faz o navegador mostrar o primeiro quadro.
  return <video src={`${midia.src}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className={cls} />
}
