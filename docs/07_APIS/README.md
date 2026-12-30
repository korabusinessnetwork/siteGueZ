# 07 — APIS · GueZ

> API própria só para o portfólio (`worker/`, ADR-007), além do **envio do
> formulário de contato** a um provedor externo (ADR-003).

## API do portfólio
| Rota | Acesso | Função |
|------|--------|--------|
| `GET /api/portfolio` | público | itens na ordem do painel |
| `GET /videos/*` | público | vídeos de `public/videos`, com suporte a trechos |
| `GET /midia/:id` e `/midia/:id-capa` | público | foto ou vídeo, com suporte a trechos |
| `GET /api/dupla` | público | fotos da Lucy e da Érica trocadas no painel |
| `PUT` / `DELETE /api/admin/dupla/:pessoa` | login | troca / tira a foto (`lucy` ou `erica`) |
| `GET /api/topo` | público | vídeo do topo enviado no painel, ou `null` |
| `PUT /api/admin/topo/capa` | login | guarda a capa e devolve o `id` do vídeo |
| `PUT /api/admin/topo?id=` / `DELETE /api/admin/topo` | login | troca o vídeo do topo / volta ao original |
| `GET /api/admin/midias` | login | lista e espaço usado |
| `POST /api/admin/midias?titulo&categoria&vaga` | login | envia o arquivo no corpo |
| `PATCH` / `DELETE /api/admin/midias/:id` | login | edita (inclui `vaga`, com troca de lugar) / exclui |
| `PUT /api/admin/arquivos/:id/capa` | login | grava a capa JPEG do vídeo |
| `POST /api/admin/midias/:id/arquivos` | login | mais uma foto ou vídeo no card (até 20) |
| `PUT /api/admin/midias/:id/ordem` | login | ordem do carrossel do card |
| `DELETE /api/admin/arquivos/:id` | login | tira um arquivo do card; o último não sai |
| `PUT /api/admin/vagas` | login | muda nomes dos espaços (`{ nomes: { "3": "..." } }`) |
| `PUT /api/admin/ordem` | login | grava a ordem dos avulsos (`{ ids }`) |

Erros voltam como `{ erro }`, com 400, 401, 403, 404, 409 ou 500.

## Contrato externo: envio de contato
- **Consumido por:** `src/lib/enviarContato` (camada de serviço; nunca chamado
  direto do componente).
- **Provedor:** Web3Forms, com `VITE_WEB3FORMS_KEY` criada no e-mail da GueZ.
- **Requisição (lógica):** `POST` com `{ nome, email, telefone, tipo, data,
  mensagem, consentimento: true }`.
- **Resposta esperada:** sucesso (2xx) → mostra confirmação; erro → banner +
  retry + WhatsApp como alternativa.
- **Segredos:** endpoint/chave em `import.meta.env.VITE_*` (ver `11_SEGURANCA/`).

## Regra
Trocar de provedor deve mexer **só** em `src/lib/enviarContato`, não na UI.

## Quando isto deixa de ser N/A
Se surgir backend próprio (ex.: área do cliente), documentar endpoints reais
aqui, com autenticação e error handling, precedido de novo ADR.
