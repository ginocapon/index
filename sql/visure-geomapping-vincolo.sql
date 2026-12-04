-- VISURE DA GEOMAPPING (particella: comune + foglio + particella) - 4 dicembre 2026
-- Un solo blocco: Supabase > SQL Editor > New query. NON eseguirlo senza ok scritto di Gino.
-- Cambia solo il vincolo della tabella visure_richieste: accetta anche richieste con comune, foglio e particella (senza via).
-- Non tocca clienti, immobili, documenti.
BEGIN;
ALTER TABLE public.visure_richieste DROP CONSTRAINT visure_un_oggetto;
ALTER TABLE public.visure_richieste ADD CONSTRAINT visure_un_oggetto CHECK (immobile_id IS NOT NULL OR cliente_id IS NOT NULL OR (comune IS NOT NULL AND via IS NOT NULL) OR (comune IS NOT NULL AND foglio IS NOT NULL AND particella IS NOT NULL));
COMMIT;
