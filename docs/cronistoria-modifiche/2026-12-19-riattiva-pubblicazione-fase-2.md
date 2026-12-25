# 2026-12-19 — Riattivazione pubblicazione GitHub Pages (fase 2)

**Stato:** proposta in PR, **non pubblicata**. Serve l'ok esplicito di Gino al merge su `main` (il merge avvia la pubblicazione).

## Motivo

Dall'11/12/2026 (commit `f26c7ef2`) la pubblicazione del sito è ferma:

- il job `build` di `.github/workflows/static.yml` ha `if: ${{ false }}`;
- il trigger `push` su `main` è stato tolto;
- i job `containment-build` / `containment-deploy` scaricano l'artifact `16520243632`, che oggi risponde 404: la procedura d'emergenza non può più girare.

Ultimo deploy riuscito: `116a4d93`, 11/12/2026 17:31 (ora di Roma). Restano fuori dal sito, tra gli altri, `3b29d07d` (Comune e quartiere nella scheda immobile, `admin.html`) e lo storico GSC `data/gsc-weekly-history.json`. Online risultano ancora raggiungibili i tre archivi `/.work/*.tgz`.

## Modifiche (`.github/workflows/static.yml`)

- `on:` torna a `push` su `main` + `workflow_dispatch` senza input.
- Tolti il commento di pausa e `if: ${{ false }}` dal job `build`.
- Eliminati i job `containment-build` e `containment-deploy` (dipendevano da un artifact scaduto).
- Esclusioni rsync aggiunte: `.githooks`, `*.zip`, `*.tgz` (oltre a `.work`, già presente).
- Il passo di blocco ora fallisce anche se nel pacchetto compaiono `.zip` o `.tgz`, non solo `.work`.
- `permissions.actions: write` mantenuto: serve a `geekyeggo/delete-artifact`.

## Backup

- Ramo locale `backup-pre-riattiva-pubblicazione-20261219` su `b6547d9f` (stato di `main` prima dell'intervento).
- Rollback: revert del merge; oppure rimettere `if: ${{ false }}` sul job `build`.

## Verifiche eseguite (in locale, 19/12/2026)

- YAML valido; job rimasti: `build`, `deploy`.
- Simulazione del comando rsync del workflow: 6584 file, 690 MB; nessun `.work`, `.zip`, `.tgz` nel pacchetto; presenti `index.html`, `admin.html`, `contatti.html`, `CNAME`, `404.html`, `sitemap.xml`, `js/config.js`.
- `index.html` e `js/config.js` del pacchetto identici a quelli online; `admin.html` diverso (atteso: commit `3b29d07d`).
- Supabase (sola lettura): esistono la tabella `immobile_quartiere` (RLS attiva) e la funzione `righetto_salva_ubicazione_padova_v1` usate dal nuovo campo quartiere.

Non eseguiti: build reale su GitHub Actions (avviene solo dopo il merge), sincronizzazione OG immobili e `build_seo_redirects.py`.

## Verifiche da fare dopo la pubblicazione

1. Run `Deploy static content to Pages` verde.
2. `https://righettoimmobiliare.it/.work/backup-pre-rent-phone-20261203.tgz` → 404 (anche gli altri due `.tgz`).
3. md5 di `https://righettoimmobiliare.it/admin` uguale a `admin.html` di `main`; `Last-Modified` aggiornato.
4. In admin: aprire un immobile, verificare il campo Comune/Quartiere e un salvataggio di prova.

## Effetto collaterale da sapere

Con il trigger `push` ripristinato, **ogni** commit su `main` torna a pubblicare, compresi i commit automatici SEO del venerdì: è il comportamento in vigore fino all'11/12.

## Proposte non applicate (decide Gino)

Cartelle interne oggi incluse nel sito, candidabili all'esclusione: `automation/`, `righetto-premortem-guardian/`, `README.md`, `data/seo-auto/` (usato solo da `lunedi-email-report.html`, già escluso).
