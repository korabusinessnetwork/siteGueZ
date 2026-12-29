-- Fotos da dupla trocadas pelo painel. `arquivo` é a chave no R2. Sem linha, o site
-- mostra o que vem no código (src/constants/dupla.js).
CREATE TABLE retratos (
  pessoa TEXT PRIMARY KEY CHECK (pessoa IN ('lucy', 'erica')),
  arquivo TEXT NOT NULL
);
