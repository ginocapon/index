# Intervento 2026-12-03: menu Operazioni scheda cliente

- Motivo: allineare il menu "Operazioni" al vecchio gestionale (voci, ordine, condizioni). Ok scritto di Gino 18:37.
- File: js/admin-cliente-scheda.js, admin.html (cache-busting).
- Backup: branch origin/backup-pre-operazioni-20261203-1839 (stato di main prima della modifica).
- Condizioni: ispezione ipotecaria e follow up solo con codice fiscale (follow up e' inferenza dal campione); contatta via email attivo solo con email.
- Adeguata verifica: bozza stampabile dai dati della scheda, nessun salvataggio/invio.
- Verifiche: sintassi JS; controllo online al push (vedi sotto). Catasto, verifica cliente, ispezione, fatture restano spenti.
