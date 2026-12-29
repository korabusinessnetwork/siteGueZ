-- Capa dos vídeos: imagem no R2 com a chave "<id>-capa".
ALTER TABLE midias ADD COLUMN capa INTEGER NOT NULL DEFAULT 0;
