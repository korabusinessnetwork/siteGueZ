# 09 — BACKLOG · GueZ

> MVP, fases e pendências do site. Nada zumbi: item vivo ou marcado.

## MVP (v1) — escopo de lançamento
Objetivo: um site institucional + portfólio que gera contato. Status:

- [x] Home long-scroll completa (todas as seções de `03_REGRAS_DE_NEGOCIO/`).
- [x] Página Serviços (planos + real time + avulsos).
- [x] Página Portfólio (grid filtrável + lightbox de vídeo por embed; falta só
      colar as URLs reais em `src/constants/portfolio.js`).
- [x] Página Sobre (a dupla + processo).
- [x] Página Contato (formulário validado + máquina de estados + WhatsApp + LGPD).
- [x] Política de Privacidade.
- [x] Header fixo + footer + WhatsApp flutuante.
- [x] Responsivo mobile-first (build React + Vite + Tailwind com os tokens do design).
- [x] Painel do portfólio ativado (ADR-007).
- [x] Painel com Página inicial e Avulsos publicado (2026-12-29). A tabela
      `midias_copia_20261229` no D1 guarda os dados de antes; apagar quando não precisar mais.
- [x] Nomes dos espaços no cartão e Home nova publicados (2026-12-29, migration 0004).
      Cópia dos dados de antes em `midias_copia_20261229b`.
- [x] Horário e cidades ficam fora do site: a GueZ trabalha sob demanda.
- [x] Fotos da dupla no painel (migration 0005), no ar desde 2026-12-29.
- [x] Política de Privacidade final, com os ajustes aprovados em 2026-12-29.
- [x] Vídeo do topo no painel (migration 0006), no ar desde 2026-12-29.
- [x] Correção da recusa de MP4 bom no painel, no ar desde 2026-12-29.
- [x] Conversão de H.265 no painel, no ar desde 2026-12-29.
- [ ] Testar a conversão de H.265 em iPhone e Android de verdade.
- [ ] Publicar: carrossel nos cards (migration 0007). Pronto na branch.
- [ ] Painel, próximos: várias fotos por envio, lixeira, escolher capa do vídeo, editar
      depoimentos, várias fotos por case.
- [x] Título e descrição por página, prévia de link (OG) única para o site, robots e sitemap.
      Com domínio próprio, trocar o endereço em `index.html`, `robots.txt` e `sitemap.xml`.
- [x] Deploy no Cloudflare (ADR-006).

> Build feito com **placeholders** de imagem/vídeo e formulário **sem provedor**
> (simula em dev; no site publicado mostra erro e oferece o e-mail). Trocar por assets/endpoint reais conforme pendências abaixo.

## Fora da v1 (nice to have / depois)
- Blog / SEO de conteúdo.
- Área do cliente / entrega de projetos (exigiria backend — ver ADR-003).
- Multi-idioma.
- CMS para o portfólio (v1 usa dados em `src/constants/`).
- Animações avançadas.

## Roadmap por fase
1. **Fundação** ✅ (scaffold — estrutura e docs).
2. **Design System** ✅ (handoff recebido — tokens em `02_DESIGN_SYSTEM/`, ADR-005).
3. **Conteúdo real + assets** — logo vetorial, fotos/vídeos, preços dos planos,
   WhatsApp real (ver pendências abaixo).
4. **Build front-end** — inicializar Vite/React + Tailwind (tokens do design
   system) e recriar as páginas conforme `03_REGRAS_DE_NEGOCIO/` e os mockups.
5. **Deploy** — Cloudflare + domínio + analytics.
6. **Pós-launch** — SEO local (Novo Hamburgo), ajustes por métrica (contatos/mês).

## Pendências de assets reais (do handoff de design)
- [x] **Logo** — wordmark "GueZ." com asas recebido (`src/logo.png`, PNG transparente).
      Variantes geradas em `src/assets/`: `logo-marrom.png` (header, fundo claro) e
      `logo-creme.png` (rodapé, fundo escuro). *Nice-to-have:* versão SVG p/ nitidez em telas grandes.
- [ ] **Fotos/vídeos reais** — reel do hero, retrato da Érica (o da Lucy já entrou), fotos e
      vídeos dos 4 cases e dos avulsos (pelo painel). (Hoje: placeholders.)
- [ ] **Preços dos planos** Light/Basic/Plus (ou manter "Investimento sob consulta").
- [x] **Número de WhatsApp** real em `src/constants/site.js`.
- [x] **Depoimentos** reais: Beca Malheiros e Prof. Carol (Estúdio Fernanda Carvalho).
- [ ] Confirmar tipografia: **Georgia + Work Sans** (ou Arial p/ zero web-font).

## Decisões pendentes (não bloqueiam o build)
- ~~Serviço de formulário~~ — Web3Forms, chave recebida e ligada no site publicado.
- ~~Plataforma de embed de vídeo~~ — resolvido: lightbox toca **dentro do site**
  (`src/lib/videoEmbed.js`) via arquivo próprio `.mp4` (`<video>` nativo), YouTube ou
  Vimeo. **Instagram foi descartado**: o embed do IG não toca inline, redireciona pra
  fora. Falta a GueZ fornecer os vídeos (mp4 em `public/videos/` ou links YouTube/Vimeo).
- Registrar `guez.com.br` agora ou seguir no endereço grátis do Cloudflare.

## Dívida técnica
- Nenhuma ainda (projeto novo).
