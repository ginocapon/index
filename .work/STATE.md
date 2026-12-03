# Batch 14 articoli International - PUBBLICATO 1 dic 2026, 16:04
- "pubblica" di Gino 16:01 (via Main). Commit 55dde1c su ginocapon/index (sopra 56cdac2 agenda Ginevra). Tag backup: backup-pre-batch-international-20261201 + .work/backup-pre-batch-international-20261201.tgz (10 file sovrascritti).
- Verificato live: 9 URL articolo (1/lingua) + indici EN/DE + sitemap (126 URL nuovi). Tutto 200, h1/rtl corretti.
- Credenziali vault GitHub cancellate dopo il push.
- PROSSIMO: batch settimanale da lunedi' prossimo (altri 14 articoli IT piu' recenti). Pipeline: .work/build.py + .work/data/aNN.json; aggiungere i nuovi JSON, run build, card negli indici (con small label + sottosezione "nuovi" per de/fr/nl/sv), sitemap, screenshot prima/dopo (git stash), zip, report; pubblicare solo con "pubblica".
- Nota: card vecchia home-floor-area-listing-cadastral-record-padova senza small label (preesistente, non toccata).

# GA consent patch (1 dic sera) - APPLICATA IN LOCALE, attesa "pubblica"
- Patch da agente sito: /downloads/ga-fix-20261201-f7e854fc.tgz. 428 file: 427 pagine + js/ga-consent.js v24.
- 4 MISSING = duplicati piatti properties.html, le versioni /index.html sono patchate. Copertura completa.
- Verifica byte-level: solo i 2 tag script + versioni; tutto il resto identico a HEAD.
- Backup: .work/backup-pre-ga-consent-20261201.tgz (432 file). Tag da creare al push: backup-pre-ga-consent-20261201.
- Screenshot verifica: .work/shots/ga-dopo-de.png (banner cookie visibile).
- Opzionale NON fatto: bump v=23->v=24 in blocco (fuori paths.txt).
- Al "pubblica": fetch/reset, tag, commit, push, test g/collect tid=G-PHEL8KXLBX + 200 campione.

# GA consent patch - PUBBLICATA 1 dic 18:47, commit 2742c51
- "pubblica" Gino 18:44 (solo tag, no cache-bust, no banner). 428 file. Tag backup-pre-ga-consent-20261201. Credenziali cancellate.
- Verificato live: tag su tutti i campioni, js v24 live, test CDP su /international/de/: consent default denied + ping g/collect tid=G-PHEL8KXLBX; dopo consenso update granted + nuovo ping. Test script: /tmp/ga_live_test.py (effimero).
