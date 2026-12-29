import { useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaCheck } from 'react-icons/fa6'
import Atendimento from '../components/Atendimento.jsx'
import Button from '../components/Button.jsx'
import { SITE } from '../constants/site.js'
import { enviarContato } from '../lib/enviarContato.js'

const TIPOS = ['Plano mensal', 'Cobertura em real time', 'Trabalho avulso', 'Ainda não sei']
const inputCls =
  'w-full box-border px-3.5 py-3 rounded-sm border-[1.5px] border-linha bg-papel text-marrom text-base md:text-sm placeholder:text-marrom-label aria-[invalid=true]:border-laranja-cta'

const FORM_VAZIO = {
  nome: '',
  email: '',
  whatsapp: '',
  tipo: TIPOS[0],
  mensagem: '',
  consentimento: false,
  botcheck: false,
}

export default function Contato() {
  // Dados trazidos da Home ou de Serviços pelo estado da rota (nunca pela URL).
  const { state } = useLocation()
  const [form, setForm] = useState({ ...FORM_VAZIO, ...state })
  const formRef = useRef(null)
  const [erros, setErros] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  const set = (k) => (e) => {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [k]: valor }))
    setErros((er) => ({ ...er, [k]: undefined }))
  }

  const validar = () => {
    const er = {}
    if (!form.nome.trim()) er.nome = 'Informe seu nome'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) er.email = 'E-mail inválido'
    if (!form.consentimento) er.consentimento = 'Necessário para entrarmos em contato'
    setErros(er)
    const primeiro = Object.keys(er)[0]
    if (primeiro) formRef.current.elements[primeiro].focus()
    return !primeiro
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!validar()) return
    setStatus('sending')
    try {
      await enviarContato(form)
      setForm(FORM_VAZIO)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 md:px-8 py-10 md:py-12 lg:py-14">
      <h1 className="font-display text-[26px] md:text-[32px] lg:text-4xl leading-tight mb-2">
        Vamos contar essa história?
      </h1>
      <p className="text-sm md:text-base text-marrom-2">
        Conta pra gente sobre a sua marca e o seu evento, que a gente responde rapidinho.
      </p>

      {/* Canais diretos */}
      <div className="flex flex-col text-sm mt-4">
        <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 md:min-h-8 text-marrom no-underline hover:underline">
          <b className="text-laranja-cta">Instagram</b> @{SITE.instagram}
        </a>
        <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-1.5 min-h-11 md:min-h-8 text-marrom no-underline hover:underline">
          <b className="text-laranja-cta">E-mail</b> {SITE.email}
        </a>
        <div className="flex items-center gap-1.5 min-h-11 md:min-h-8">
          <b className="text-laranja-cta">Onde</b> {SITE.local}
        </div>
        <Atendimento />
      </div>

      {/* Formulário */}
      {status === 'success' ? (
        <div role="status" className="mt-6 p-6 rounded-md bg-papel border border-dourado-escuro">
          <h2 className="flex items-center gap-2.5 font-display text-[21px] mb-1.5">
            <FaCheck className="shrink-0 text-laranja-cta" size={16} aria-hidden="true" />
            Mensagem enviada!
          </h2>
          <p className="text-sm text-marrom-2 mb-4">Retornamos em breve.</p>
          <Button type="button" variant="outline" onClick={() => setStatus('idle')}>
            Enviar outra mensagem
          </Button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4 mt-6">
          <Field label="Nome" erro={erros.nome}>
            {(a) => <input {...a} name="nome" required autoComplete="name" className={inputCls} placeholder="Seu nome" value={form.nome} onChange={set('nome')} />}
          </Field>
          <Field label="E-mail" erro={erros.email}>
            {(a) => <input {...a} name="email" required type="email" autoComplete="email" className={inputCls} placeholder="voce@email.com" value={form.email} onChange={set('email')} />}
          </Field>
          <Field label="WhatsApp (opcional)">
            {(a) => <input {...a} name="whatsapp" type="tel" autoComplete="tel" className={inputCls} placeholder="(51) 9 9999-9999" value={form.whatsapp} onChange={set('whatsapp')} />}
          </Field>
          <Field label="Tipo de projeto">
            {(a) => (
              <select {...a} name="tipo" className={inputCls} value={form.tipo} onChange={set('tipo')}>
                {TIPOS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Mensagem (opcional)">
            {(a) => (
              <textarea
                {...a}
                name="mensagem"
                className={`${inputCls} resize-y`}
                rows={4}
                placeholder="Conta um pouco sobre sua marca ou evento"
                value={form.mensagem}
                onChange={set('mensagem')}
              />
            )}
          </Field>

          {/* Isca para robôs: pessoas não veem nem preenchem. */}
          <input type="checkbox" name="botcheck" checked={form.botcheck} onChange={set('botcheck')} className="hidden" tabIndex={-1} aria-hidden="true" />

          <div>
            <label className="flex gap-3 items-start py-1 text-[13px] text-marrom-2 leading-snug">
              <input
                type="checkbox"
                name="consentimento"
                required
                className="shrink-0 w-6 h-6"
                checked={form.consentimento}
                onChange={set('consentimento')}
                aria-invalid={Boolean(erros.consentimento)}
                aria-describedby={erros.consentimento ? 'erro-consentimento' : undefined}
              />
              <span>
                Concordo com o uso dos meus dados para contato, conforme a LGPD (ver{' '}
                <Link to="/privacidade" target="_blank" className="text-laranja-cta underline underline-offset-2">
                  Política de Privacidade
                </Link>
                ).
              </span>
            </label>
            {erros.consentimento && (
              <p id="erro-consentimento" className="text-[13px] text-laranja-cta mt-1">{erros.consentimento}</p>
            )}
          </div>

          {status === 'error' && (
            <div role="alert" className="px-4 py-3.5 rounded-md bg-erro-suave border border-laranja-cta text-marrom text-sm">
              Não conseguimos enviar sua mensagem. O que você escreveu continua aqui: tente de novo ou
              escreva para{' '}
              <a href={`mailto:${SITE.email}`} className="text-laranja-cta underline underline-offset-2">
                {SITE.email}
              </a>
              .
            </div>
          )}

          <Button type="submit" block disabled={status === 'sending'}>
            {status === 'sending' ? 'Enviando mensagem…' : status === 'error' ? 'Tentar de novo' : 'Enviar mensagem'}
          </Button>
        </form>
      )}
    </div>
  )
}

function Field({ label, erro, children }) {
  const id = useId()
  const erroId = `${id}-erro`
  return (
    <div>
      <label htmlFor={id} className="text-[13px] text-marrom-2 block mb-1.5">{label}</label>
      {children({ id, 'aria-invalid': Boolean(erro), 'aria-describedby': erro ? erroId : undefined })}
      {erro && <p id={erroId} className="text-[13px] text-laranja-cta mt-1">{erro}</p>}
    </div>
  )
}
