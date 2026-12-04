-- ANNULLA: ripristina il vincolo originale (esegui solo se non ci sono richieste da geomapping senza via)
BEGIN;
ALTER TABLE public.visure_richieste DROP CONSTRAINT visure_un_oggetto;
ALTER TABLE public.visure_richieste ADD CONSTRAINT visure_un_oggetto CHECK (immobile_id IS NOT NULL OR cliente_id IS NOT NULL OR (comune IS NOT NULL AND via IS NOT NULL));
COMMIT;
