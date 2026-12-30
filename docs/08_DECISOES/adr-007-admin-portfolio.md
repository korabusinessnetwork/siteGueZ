# ADR-007: Admin do portfólio com backend mínimo no Cloudflare

## Status
Aceito · 2026-12-29 · altera o ADR-003 (sem backend) e o ADR-004 (mídia no repositório)
só para o portfólio. O formulário de contato continua em serviço externo.

## Contexto
A equipe da GueZ precisa subir, organizar e tirar fotos e vídeos do portfólio por
dentro do site, sem mexer em código e, de preferência, de graça.

## Decisão
- **Painel** em `/admin`, no mesmo site.
- **Arquivos** no Cloudflare R2 (`MIDIAS`) e **dados** (título, categoria, ordem) no D1 (`DB`).
- **API** no próprio Worker (`worker/`), sob `/api` e `/midia`.
- **Login** pelo Cloudflare Access, com código enviado por e-mail. Só entra
  `guezagenciamkt@gmail.com`. O Worker confere de novo a assinatura do Access e o
  e-mail em toda chamada de `/api/admin`; sem configuração, nega tudo.

## Alternativas consideradas
- **Senha própria no site:** exigiria guardar senha, recuperação e proteção contra
  tentativa. Mais risco e mais código.
- **Supabase:** outro fornecedor para manter e só 1 GB de arquivos no grátis.
- **Arquivos no repositório:** depende de alguém técnico a cada foto.

## Limites
- Arquivo: até 95 MB (o Cloudflare grátis recusa envios acima de 100 MB).
- Total: o painel para em 9 GB, abaixo dos 10 GB grátis do R2, para não gerar cobrança.
- Formatos: JPG, PNG, WebP, AVIF, MP4 e WebM. MOV fica de fora porque muitos
  navegadores não tocam.
- Vídeo em HEVC (padrão do iPhone) não abre em muitos aparelhos: é convertido no envio (ver Conferência de vídeo).
- Cada vídeo ganha uma capa JPEG, gerada no navegador de quem envia (`<id>-capa` no R2).
  Vídeo sem capa ganha uma quando o painel é aberto.

## Organização (2026-12-29)
- **Página inicial:** 4 espaços fixos, coluna `vaga` (1 a 4). Espaço sem mídia mostra o
  case de `CASES_DESTAQUE`. Colocar algo em um espaço ocupado troca os dois de lugar, ou
  manda quem estava para Avulsos; nada some nem é apagado.
- **Avulsos:** `vaga` vazia; aparecem só no portfólio completo.
- A foto é reduzida no navegador (até 2000 px, WebP) antes de subir.
- `destaque` ficou na tabela sem uso, para a troca de versão não derrubar o site.
- Os nomes dos espaços ficam na tabela `vagas` e mudam no próprio cartão do espaço, embaixo da mídia. Se o
  espaço tem mídia, o título dela muda junto. Migration 0004, **antes** do deploy.

## Fotos da dupla (2026-12-29)
- A equipe troca as fotos da Lucy e da Érica no painel, com enquadramento em círculo.
  Tabela `retratos` (migration 0005, **antes** do deploy) e arquivo no R2.
- Sem foto trocada, vale a do código (`src/constants/dupla.js`). Trocar ou tirar apaga
  do R2 só a foto anterior enviada pelo painel.

## Vídeo do topo (2026-12-29)
- A equipe troca pelo painel o vídeo que abre a Home. Tabela `topo` (migration 0006,
  **antes** do deploy), vídeo e capa no R2.
- MP4 ou MOV em H.264, até 100 MB (limite real do plano grátis: 104.857.600 bytes). Ele
  toca sozinho para todo visitante, então acima de 30 MB o painel avisa. Outros
  formatos são convertidos antes do envio (ver abaixo).
- Sem vídeo enviado, ou se ele não abrir, vale o do código (`src/constants/topo.js`).
  Trocar ou voltar ao original apaga do R2 só o vídeo de topo anterior.

## Conferência de vídeo (2026-12-29)
- O painel lê a estrutura do MP4 ou MOV (`src/lib/mp4.js`) e decide pelo codec da faixa
  de vídeo, não pela extensão nem pelo tipo informado. Só H.264 é aceito; WebM, só no
  portfólio. Antes procurava letras soltas nas pontas do arquivo e recusava MP4 bom.
- MOV com H.264 vale nas duas áreas e é enviado como MP4.
- **H.265 e outros formatos são convertidos no navegador de quem envia** (WebCodecs, com
  a biblioteca `mediabunny`, MPL-2.0, carregada só nessa hora). Sai H.264 em até 720p, 30
  quadros e 3 Mb/s, com o som AAC copiado sem perda. Entrada de até 500 MB; os limites de
  95 e 100 MB valem para o resultado. Aparelho que não lê o formato recebe um aviso.
- Alternativas descartadas: aceitar H.265 como está (não toca para parte dos visitantes)
  e converter no servidor (pago).

## Carrossel no card (2026-12-30)
- Cada card aceita até 20 fotos e vídeos, na tabela `arquivos` (migration 0007, **antes**
  do deploy; repetir a cópia logo depois só para card sem arquivo, para pegar o que foi
  enviado no intervalo). `midias` segue sendo o card.
- Passa sozinho: foto 4 s, vídeo sem som até o fim; 6 s de espera depois que alguém mexe.
  Não anda fora da tela, com o player aberto, com o foco do teclado, com animações
  desligadas ou com economia de dados. Só o vídeo da vez é baixado.
- Os cases da Home deixaram de ser faixa de arrastar no celular (dois a dois): o gesto é
  do carrossel. A faixa "Para assistir" mostra cada vídeo solto, sem carrossel dentro.
- Voltar ao Worker anterior funciona, mas ele só mostra o arquivo que criou o card.

## Consequências
- O R2 pede forma de pagamento cadastrada, mesmo no uso grátis.
- Enquanto não houver mídia no painel, o site mostra os itens de `src/constants/portfolio.js`.
- `wrangler.admin.jsonc` é a configuração completa; `wrangler.jsonc` publica só o site.

## Ativação
Concluída em 2026-12-29: bucket `guez-midias`, banco D1 `guez` (migration 0001) e
aplicativo "Painel GueZ" no Access, para `/admin` e `/api/admin`.

Publicar daqui em diante: `npm run build && npx wrangler deploy -c wrangler.admin.jsonc`.
**Não usar `wrangler.jsonc`**: ele publica só o site e desliga o painel.
Se o endereço mudar (domínio próprio), incluir o novo no aplicativo do Access.
