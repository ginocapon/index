# Loop allineamento gestionali: script persistenti (30/11/2026)
- old-scan-immobili-agenda.js: tab pannello vecchio, 69 codici immobili + id agenda (27/11-14/1).
- agenda-census-hash.js: censimento agenda con row_hash (normalizzazione: innerText, spazi collassati, trim; per id base si concatenano le occorrenze _N ordinate con \n; sha256 hex).
- agenda-rehash-patch.template.js: PATCH solo di source_payload.row_hash (sostituire __HASHES__).
- hash-baseline-20261130.json: mappa idbase->hash al 30/11 08:24.
Nessun segreto: la chiave anon e il token si leggono a runtime (admin.html / sessione).
