import Button from '../components/Button.jsx'

export default function NaoEncontrada() {
  return (
    <div className="mx-auto max-w-xl px-4 md:px-8 py-16 md:py-24">
      <h1 className="font-display text-[26px] md:text-[32px] lg:text-4xl leading-tight mb-2">
        Página não encontrada
      </h1>
      <p className="text-sm md:text-base text-marrom-2 mb-6">
        O endereço pode ter mudado ou estar incompleto.
      </p>
      <Button to="/">Voltar para o início</Button>
    </div>
  )
}
