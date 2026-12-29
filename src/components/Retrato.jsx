import ImagePlaceholder from './ImagePlaceholder.jsx'

export default function Retrato({ pessoa, className = '' }) {
  if (!pessoa.foto) {
    return <ImagePlaceholder label={`Foto de ${pessoa.nome} em breve`} inicial={pessoa.inicial} circle className={className} />
  }
  return (
    <img
      src={pessoa.foto}
      alt={`Retrato de ${pessoa.nome}`}
      width="432"
      height="432"
      loading="lazy"
      className={`rounded-full object-cover border border-linha ${className}`}
    />
  )
}
