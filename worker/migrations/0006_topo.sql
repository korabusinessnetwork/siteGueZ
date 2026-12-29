-- Vídeo do topo da Home trocado pelo painel: no máximo uma linha. `arquivo` é a chave
-- no R2, e a capa fica em `arquivo` + '-capa'. Sem linha, vale o vídeo do código.
CREATE TABLE topo (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  arquivo TEXT NOT NULL,
  tamanho INTEGER NOT NULL
);
