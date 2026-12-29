CREATE TABLE midias (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('realtime', 'social', 'foto', 'video')),
  tipo TEXT NOT NULL CHECK (tipo IN ('foto', 'video')),
  tamanho INTEGER NOT NULL,
  destaque INTEGER NOT NULL DEFAULT 0,
  ordem INTEGER NOT NULL,
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX midias_ordem ON midias (ordem);
