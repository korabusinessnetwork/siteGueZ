-- Nomes dos 4 espaços da página inicial, editáveis no painel. Valem enquanto o
-- espaço está sem mídia; com mídia, vale o título dela.
CREATE TABLE vagas (
  vaga INTEGER PRIMARY KEY CHECK (vaga BETWEEN 1 AND 4),
  nome TEXT NOT NULL
);
INSERT INTO vagas (vaga, nome) VALUES
  (1, 'Beca Malheiros'),
  (2, 'Bynice Modas'),
  (3, 'Escola Fernanda Carvalho'),
  (4, 'Abitar Home');
