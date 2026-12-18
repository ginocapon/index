# 18 dicembre 2026 · Contenimento dei file di lavoro, fase 1

Stato: candidato locale in revisione. Nessun push, deploy, modifica del workflow o riscrittura della cronologia.

Scopo: togliere i file di lavoro dal tracciamento corrente e bloccare nuove aggiunte di file di lavoro o archivi. La copia di conservazione è privata, fuori dal repository. Il riferimento di lavoro locale è `backup-pre-contenimento-work-20261218`. Non pubblicare quel ramo di backup.

Diff previsto: rimozione dal solo indice di `.work/`; regole di esclusione in `.gitignore`; guardia `--staged` in `scripts/validate-page.js` e hook versionato `.githooks/pre-commit`. L'installazione locale dell'hook richiede `git config --local core.hooksPath .githooks` se non è già in uso un hook compatibile. Non sovrascrivere un percorso hook esistente: integrare prima il controllo. Il controllo non equivale a una policy GitHub; nella fase di rilascio servirà una verifica indipendente del pacchetto, senza eccezioni automatiche.

Verifiche locali: 623 file rimossi dal solo indice; la copia privata corrisponde al riferimento Git voce per voce. Il controllo prima permetteva un archivio fittizio; il nuovo script e l'ingresso dell'hook, invocato direttamente, bloccano file di lavoro e archivi nuovi anche se aggiunti forzatamente. Accettano un file ordinario e la rimozione dal tracciamento. Il workflow è identico. L'attivazione automatica dell'hook non è stata dimostrata in questo ambiente.

Limiti: questa fase non cambia HTML, CSS, dati o flussi delle pagine. Una futura pubblicazione deve provare l'assenza dei file esclusi dal pacchetto e la continuità delle funzioni online. L'intervento sull'indice non ritira da Pages ciò che è già online, né rimuove copie dalla cronologia, da cache o da altri cloni. Nessun intervento storico è compreso.
