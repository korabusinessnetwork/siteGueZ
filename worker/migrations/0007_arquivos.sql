-- Vários arquivos por card (carrossel). `midias` continua sendo o card; cada foto ou
-- vídeo dele vira uma linha aqui, com o `id` como chave no R2 e a capa em "<id>-capa".
-- As colunas tipo, tamanho e capa de `midias` ficam só para o Worker anterior.
CREATE TABLE arquivos (
  id TEXT PRIMARY KEY,
  midia_id TEXT NOT NULL REFERENCES midias (id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('foto', 'video')),
  tamanho INTEGER NOT NULL,
  capa INTEGER NOT NULL DEFAULT 0,
  ordem INTEGER NOT NULL
);
CREATE INDEX arquivos_midia ON arquivos (midia_id, ordem);

-- Cada card que já existe entra com o arquivo que tem. Rodar esta linha de novo logo
-- depois do deploy pega o que foi enviado entre a migration e ele.
INSERT OR IGNORE INTO arquivos (id, midia_id, tipo, tamanho, capa, ordem)
  SELECT id, id, tipo, tamanho, capa, 0 FROM midias;
