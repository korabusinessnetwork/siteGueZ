// Lê a estrutura de um MP4 ou MOV: uma sequência de caixas, cada uma com tamanho e nome.
// O índice (moov) pode estar em qualquer ponto; dentro dele, `stsd` diz o codec da faixa.
const MAX_INDICE = 64 * 1000 * 1000
const CAMINHO = ['trak', 'mdia', 'minf', 'stbl']

const nomeEm = (dv, pos) => String.fromCharCode(dv.getUint8(pos), dv.getUint8(pos + 1), dv.getUint8(pos + 2), dv.getUint8(pos + 3))

const ler = async (arquivo, inicio, fim) => new DataView(await arquivo.slice(inicio, fim).arrayBuffer())

// Tamanho e nome da caixa em `pos`, ou null se ali não houver uma caixa válida.
function lerCaixa(dv, pos, resto) {
  if (dv.byteLength - pos < 8) return null
  let tamanho = dv.getUint32(pos)
  let cabeca = 8
  if (tamanho === 1 && dv.byteLength - pos >= 16) {
    tamanho = Number(dv.getBigUint64(pos + 8))
    cabeca = 16
  } else if (tamanho === 0) tamanho = resto // vai até o fim do arquivo
  return tamanho >= cabeca ? { nome: nomeEm(dv, pos + 4), tamanho, cabeca } : null
}

function caixasDe(dv, inicio, fim) {
  const caixas = []
  for (let pos = inicio; pos + 8 <= fim; ) {
    const c = lerCaixa(dv, pos, fim - pos)
    if (!c || pos + c.tamanho > fim) break
    caixas.push({ nome: c.nome, inicio: pos + c.cabeca, fim: pos + c.tamanho })
    pos += c.tamanho
  }
  return caixas
}

function codecDaFaixa(dv, trak) {
  let dentro = [trak]
  let ehVideo = false
  for (const nome of CAMINHO.slice(1)) {
    dentro = dentro.flatMap((c) => caixasDe(dv, c.inicio, c.fim))
    if (nome === 'minf') ehVideo = dentro.some((c) => c.nome === 'hdlr' && c.fim - c.inicio >= 12 && nomeEm(dv, c.inicio + 8) === 'vide')
    dentro = dentro.filter((c) => c.nome === nome)
  }
  const stsd = dentro.flatMap((c) => caixasDe(dv, c.inicio, c.fim)).find((c) => c.nome === 'stsd')
  return ehVideo && stsd && stsd.fim - stsd.inicio >= 16 ? nomeEm(dv, stsd.inicio + 12) : null
}

// { ehMp4, codec }: `codec` é o nome técnico da faixa de vídeo (avc1, hvc1…), ou null se
// o arquivo está incompleto ou não tem vídeo.
export async function lerMp4(arquivo) {
  let ehMp4 = false
  for (let pos = 0; pos + 8 <= arquivo.size; ) {
    const c = lerCaixa(await ler(arquivo, pos, pos + 16), 0, arquivo.size - pos)
    if (!c) break
    if (pos === 0) ehMp4 = ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(c.nome)
    if (!ehMp4) break
    if (c.nome === 'moov') {
      if (c.tamanho > MAX_INDICE || pos + c.tamanho > arquivo.size) break
      const dv = await ler(arquivo, pos + c.cabeca, pos + c.tamanho)
      const faixas = caixasDe(dv, 0, dv.byteLength).filter((f) => f.nome === 'trak')
      return { ehMp4, codec: faixas.map((f) => codecDaFaixa(dv, f)).find(Boolean) ?? null }
    }
    pos += c.tamanho
  }
  return { ehMp4, codec: null }
}
