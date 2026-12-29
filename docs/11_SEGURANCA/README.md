# 11 — SEGURANÇA · GueZ

> Plano de segurança do site: páginas estáticas, um formulário de contato e o
> painel do portfólio (ADR-007). Sem dado financeiro.

## Modelo de ameaças (proporcional ao risco)
Site estático em CDN tem superfície pequena. Riscos relevantes:
- **Vazamento de dados do formulário** (nome, e-mail, telefone) → mitigar com
  serviço de envio confiável + HTTPS + sem log público.
- **Spam / abuso do formulário** → honeypot + rate limit do provedor + (se
  preciso) captcha do próprio serviço. **Não** implementar captcha que exija
  resolver desafios de bot manualmente.
- **Chave do serviço de formulário exposta** → manter em env var, nunca no repo.

## Painel do portfólio
- Login no Cloudflare Access, com código por e-mail; nenhuma senha guardada no site.
- O Worker confere assinatura, emissor, público, validade e e-mail em toda chamada,
  e fecha tudo se faltar configuração.
- Alterações só da mesma origem; tipos de arquivo em lista fechada (sem SVG/HTML).

## Gestão de secrets
- Chaves/endpoints de serviço só em `import.meta.env.VITE_*` no ambiente do build.
- **Nunca** commitar `.env`. Versionar apenas `.env.example` (sem valores reais).
- Atenção: variáveis `VITE_*` vão para o bundle público — usar só chaves que
  podem ser públicas (form endpoints costumam ser). Nada sensível no front.

## LGPD — formulário de contato (obrigatório)
- **Consentimento explícito:** checkbox não pré-marcada no envio, com link para a
  Política de Privacidade.
- **Finalidade declarada:** "usamos seus dados apenas para responder este contato".
- **Minimização:** pedir só o necessário (nome, contato, mensagem).
- **Direito de exclusão:** canal para o titular pedir remoção (e-mail de contato).
- **Sem dado sensível** e **sem dado de menores**.
- Política de Privacidade publicada em `/privacidade`.
- **Base da política (conferido em 2026-12-29):** site público sem cookies, sem
  localStorage e sem analytics; hosts externos só `fonts.googleapis.com` e
  `fonts.gstatic.com`; formulário no Web3Forms, que guarda o envio por 1.095 dias por
  padrão (ajustável no painel deles, mínimo 7) com IP, navegador, horário e origem
  (docs.web3forms.com, FAQ). Mudou algum desses pontos, atualizar a página.
- **Decidido (2026-12-29):** responsável, Lucy Freitas Silva; sem CNPJ; contatos
  guardados por até 3 anos ou até o pedido de exclusão. A equipe apaga do e-mail o que
  passar do prazo e, a pedido, do e-mail e do Web3Forms.

## Multi-tenant / RLS
- **N/A** — single-tenant, sem banco de dados (ver ADR-002 e ADR-003).

## Checklist por release
- [ ] Nenhum secret hardcodado no código.
- [ ] `.env` fora do versionamento; `.env.example` atualizado.
- [x] HTTPS ativo (Cloudflare) e headers básicos de segurança (`public/_headers`).
- [ ] Formulário: consentimento LGPD presente e funcional.
- [ ] Política de Privacidade acessível e linkada no form e no footer.
- [ ] Validação de inputs do formulário antes do envio.

## Ligações
- `memory/restrictions.md` — restrição legal (LGPD) prioritária.
- `docs/05_FLUXOS/` — fluxo do formulário.
- `CLAUDE.md` — regras de segurança do código.
