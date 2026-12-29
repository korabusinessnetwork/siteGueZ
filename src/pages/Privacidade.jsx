import { SITE } from '../constants/site.js'

const linkCls = 'text-laranja-cta underline underline-offset-2'

// Cada afirmação daqui foi conferida no código e na documentação dos serviços (ver
// docs/11_SEGURANCA). Serviço, campo ou cookie novo no site muda este texto.
export default function Privacidade() {
  const email = <a href={`mailto:${SITE.email}`} className={linkCls}>{SITE.email}</a>
  return (
    <div className="mx-auto max-w-2xl px-4 md:px-8 py-10 md:py-14">
      <h1 className="font-display text-[26px] md:text-4xl leading-tight mb-6">Política de Privacidade</h1>

      <div className="flex flex-col gap-7 text-[15px] leading-relaxed text-marrom-2">
        <p>
          Esta página explica quais dados pessoais este site trata, para quê, com quem são compartilhados e como
          você pode pedir a exclusão. Ela segue a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).
        </p>

        <Secao titulo="Quem cuida dos seus dados">
          <p>
            A GueZ, agência de marketing e social media de Novo Hamburgo, no Rio Grande do Sul. A responsável pelos dados é
            Lucy Freitas Silva. Para qualquer assunto sobre os seus dados, escreva para {email}.
          </p>
        </Secao>

        <Secao titulo="O que você nos envia">
          <p>No formulário de contato, você informa:</p>
          <Lista
            itens={[
              'nome e e-mail, que são obrigatórios;',
              'WhatsApp e mensagem, se quiser;',
              'o tipo de projeto que procura.',
            ]}
          />
          <p>
            O formulário só é enviado se você marcar a caixa de consentimento. Por favor, não coloque na mensagem
            informações sensíveis, como dados de saúde ou documentos. O formulário não é voltado a menores de 18 anos.
          </p>
        </Secao>

        <Secao titulo="Para que usamos">
          <p>
            Para responder ao seu contato e conversar sobre um possível trabalho. Não vendemos os seus dados e não os
            usamos para publicidade.
          </p>
        </Secao>

        <Secao titulo="Por onde a sua mensagem passa">
          <Lista
            itens={[
              <>
                <b>Web3Forms:</b> recebe o formulário e o encaminha para nós. O serviço guarda uma cópia da mensagem, por
                até 3 anos no padrão dele, e pode registrar o endereço IP, o navegador, o horário e a página de origem do
                envio.
              </>,
              <>
                <b>Gmail, do Google:</b> é a nossa caixa de e-mail, onde a mensagem chega.
              </>,
            ]}
          />
          <p>
            Esses serviços podem tratar dados fora do Brasil. O Web3Forms informa que é uma empresa da Índia e que usa
            servidores nos Estados Unidos.
          </p>
          <p>Guardamos a sua mensagem por até 3 anos, ou até você pedir a exclusão, o que vier primeiro.</p>
        </Secao>

        <Secao titulo="O que acontece quando você só visita o site">
          <p>
            Não usamos cookies de publicidade nem ferramentas que acompanham a sua navegação, e o site não grava
            informações no seu aparelho para identificar você. Para as páginas abrirem, dois serviços recebem dados
            técnicos, como o endereço IP e o tipo de navegador:
          </p>
          <Lista
            itens={[
              <>
                <b>Cloudflare:</b> hospeda e protege o site, as fotos e os vídeos.
              </>,
              <>
                <b>Google Fonts:</b> fornece a letra usada nos textos.
              </>,
            ]}
          />
          <p>
            A área de administração, usada só pela nossa equipe, tem cookies de login. Eles não são usados nas páginas
            públicas.
          </p>
        </Secao>

        <Secao titulo="WhatsApp e Instagram">
          <p>
            Os botões de WhatsApp e Instagram levam para fora do site. A partir daí, valem as políticas de privacidade
            desses aplicativos. Se você nos chamar por lá, usamos o que nos contar só para conversar com você.
          </p>
        </Secao>

        <Secao titulo="Fotos e vídeos do portfólio">
          <p>
            O site mostra trabalhos que fizemos, e pessoas podem aparecer neles. Se você está em uma foto ou em um vídeo
            e quer que ele saia do site, escreva para {email} e diga qual é.
          </p>
        </Secao>

        <Secao titulo="Seus direitos">
          <p>A LGPD garante que você pode, a qualquer momento e sem custo:</p>
          <Lista
            itens={[
              'saber se temos dados seus e receber uma cópia;',
              'corrigir o que estiver errado ou desatualizado;',
              'pedir a exclusão dos seus dados;',
              'saber com quem eles foram compartilhados;',
              'pedir a transferência deles para outro serviço;',
              'retirar o consentimento que você deu.',
            ]}
          />
          <p>
            Para isso, escreva para {email}. Podemos pedir uma confirmação de que o pedido é seu. Ao excluir, apagamos a
            mensagem do nosso e-mail e do Web3Forms. Se achar que o seu pedido não foi bem atendido, você também pode
            procurar a Autoridade Nacional de Proteção de Dados (ANPD).
          </p>
        </Secao>

        <Secao titulo="Mudanças nesta política">
          <p>Se algo mudar na forma como tratamos os seus dados, atualizamos esta página e a data abaixo.</p>
        </Secao>

        <p className="text-[13px] text-marrom-label">Última atualização: 29 de dezembro de 2026.</p>
      </div>
    </div>
  )
}

function Secao({ titulo, children }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="font-display text-xl md:text-[22px] text-marrom">{titulo}</h2>
      {children}
    </section>
  )
}

function Lista({ itens }) {
  return (
    <ul className="m-0 pl-5 list-disc marker:text-laranja-cta flex flex-col gap-1.5">
      {itens.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}
