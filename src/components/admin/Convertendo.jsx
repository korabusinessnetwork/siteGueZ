import Button from '../Button.jsx'
import Barra from './Barra.jsx'

// Andamento da conversão do vídeo, que acontece no próprio aparelho.
export default function Convertendo({ progresso, titulo = 'Convertendo o vídeo', onCancelar }) {
  return (
    <div className="w-full flex flex-col gap-2">
      <p className="text-sm font-semibold">{`${titulo}, ${progresso}%`}</p>
      <Barra valor={progresso} rotulo="Conversão do vídeo" />
      <p className="text-[13px] text-marrom-2">Deixe esta página aberta e a tela acesa.</p>
      <Button type="button" size="sm" block variant="outline" onClick={onCancelar}>Cancelar</Button>
    </div>
  )
}
