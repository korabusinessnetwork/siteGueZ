// Contas do recorte quadrado (mostrado em círculo). `recorte` = { zoom, x, y }, com
// x e y no centro do quadro, em pixels da foto. zoom 1 pega o maior quadrado possível.
export const ZOOM_MAXIMO = 4

export const ladoDoRecorte = (foto, zoom) => Math.min(foto.largura, foto.altura) / zoom

const entre = (valor, min, max) => Math.min(Math.max(valor, min), max)

// Mantém o quadro dentro da foto.
export function ajustar(foto, { zoom, x, y }) {
  const z = entre(zoom, 1, ZOOM_MAXIMO)
  const meio = ladoDoRecorte(foto, z) / 2
  return { zoom: z, x: entre(x, meio, foto.largura - meio), y: entre(y, meio, foto.altura - meio) }
}

// Começa no centro e no alto, onde o rosto costuma estar.
export const recorteInicial = (foto) => ajustar(foto, { zoom: 1, x: foto.largura / 2, y: foto.altura * 0.35 })
