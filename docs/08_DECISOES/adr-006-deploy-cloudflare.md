# ADR-006: Deploy no Cloudflare Workers, no lugar da Vercel

## Status
Aceito · 2026-12-29 · substitui a parte de deploy do ADR-001 e do ADR-004

## Contexto
O ADR-001 previa deploy na Vercel. O responsável pelo projeto pediu para publicar o
site no Cloudflare em vez da Vercel.

## Decisão
Publicar o build estático (`dist/`) no **Cloudflare Workers** (static assets),
projeto `guez`, com configuração em `wrangler.jsonc`.
Endereço: https://guez.matheusbonato3561.workers.dev

Rota sem arquivo devolve o `index.html` (`not_found_handling:
single-page-application`), para as páginas internas abrirem direto pelo endereço.

## Consequências
- O deploy é manual (`npm run build && npx wrangler deploy -c wrangler.admin.jsonc`, ver ADR-007); push não publica.
- `VITE_WEB3FORMS_KEY` entra **no build** (`.env.local`, fora do repositório). Publicar
  sem ela desliga o formulário. A chave é pública e pode ser relida no JS do site no ar.
- Endereço inexistente mostra a página "não encontrada", mas com status HTTP 200.
- O domínio próprio, quando registrado, será conectado no Cloudflare.
