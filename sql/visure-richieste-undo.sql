-- ANNULLA visure-richieste.sql: toglie solo la coda richieste visure (nessun altro dato). Eseguire solo con ok di Gino.
BEGIN;
DROP TABLE IF EXISTS public.visure_richieste;
COMMIT;
