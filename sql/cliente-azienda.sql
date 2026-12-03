-- AZIENDA DEL CLIENTE - 3 dicembre 2026
-- Un solo blocco: copia tutto in Supabase > SQL Editor > New query.
-- NON eseguirlo finche Gino non da l'ok scritto. Non modifica ne cancella clienti, immobili o documenti.
-- L'azienda e una normale scheda cliente (stessi incroci: immobili, richieste, attivita, allegati, email, privacy).
-- Questa tabella collega solo la persona (legale rappresentante) alla scheda azienda. Nessun dato inventato o migrato.
BEGIN;
DO $$ BEGIN
  IF to_regclass('public.cliente_azienda') IS NOT NULL THEN RAISE EXCEPTION 'Tabella gia presente: non rieseguire'; END IF;
  IF to_regprocedure('public.righetto_is_admin_request()') IS NULL THEN RAISE EXCEPTION 'Stop: funzione admin mancante'; END IF;
END $$;
CREATE TABLE public.cliente_azienda AS
  SELECT p.id AS persona_id, a.id AS azienda_id, ''::text AS ruolo, ''::text AS forma_giuridica
  FROM public.clienti p CROSS JOIN public.clienti a WITH NO DATA;
ALTER TABLE public.cliente_azienda
  ALTER COLUMN persona_id SET NOT NULL,
  ALTER COLUMN azienda_id SET NOT NULL,
  ADD PRIMARY KEY (persona_id, azienda_id),
  ADD CONSTRAINT cliente_azienda_diversi CHECK (persona_id::text <> azienda_id::text),
  ADD FOREIGN KEY (persona_id) REFERENCES public.clienti(id) ON DELETE RESTRICT,
  ADD FOREIGN KEY (azienda_id) REFERENCES public.clienti(id) ON DELETE RESTRICT;
ALTER TABLE public.cliente_azienda ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cliente_azienda FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cliente_azienda TO authenticated;
CREATE POLICY cliente_azienda_solo_admin ON public.cliente_azienda FOR ALL TO authenticated
  USING (public.righetto_is_admin_request()) WITH CHECK (public.righetto_is_admin_request());
COMMIT;
