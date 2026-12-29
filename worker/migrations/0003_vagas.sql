-- Página inicial com 4 espaços fixos: `vaga` de 1 a 4; vazia = avulso.
-- Substitui `destaque`, que deixa de ser usada (fica na tabela para o Worker
-- anterior continuar funcionando durante a publicação).
ALTER TABLE midias ADD COLUMN vaga INTEGER CHECK (vaga BETWEEN 1 AND 4);
CREATE UNIQUE INDEX midias_vaga ON midias (vaga) WHERE vaga IS NOT NULL;

-- Destaques com o nome de um case vão para o espaço dele (o primeiro de cada nome).
UPDATE midias SET vaga = CASE lower(trim(titulo))
    WHEN 'beca malheiros' THEN 1
    WHEN 'bynice modas' THEN 2
    WHEN 'escola fernanda carvalho' THEN 3
    WHEN 'abitar home' THEN 4 END
WHERE id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY lower(trim(titulo)) ORDER BY ordem) AS n
    FROM midias WHERE destaque = 1
  ) WHERE n = 1
);
-- Outro destaque fica no espaço 4, se livre, que é onde ele já escondia um case.
UPDATE midias SET vaga = 4
WHERE id = (SELECT id FROM midias WHERE destaque = 1 AND vaga IS NULL ORDER BY ordem LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM midias WHERE vaga = 4);
