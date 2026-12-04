-- CODA RICHIESTE VISURE - 4 dicembre 2026
-- Un solo blocco: copia tutto in Supabase > SQL Editor > New query.
-- NON eseguirlo finche Gino non da l'ok scritto. Non modifica ne cancella clienti, immobili o documenti.
-- Crea solo la coda: la richiesta nasce nel gestionale, la visura (ordinaria o storica, gratuita) la scarica Instinct da Idealista,
-- il PDF resta privato. Il codice SMS e monouso e viene azzerato appena usato.
BEGIN;
DO $$ BEGIN
  IF to_regclass('public.visure_richieste') IS NOT NULL THEN RAISE EXCEPTION 'Tabella gia presente: non rieseguire'; END IF;
  IF to_regprocedure('public.righetto_is_admin_request()') IS NULL THEN RAISE EXCEPTION 'Stop: funzione admin mancante'; END IF;
END $$;
CREATE TABLE public.visure_richieste (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creato_il timestamptz NOT NULL DEFAULT now(),
  aggiornato_il timestamptz NOT NULL DEFAULT now(),
  tipo text NOT NULL CHECK (tipo IN ('ordinaria','storica')),
  immobile_id uuid REFERENCES public.immobili(id) ON DELETE RESTRICT,
  cliente_id uuid REFERENCES public.clienti(id) ON DELETE RESTRICT,
  provincia text, comune text, toponimo text DEFAULT 'Via', via text, civico text,
  foglio text, particella text, subalterno text,
  stato text NOT NULL DEFAULT 'in_coda' CHECK (stato IN ('in_coda','attesa_sms','in_corso','pronta','errore','annullata')),
  codice_sms text,
  pdf_percorso text,
  esito text,
  richiesta_da text,
  CONSTRAINT visure_un_oggetto CHECK (immobile_id IS NOT NULL OR cliente_id IS NOT NULL OR (comune IS NOT NULL AND via IS NOT NULL))
);
CREATE INDEX visure_richieste_stato_idx ON public.visure_richieste (stato, creato_il DESC);
ALTER TABLE public.visure_richieste ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.visure_richieste FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE ON public.visure_richieste TO authenticated;
CREATE POLICY visure_richieste_solo_admin ON public.visure_richieste FOR ALL TO authenticated
  USING (public.righetto_is_admin_request()) WITH CHECK (public.righetto_is_admin_request());
COMMIT;
