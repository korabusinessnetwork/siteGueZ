// Deixa a foto leve antes de subir: no máximo 2000 px no lado maior.
const LADO_MAXIMO = 2000
const QUALIDADE = 0.82

const paraBlob = (tela, tipo) => new Promise((resolve) => tela.toBlob(resolve, tipo, QUALIDADE))

// Devolve o arquivo reduzido, ou o original se reduzir não ajudar.
export async function reduzirFoto(arquivo) {
  let imagem
  try {
    imagem = await createImageBitmap(arquivo) // já respeita a rotação da câmera
  } catch {
    throw new Error('Não consegui abrir esta foto. Tente salvar como JPG e escolher de novo.')
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()

  let blob = await paraBlob(tela, 'image/webp')
  // Safari antigo não gera WebP. JPEG não tem transparência, então PNG fica como está.
  if (blob?.type !== 'image/webp') blob = arquivo.type === 'image/png' ? null : await paraBlob(tela, 'image/jpeg')
  if (!blob || blob.size >= arquivo.size) return arquivo
  return new File([blob], arquivo.name, { type: blob.type })
}

export const emTamanho = (bytes) =>
  bytes >= 1e6
    ? `${(bytes / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
    : `${Math.max(1, Math.round(bytes / 1e3))} KB`
