import { useState } from 'react'
import { FaArrowRight, FaInstagram } from 'react-icons/fa6'
import { Link, useNavigate } from 'react-router-dom'
import Atendimento from '../components/Atendimento.jsx'
import Button from '../components/Button.jsx'
import HeroVideo from '../components/HeroVideo.jsx'
import Retrato from '../components/Retrato.jsx'
import GaleriaPortfolio from '../components/GaleriaPortfolio.jsx'
import { VIDEO_PADRAO } from '../constants/topo.js'
import { useDupla } from '../hooks/useDupla.js'
import { useVideoTopo } from '../hooks/useVideoTopo.js'
import { SITE } from '../constants/site.js'
import { SERVICOS_RESUMO, REAL_TIME_PASSOS } from '../constants/servicos.js'
import { DEPOIMENTOS } from '../constants/depoimentos.js'
import { usePortfolio } from '../hooks/usePortfolio.js'

const linkCls =
  'inline-flex items-center gap-2 min-h-11 text-sm md:text-[14.5px] font-semibold text-laranja-cta no-underline hover:underline'
const container = 'mx-auto max-w-6xl px-4 md:px-8 lg:px-8'

const topoCls = 'w-full aspect-[4/5] md:aspect-[9/16] md:max-h-[600px] md:w-auto md:max-w-full md:justify-self-center'

export default function Home() {
  const dupla = useDupla()
  const { fonte, usarPadrao } = useVideoTopo()
  const [nome, setNome] = useState('')
  const [canal, setCanal] = useState('')
  const navigate = useNavigate()
  const destaques = usePortfolio().filter((i) => i.vaga)

  // Leva o que já foi digitado para /contato pelo estado da rota (nunca pela URL).
  const continuarContato = (e) => {
    e.preventDefault()
    const c = canal.trim()
    navigate('/contato', {
      state: { nome: nome.trim(), ...(c.includes('@') ? { email: c } : { whatsapp: c }) },
    })
  }

  return (
    <>
      {/* HERO */}
      <section className={`${container} pt-7 pb-10 md:py-12 lg:py-14 grid gap-7 md:grid-cols-[1.25fr_1fr] md:gap-10 lg:gap-16 md:items-center`}>
        <div>
          <h1 className="font-display text-[30px] md:text-[38px] lg:text-[52px] leading-[1.14] mb-3 lg:mb-5">
            Toda marca tem uma história que merece ser contada de verdade
          </h1>
          <p className="text-[15px] lg:text-[17px] leading-relaxed text-marrom-2 mb-5 lg:mb-8 max-w-[460px]">
            Agência boutique de marketing e social media, com cobertura de eventos em tempo real.
            Novo Hamburgo e Vale do Sinos.
          </p>
          <div className="flex flex-wrap gap-2.5 md:gap-3.5">
            <Button to="/contato">Fale com a gente</Button>
            <Button to="/servicos" variant="outline">Ver serviços</Button>
          </div>
        </div>
        {fonte ? (
          <HeroVideo key={fonte.trecho} fonte={fonte} onFalha={fonte === VIDEO_PADRAO ? undefined : usarPadrao} className={topoCls} />
        ) : (
          <div aria-hidden="true" className={`rounded-lg bg-marrom ${topoCls}`} />
        )}
      </section>

      {/* CASES */}
      <section className={`${container} pb-4 md:pb-6`}>
        <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-3 md:mb-5">Cases em destaque</h2>
        <GaleriaPortfolio modo="cases" rotulo="Cases em destaque" itens={destaques} />
        <div className="flex flex-wrap items-center gap-x-7">
          <Link to="/portfolio" className={linkCls}>
            Ver portfólio completo <FaArrowRight size={12} aria-hidden="true" />
          </Link>
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
            <FaInstagram size={17} aria-hidden="true" /> {`@${SITE.instagram} no Instagram`}
          </a>
        </div>
      </section>

      {/* QUEM É */}
      <section className={`${container} py-10 md:py-12 lg:py-16 md:grid md:grid-cols-[1.3fr_1fr] lg:grid-cols-2 md:gap-10 lg:gap-14 md:items-center`}>
        <div>
          <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-4 md:mb-5">
            Somos a Lucy e a Érica: storytelling, marketing e fotografia, de perto e com alma.
          </h2>
          <p className="hidden md:block text-[14.5px] lg:text-[15px] leading-relaxed text-marrom-2 max-w-[480px]">
            Trabalho autoral e de baixa escala, em que cada marca que atendemos recebe atenção de
            verdade, do roteiro à entrega.
          </p>
        </div>
        <div className="flex gap-4 md:gap-5 lg:gap-6 mt-2 md:mt-0">
          {dupla.map((p) => (
            <div key={p.nome} className="text-center flex-1">
              <Retrato pessoa={p} className="w-[76px] h-[76px] md:w-[100px] md:h-[100px] lg:w-[140px] lg:h-[140px] mx-auto" />
              <div className="text-[13px] md:text-[14px] lg:text-[15px] font-semibold mt-2 md:mt-3">{p.nome}</div>
              <div className="text-[13px] text-marrom-label">{p.papel}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVIÇOS RESUMO */}
      <section className={`${container} pb-10 md:pb-12 lg:pb-16`}>
        <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-3 md:mb-5">Serviços</h2>
        <div className="grid gap-3 md:grid-cols-3 md:gap-[18px] lg:gap-6">
          {SERVICOS_RESUMO.map((c) => (
            <div
              key={c.titulo}
              className={
                c.destaque
                  ? 'bg-marrom text-creme rounded-md md:rounded-lg p-[18px] md:p-6 lg:p-8'
                  : 'bg-papel border border-linha rounded-md md:rounded-lg p-[18px] md:p-6 lg:p-8'
              }
            >
              <h3 className="font-display text-lg md:text-[19px] lg:text-[22px] mb-1 md:mb-2.5">{c.titulo}</h3>
              <div className={`text-sm md:text-[14.5px] md:leading-relaxed ${c.destaque ? 'text-creme-sobre-escuro' : 'text-marrom-2'}`}>
                {c.texto}
              </div>
            </div>
          ))}
        </div>
        <Link to="/servicos" className="inline-flex items-center gap-2 min-h-11 mt-2 md:mt-4 text-sm md:text-[14.5px] font-semibold text-laranja-cta no-underline hover:underline">
          Ver todos os serviços <FaArrowRight size={12} aria-hidden="true" />
        </Link>
      </section>

      {/* DIFERENCIAL REAL TIME */}
      <section className={`${container} pb-10 md:pb-12 lg:pb-16`}>
        <div className="bg-creme-escuro rounded-lg p-[22px] md:p-8 lg:p-12">
          <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-3.5 md:mb-6">
            Como funciona o real time
          </h2>
          <ol className="list-none p-0 m-0 grid gap-3 md:grid-cols-3 md:gap-[18px] lg:gap-8">
            {REAL_TIME_PASSOS.map((p, i) => (
              <li key={i} className="flex gap-3 items-start">
                <div className="shrink-0 grid place-items-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-laranja-cta text-papel text-xs md:text-sm font-bold">
                  {i + 1}
                </div>
                <div className="text-sm md:text-[14.5px] pt-0.5 md:pt-1">{p}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DEPOIMENTOS */}
      <section className={`${container} pb-10 md:pb-12 lg:pb-16`}>
        <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-3 md:mb-5">Quem já contou a história com a gente</h2>
        <div className="grid gap-3 md:grid-cols-2 md:gap-[18px] lg:gap-6">
          {DEPOIMENTOS.map((d, i) => (
            <div key={i} className="bg-papel border border-linha rounded-md md:rounded-lg p-[18px] md:p-[22px] lg:p-7">
              <p className="font-display italic text-[14.5px] md:text-[15.5px] lg:text-[18px] leading-normal md:leading-[1.5] mb-2.5 md:mb-3">
                “{d.texto}”
              </p>
              <div className="text-xs md:text-[13px] text-marrom-label">{d.autor}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className={`${container} pb-12 md:pb-12 lg:pb-20`}>
        <div className="bg-marrom text-creme rounded-lg p-6 md:p-9 lg:p-14 md:grid md:grid-cols-2 lg:grid-cols-[2fr_3fr] md:gap-8 lg:gap-12 md:items-center">
          <div>
            <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] mb-2 md:mb-3">Bora contar essa história?</h2>
            <p className="text-sm md:text-[15px] text-creme-sobre-escuro mb-4 md:mb-0">
              Deixa seu contato que a gente te chama em até 1 dia útil.
            </p>
            <Atendimento className="text-creme-sobre-escuro mb-4 md:mb-0 md:mt-3" />
          </div>
          <form onSubmit={continuarContato} className="flex flex-col lg:flex-row gap-2.5 lg:gap-3">
            <input
              name="nome"
              autoComplete="name"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              aria-label="Seu nome"
              className="lg:flex-1 min-w-0 rounded-sm px-3.5 py-3 bg-creme text-marrom placeholder:text-marrom-label border-0 text-base md:text-sm"
            />
            <input
              name="canal"
              value={canal}
              onChange={(e) => setCanal(e.target.value)}
              placeholder="WhatsApp ou e-mail"
              aria-label="WhatsApp ou e-mail"
              className="lg:flex-1 min-w-0 rounded-sm px-3.5 py-3 bg-creme text-marrom placeholder:text-marrom-label border-0 text-base md:text-sm"
            />
            <Button type="submit" variant="gold" className="whitespace-nowrap">
              Continuar
            </Button>
          </form>
        </div>
      </section>
    </>
  )
}
