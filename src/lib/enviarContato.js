// Camada de serviço: único ponto que fala com o provedor de formulário (ADR-003).
// Trocar de provedor mexe SÓ aqui, nunca no componente.
//
// Provedor: Web3Forms. A mensagem chega no e-mail que gerou a chave, por isso a
// chave deve ser criada com o e-mail da GueZ. Ela é pública por natureza.
//
// Sem VITE_WEB3FORMS_KEY: em dev simula sucesso; no site publicado falha, para o
// visitante nunca ver "enviada" numa mensagem que se perdeu.

const CHAVE = import.meta.env.VITE_WEB3FORMS_KEY

export async function enviarContato(dados) {
  if (!CHAVE) {
    if (!import.meta.env.DEV) throw new Error('Formulário sem provedor configurado')
    console.warn('[enviarContato] VITE_WEB3FORMS_KEY não configurada, simulando envio.')
    await new Promise((r) => setTimeout(r, 900))
    return { ok: true, simulado: true }
  }

  const resp = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: CHAVE,
      subject: `Novo contato pelo site: ${dados.tipo}`,
      from_name: 'Site GueZ',
      botcheck: dados.botcheck,
      name: dados.nome,
      email: dados.email,
      WhatsApp: dados.whatsapp || 'não informado',
      'Tipo de projeto': dados.tipo,
      message: dados.mensagem || '(sem mensagem)',
      'Consentimento LGPD': 'sim',
    }),
  })

  const corpo = await resp.json().catch(() => null)
  if (!resp.ok || !corpo?.success) throw new Error(`Falha no envio (${resp.status})`)
  return { ok: true }
}
