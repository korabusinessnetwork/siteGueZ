import { useState } from 'react'
import { FaArrowRight } from 'react-icons/fa6'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import ImagePlaceholder from '../components/ImagePlaceholder.jsx'
import CardPortfolio from '../components/CardPortfolio.jsx'
import MidiaModal from '../components/MidiaModal.jsx'
import { SERVICOS_RESUMO, REAL_TIME_PASSOS } from '../constants/servicos.js'
import { MAX_DESTAQUES } from '../constants/portfolio.js'
import { DEPOIMENTOS } from '../constants/depoimentos.js'
import { usePortfolio } from '../hooks/usePortfolio.js'

const container = 'mx-auto max-w-6xl px-4 md:px-8 lg:px-8'

export default function Home() {
  const [midiaAtiva, setMidiaAtiva] = useState(null) // { kind, src, titulo } | null
  const [nome, setNome] = useState('')
  const [canal, setCanal] = useState('')
  const navigate = useNavigate()
  const destaques = usePortfolio().filter((i) => i.destaque).slice(0, MAX_DESTAQUES)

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
      {/* HERO — mobile + tablet (imagem com overlay) */}
      <section className="lg:hidden relative h-[460px] md:h-[420px]">
        <ImagePlaceholder
          label="Imagem de capa em breve"
          bordered={false}
          rounded="rounded-none"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-marrom via-marrom/80 to-marrom/30" />
        <div className="absolute inset-x-0 bottom-0 p-5 md:px-10 md:py-9 md:max-w-[520px]">
          <h1 className="font-display text-[28px] md:text-[34px] leading-tight md:leading-[1.16] text-creme mb-2.5 md:mb-3.5">
            Toda marca tem uma história que merece ser contada de verdade
          </h1>
          <p className="text-sm md:text-[14.5px] leading-snug md:leading-relaxed text-creme-sobre-escuro mb-4 md:mb-5">
            Agência boutique de marketing e social media, com cobertura de eventos em tempo real.
            Novo Hamburgo e Vale do Sinos.
          </p>
          <div className="flex flex-wrap gap-2.5 md:gap-3">
            <Button to="/contato">Fale com a gente</Button>
            <Button to="/servicos" variant="outlineLight">Ver serviços</Button>
          </div>
        </div>
      </section>

      {/* HERO — desktop (split) */}
      <section className="hidden lg:grid grid-cols-2 items-stretch">
        <div className="pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pr-14 py-20 flex flex-col justify-center">
          <h1 className="font-display text-[52px] leading-[1.12] mb-5">
            Toda marca tem uma história que merece ser contada de verdade
          </h1>
          <p className="text-[17px] leading-relaxed text-marrom-2 mb-8 max-w-[460px]">
            Agência boutique de marketing e social media, com cobertura de eventos em tempo real.
            Novo Hamburgo e Vale do Sinos.
          </p>
          <div className="flex gap-3.5">
            <Button to="/contato" size="lg">Fale com a gente</Button>
            <Button to="/servicos" variant="outline" size="lg">Ver serviços</Button>
          </div>
        </div>
        <ImagePlaceholder
          label="Imagem de capa em breve"
          bordered={false}
          rounded="rounded-none"
          className="min-h-[520px]"
        />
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
          {[
            { nome: 'Lucy Freitas', papel: 'Storymaker', inicial: 'L' },
            { nome: 'Érica Schmidt', papel: 'Marketing & fotografia', inicial: 'É' },
          ].map((p) => (
            <div key={p.nome} className="text-center flex-1">
              <ImagePlaceholder
                label={`Foto de ${p.nome} em breve`}
                inicial={p.inicial}
                circle
                className="w-[76px] h-[76px] md:w-[100px] md:h-[100px] lg:w-[140px] lg:h-[140px] mx-auto"
              />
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

      {/* PORTFÓLIO DESTAQUE */}
      <section className={`${container} pb-10 md:pb-12 lg:pb-16`}>
        <h2 className="font-display text-[21px] md:text-[26px] lg:text-[30px] leading-snug mb-3 md:mb-5">Cases em destaque</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 lg:gap-5">
          {destaques.map((item) => (
            <CardPortfolio key={item.id} item={item} onAbrir={setMidiaAtiva} altura="h-[120px] md:h-[140px] lg:h-[180px]" />
          ))}
        </div>
        <Link to="/portfolio" className="inline-flex items-center gap-2 min-h-11 mt-2 md:mt-4 text-sm md:text-[14.5px] font-semibold text-laranja-cta no-underline hover:underline">
          Ver portfólio completo <FaArrowRight size={12} aria-hidden="true" />
        </Link>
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

      {midiaAtiva && (
        <MidiaModal
          kind={midiaAtiva.kind}
          src={midiaAtiva.src}
          titulo={midiaAtiva.titulo}
          onClose={() => setMidiaAtiva(null)}
        />
      )}
    </>
  )
}
