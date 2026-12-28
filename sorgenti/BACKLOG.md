# zenit 2.0 - Backlog

Raccolta delle modifiche concordate dopo hora 1.9. Nessuna di queste è ancora nel codice.

Stato: `deciso` = si può sviluppare, `da decidere` = manca una scelta, `da progettare` = serve un disegno prima.

## 1. Nome e identità

1. `deciso` Nuovo nome: zenit (prima hora). Concetto: il sole che arriva al punto più alto.
2. `deciso` Tema scuro: grafite, meno nero della prima proposta (fondo `#0F1115`, finestra `#181B21`, testo `#F2F0EA`, sole `#FF7A33`).
3. `deciso` Tema chiaro: toni pastello (fondo `#EEF1F6`, finestra `#FCFBF9`, testo `#232936`, sole `#F47B45`; eventi azzurro `#D6E6F8`, albicocca `#FFE0CC`, lavanda `#E5DFF6`).
4. `da decidere` Logo: cinque versioni nel mock (Arco, Scia, Sette soli, Gnomone, Monogramma). Niente linea d'orizzonte piatta sotto l'arco: dava l'effetto piatto con coperchio.
5. `da decidere` Splash: animazione da rifinire sul logo scelto.
6. Carattere: Sora.

## 2. Repository e dominio

1. `in corso` Cambio di nome del repository e del sito.
2. Da aggiornare al cambio: `CNAME`, `manifest.webmanifest`, `sw.js`, icone e favicon, titolo e testi con il nome, indirizzo di ritorno da folio (`#nota=`), link diretto `#aggiungi=`, prefisso del blocco di testo (`#zenit`, accettando ancora `#hora` e `#marea`).
3. I dati restano legati all'indirizzo: prima del cambio esportare il backup (.json) dal vecchio indirizzo e ripristinarlo sul nuovo. Valutare la migrazione delle chiavi locali `hora.*`.

## 3. Dropbox

1. `deciso` App key: `h1lvzz0diw860jt`, da inserire in `DBX_KEY` (`src/parts/07b-screens.jsx`). Non serve il segreto (PKCE).
2. Redirect URI: quello del nuovo dominio, da aggiungere nelle impostazioni dell'app Dropbox quando il dominio è attivo.

## 4. Desktop e tablet

1. `deciso` Vista iniziale: Settimana (7 giorni) al primo accesso su desktop; poi si riapre l'ultima vista usata, salvata sul dispositivo. Oggi la vista non viene salvata (`src/parts/08-app.jsx`, stato `days`).
2. `deciso` Zoom verticale: un cursore nella seconda riga della barra, in alternativa a Ctrl + rotella con il puntatore sul calendario. Valore salvato sul dispositivo.
3. `deciso` Nessun cursore orizzontale: per il numero di giorni bastano i selettori in alto.
4. `deciso` Barra estesa: da 760 px il menu di Oggi diventa tasti separati (Filtro, Cerca, Vai a data, Oggi, frecce). Da 1.180 px anche Nuovo, Impostazioni e tema chiaro/scuro. Sul telefono resta com'è.

## 5. Copia, incolla, elimina

1. `deciso` Clic destro su un elemento: Copia, Duplica, Modifica, Elimina.
2. `deciso` Clic destro su una cella vuota: Incolla qui (a quel giorno e ora), Nuovo.
3. `deciso` Tastiera: Ctrl+C e Ctrl+V sull'elemento selezionato creano la copia nella stessa posizione, già selezionata per trascinarla. Canc elimina, Ctrl+Z annulla.
4. `deciso` Riepilogo (clic sinistro o tocco): icone Duplica ed Elimina accanto alla matita.
5. `deciso` Serie ripetute: all'eliminazione si sceglie tra "solo questo", "questo e i successivi", "tutta la serie". La copia di un'occorrenza è un evento singolo, senza la nota di folio.

## 6. Inserimento con l'IA

1. `deciso` Dall'interno dell'app: testo, voce o foto inviati a un Worker Cloudflare che chiama l'API di Claude e restituisce elementi strutturati; passano dalla stessa conferma dell'importazione. La chiave API sta solo nel Worker, come segreto.
2. `deciso` Modello: Haiku o Sonnet, scelto con una variabile del Worker.
3. `deciso` Nessun conflitto con Dropbox per l'uso dall'app: l'elemento confermato è una modifica locale come le altre.
4. `da progettare` Dalla chat di Claude, scritta o vocale. Subito: Claude risponde con il link `#aggiungi=` e l'elemento si conferma con un tocco. Poi: connettore che scrive in una "casella in arrivo" su Dropbox, letta dal dispositivo che sta modificando.
5. `da progettare` Da Gemini con "Ok Google" su Android: da verificare cosa permette oggi. Strada sicura: l'evento dettato finisce in un calendario Google dedicato e un Worker lo sposta nella casella in arrivo.
6. `da progettare` Casella in arrivo: file separato nella cartella Dropbox dell'app, solo in aggiunta, così non tocca la regola "un solo dispositivo modifica".

## 7. Trasferimento da Google Calendar

1. `da fare` Tutti gli eventi futuri passano in zenit; il pregresso viene archiviato in .ics e .xlsx.
2. Passi: elenco dei calendari e scelta, estrazione completa, archivio del pregresso, file di importazione per gli eventi futuri, controlli automatici, prova su un profilo vuoto, backup dell'app, importazione vera, periodo di doppio controllo con Google lasciato intatto.
3. Controlli prima dell'importazione: conteggi per calendario e per mese, serie ripetute confrontate occorrenza per occorrenza sui 12 mesi successivi, eventi di più giorni e di tutto il giorno, cambio dell'ora legale, avvisi.
4. `da decidere` Data da cui un evento conta come futuro, calendari da includere, categoria di arrivo per ogni calendario.
5. Da verificare nel codice: filtro per data nell'importazione .ics, nessun doppione se si importa due volte, regole di ripetizione di Google non previste (ad esempio "ultimo venerdì del mese").
