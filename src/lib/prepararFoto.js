// Deixa a foto leve antes de subir: no máximo 2000 px no lado maior.
const LADO_MAXIMO = 2000
const QUALIDADE = 0.82

const paraBlob = (tela, tipo) => new Promise((resolve) => tela.toBlob(resolve, tipo, QUALIDADE))

// Já respeita a rotação da câmera.
export async function abrirFoto(arquivo) {
  try {
    return await createImageBitmap(arquivo)
  } catch {
    throw new Error('Não consegui abrir esta foto. Tente salvar como JPG e escolher de novo.')
  }
}

// WebP, ou JPEG no Safari antigo, que não gera WebP.
async function comprimir(tela) {
  const webp = await paraBlob(tela, 'image/webp')
  return webp?.type === 'image/webp' ? webp : paraBlob(tela, 'image/jpeg')
}

// Devolve o arquivo reduzido, ou o original se reduzir não ajudar.
export async function reduzirFoto(arquivo) {
  const imagem = await abrirFoto(arquivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()

  const blob = await comprimir(tela)
  // JPEG não tem transparência, então nesse caso o PNG fica como está.
  const perdeFundo = arquivo.type === 'image/png' && blob?.type === 'image/jpeg'
  if (!blob || perdeFundo || blob.size >= arquivo.size) return arquivo
  return new File([blob], arquivo.name, { type: blob.type })
}

const LADO_RETRATO = 640

// Quadrado com o rosto, no enquadramento escolhido (ver recorte.js).
export async function recortarRetrato(imagem, { x, y }, lado) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = Math.round(Math.min(LADO_RETRATO, lado))
  const ctx = tela.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(imagem, x - lado / 2, y - lado / 2, lado, lado, 0, 0, tela.width, tela.height)
  const blob = await comprimir(tela)
  if (!blob) throw new Error('Não consegui preparar a foto. Tente outra.')
  return blob
}

export const emTamanho = (bytes) =>
  bytes >= 1e6
    ? `${(bytes / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
    : `${Math.max(1, Math.round(bytes / 1e3))} KB`
