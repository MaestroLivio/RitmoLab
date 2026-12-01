# Selezione unica degli interventi

**Nessuna proposta è selezionata in anticipo.** Spunta solo ciò che vuoi includere. Puoi scegliere più elementi; indicare un ID significa selezionare l'intervento corrispondente in `proposals.json`.

- [x] **INS-01 — Xilofono con un'ottava sempre visibile (P0, S)**  
  Mostra Do4–Do5 per ogni esercizio, segnalando separatamente le note richieste. È la miglioria che hai richiesto esplicitamente.
- [x] **A11Y-01 — Protocollo di verifica accessibilità (P1, M)**  
  Test riproducibili di tastiera, focus, screen reader, contrasto, zoom/reflow, touch e reduced motion; correzioni solo a problemi confermati.
- [x] **A11Y-02 — Correggere controlli non semantici rilevati (P1, M)**  
  Interventi mirati su controlli sonori cliccabili, toggle e selettori di tolleranza; dipende dal protocollo di verifica A11Y-01.
- [x] **PED-01 — Verifica con docenti di feedback e progressione (P1, M)**  
  Validazione didattica prima di modificare stelle, accuratezza o avanzamento.
- [ ] **DATA-01 — Robustezza import/export progressi (P2, M)**  
  Validazione dei dati e test dei casi limite, preservando i progressi validi.
- [ ] **GOV-01 — Inventario licenze e provenienza degli asset (P2, M)**  
  Verifica di codice, dipendenze, font, campioni e media distribuiti.
- [ ] **SEC-01 — Rivedere la sicurezza Electron in sviluppo (P1, S)**  
  `electron/main.cjs` imposta `webSecurity: false`; verificare se si può rimuovere mantenendo il flusso dev. Il percorso packaged esaminato è distinto e non mostra questo override.
- [ ] **REL-01 — Verifica documentata del rilascio multipiattaforma (P2, M)**  
  Checklist di installazione, avvio offline, aggiornamento e smoke test. Dipende da A11Y-01.

**Selezione registrata dall’utente:** interventi didattici e di accessibilità/UX (INS-01, A11Y-01, A11Y-02, PED-01). PED-01 richiede riscontro di docenti: la revisione sul campo resta aperta e non è stata simulata.

## Conferma

Per modifiche future, invia questa checklist con le caselle selezionate, oppure scrivi gli ID scelti. Per autorizzare anche una pubblicazione, includi esattamente questa frase:

> **APPLICA I MIGLIORAMENTI SELEZIONATI E PUBBLICA LA RELEASE**

Fino a quella conferma non verranno modificati codice applicativo, dipendenze o versione e non verrà avviata alcuna release. Gli interventi di ricerca/test possono richiedere un'ulteriore decisione prima di qualunque modifica applicativa non già selezionata.
