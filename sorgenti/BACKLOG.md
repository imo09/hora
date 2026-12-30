# zenit 2.0 - Backlog

Raccolta delle modifiche concordate dopo hora 1.9.

Stato: `fatto` = già sul ramo di lavoro, `deciso` = si può sviluppare, `da decidere` = manca una scelta, `da progettare` = serve un disegno prima.

## 0. Stato al passaggio di consegne

1. Repository: `imo09/zenit` (prima `imo09/hora`). Sito: `https://zenit.nautargo.com` (CNAME già aggiornato su `main`).
2. zenit 2.0 è unita in `main` e pubblicata (pull request 9). Il ramo `claude/exciting-carson-lpylt2` riparte da `main` per i ritocchi successivi.
3. Sul ramo l'app si chiama zenit: nome, logo, icone, splash, temi, chiavi locali, prefisso del blocco. `VERSION` 2.0. `npm test` passa per intero (11 gruppi).
4. Fatto dopo la pubblicazione: Worker caricato su Cloudflare, folio 9.3.3 pubblicata. Prossimo lavoro: vista a 5 giorni (sezione 9) e assistente (sezione 6). Resta la prova di Dropbox dal sito (3.2).
5. Worker Cloudflare `zenit` attivo su `https://zenit.nautargo.workers.dev`, con chiave API inserita e provato dal vivo. Sorgente in `worker/worker.js`; variabile `MODEL` = `claude-haiku-5-5`; origini ammesse: `hora.nautargo.com`, `zenit.nautargo.com`, `localhost`. Risponde con `#zenit`.

## 1. Nome e identità

1. `deciso` Nuovo nome: zenit, sempre minuscolo. Concetto: il sole che arriva al punto più alto. Tono calmo, in famiglia con folio e sestante.
2. `deciso` Logo "Punto alto 1": scritta minuscola in Outfit 300 con la t ridisegnata, alta quanto la z (tratto in cima, 4 a sinistra e 15 a destra dell'asta, piede curvo). Il punto della i è il sole, rialzato, con due cerchi sottili.
3. `fatto` File del logo in `marchio/zenit/`, con le lettere già convertite in tracciati (nessun carattere da caricare): `logo-chiaro.svg`, `logo-scuro.svg`, `icona-chiaro.svg`, `icona-scuro.svg`, `icona-piccola-*.svg`, `splash.html`.
4. Misure del logo (corpo 100, linea di base a y = 0): fascia delle lettere da 0 a -47; asta 7; sole in (167,9; -82,3) raggio 7,2, colore `#F2A541`; cerchi di raggio 15,2 e 24,2, tratto 1,6, opacità 0,40 e 0,18; riquadro `-30 -119.5 272.6 137.5`.
5. `fatto` Icona dell'app: solo il sole con i due cerchi, centrato, su fondo `#FCFBF9` (chiaro) o `#181B21` (scuro). Sotto i 32 px un solo cerchio (file `icona-piccola-*`). Generate dal build su fondo chiaro: `favicon.svg` (un cerchio, fondo che segue il tema del sistema), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`.
6. `fatto` Splash: compare un arco grigio intero sopra la scritta (ellisse di semiassi 187,9 e 49,4, da sinistra della z fino oltre la t); il sole lo percorre da sinistra e si ferma sopra la i; l'arco sparisce; solo dopo nascono i due cerchi, che restano. Riferimento funzionante: `marchio/zenit/splash.html` (6 secondi: arco 0,2 - 0,7 s, corsa 0,8 - 3,6 s, arco via entro 4,5 s, cerchi 4,5 - 6,0 s). Sotto la scritta resta "nautargo" e la versione. Con movimento ridotto: stato finale fermo.
7. `fatto` Tema scuro: grafite, non nero (fondo `#0F1115`, finestra `#181B21`, righe `#2A2F38`, testo `#F2F0EA`, testo tenue `#A4A9B4`; eventi `#1E3246` / `#B4DBFF`, `#45291A` / `#FFC9A6`, `#2E2A45` / `#D4CCFF`).
8. `fatto` Tema chiaro: pastello (fondo `#EEF1F6`, finestra `#FCFBF9`, righe `#E3E6EC`, testo `#232936`, testo tenue `#5F6878`; eventi azzurro `#D6E6F8` / `#1D3E5E`, albicocca `#FFE0CC` / `#7A3410`, lavanda `#E5DFF6` / `#3F3170`).
9. `fatto` Colore d'accento dell'interfaccia: arancio (`#F47B45` chiaro, `#FF7A33` scuro), variabili `--acc*` di `src/style.css`, con testo scuro sui pulsanti pieni (contrasto 5,39 in chiaro e 6,64 in scuro; il testo bianco si fermerebbe a 2,70). Il sole, "oggi" nel mese piccolo e la riga dell'ora attuale restano ambra `#F2A541` (variabili `--sun*`).
10. `fatto` Carattere dell'interfaccia: resta Space Grotesk (variabile `--font`); i numeri (ore, settimane) restano in Space Mono. Outfit vive solo nel logo, che è in tracciati.

## 2. Repository e dominio

1. `fatto` Cambio di nome del repository e `CNAME` sul nuovo dominio.
2. `fatto` Aggiornati con l'identità: `manifest.webmanifest` (nome, colori), `sw.js` (cache `zenit-2.0`), icone e favicon, titolo e testi con il nome (italiano e inglese), `README.md`, `VOCE.md`, nomi dei file esportati, prefisso del blocco di testo (`#zenit`, accettando ancora `#hora` e `#marea`), campi `X-ZENIT-*` nei file .ics (letti anche `X-HORA-*`), file su Dropbox `/zenit.json`. Worker aggiornato e caricato su Cloudflare (`#zenit`). Il build scriveva ancora `hora.nautargo.com` nel CNAME di `dist/`: corretto.
3. `chiuso` Dati di hora: nessun trasloco dal vecchio indirizzo. Le chiavi locali sono `zenit.*`; quelle `hora.*` vengono lette se le nuove mancano.
4. `fatto` folio 9.3.3: il ponte `https://folio.nautargo.com/ponte.html` risponde a `zenit.nautargo.com` (e ancora al vecchio indirizzo), "Apri in zenit" e i collegamenti di ritorno dei Fogli nuovi portano a `https://zenit.nautargo.com/#nota=`, i Fogli nuovi nascono nel Gruppo "zenit" (in quello "hora" se c'è già). Restano con il vecchio nome, per non rompere i dati: l'indirizzo `#hora?id=...` di folio, il messaggio `{ hora: 1 }` verso il ponte, il campo `hora` dei Fogli. Nei Fogli già creati il collegamento scritto nel testo punta ancora al vecchio indirizzo.

## 3. Dropbox

1. `fatto` App key `h1lvzz0diw860jt` in `DBX_KEY` (`src/parts/07b-screens.jsx`). Il redirect URI deriva dall'indirizzo corrente.
2. `da verificare` Redirect URI `https://zenit.nautargo.com/` nelle impostazioni dell'app Dropbox, poi prova di collegamento dal sito pubblicato.

## 4. Desktop e tablet

1. `fatto` Vista iniziale Settimana al primo accesso su desktop (da 1.180 px); poi ultima vista salvata sul dispositivo.
2. `fatto` Zoom verticale: cursore nella seconda riga della barra (da 760 px) e Ctrl + rotella sul calendario; valore salvato sul dispositivo. Nessun cursore orizzontale.
3. `fatto` Barra estesa: da 760 px Filtro, Cerca, Vai a data, Oggi, frecce; da 1.180 px anche Nuovo, Impostazioni e tema chiaro/scuro.

## 5. Copia, incolla, elimina

1. `fatto` Clic destro su un elemento (Copia, Duplica, Modifica, Elimina) e su una cella vuota (Incolla qui, Nuovo).
2. `fatto` Ctrl+C, Ctrl+V, Canc, Ctrl+Z (un livello).
3. `fatto` Duplica ed Elimina nel riepilogo, accanto alla matita.
4. `fatto` Serie ripetute: "Solo questo", "Questo e i successivi", "Tutta la serie". La copia di un'occorrenza è un evento singolo, senza nota di folio.
5. `fatto` Ctrl+V quando il giorno dell'originale non è visibile: incolla sul primo giorno visibile, alla stessa ora. Si incolla dove si sta guardando; per un giorno preciso c'è "Incolla qui" con il clic destro.

## 6. Assistente (IA)

Stato: disegno concordato, niente ancora sviluppato. Sostituisce "Interpreta con IA" della 2.0.

1. `deciso` Chiave propria: ognuno usa la sua chiave API di Anthropic. Il browser chiama direttamente l'API (accesso dal browser previsto dall'API), senza passare dal Worker. La chiave resta sul dispositivo, fuori da backup e sincronizzazione.
2. `deciso` Guida in Impostazioni > Assistente, a passi con i collegamenti alla console: account, workspace dedicato con limite di spesa mensile, creazione della chiave, incolla e "Prova". Sparisce il campo "Codice per l'IA".
3. `deciso` Un solo ingresso: il campo del Nuovo diventa "Scrivi, detta o incolla". Con chiave e rete interpreta l'assistente; senza, l'interprete locale. Un elemento compila il modulo, più elementi diventano schede nello stesso foglio.
4. `deciso` Azioni sul calendario: aggiungi, sposta, modifica, elimina, domande. L'assistente riceve titoli, orari e categorie di una finestra di tempo, senza note e indirizzi. Ogni azione passa da una conferma, con Annulla.
5. `deciso` Esempi toccabili sotto il campo al posto di "Come dettare". Tasto fotocamera per locandine e inviti. Su Android zenit nel menu "Condividi".
6. `deciso` Risposta strutturata (schema JSON delle azioni) al posto del blocco di testo; il blocco `#zenit` resta per incolla e link.
7. `deciso` Modelli: Haiku 5.5 per l'inserimento semplice, Sonnet 5.6 per le richieste che toccano elementi esistenti.
8. `deciso` Dove: nel foglio Nuovo e, su schermi larghi, in una barra di comando in alto.
9. `da decidere` Worker `zenit` con la chiave del proprietario: spegnerlo o tenerlo per un futuro servizio con account.
10. `da decidere` Chiave su più dispositivi: inserita su ognuno oppure trasportata in modo protetto.
11. `rinviato` Dalla chat di Claude, da Gemini, casella in arrivo su Dropbox.

## 7. Trasferimento da Google Calendar

1. `rinviato` Tutti gli eventi futuri passano in zenit; il pregresso viene archiviato in .ics e .xlsx.
2. Passi: elenco dei calendari e scelta, estrazione completa, archivio del pregresso, file di importazione per gli eventi futuri, controlli automatici, prova su un profilo vuoto, backup dell'app, importazione vera, periodo di doppio controllo con Google lasciato intatto.
3. Controlli prima dell'importazione: conteggi per calendario e per mese, serie ripetute confrontate occorrenza per occorrenza sui 12 mesi successivi, eventi di più giorni e di tutto il giorno, cambio dell'ora legale, avvisi.
4. `rinviato` Data da cui un evento conta come futuro, calendari da includere, categoria di arrivo per ogni calendario.
5. Da verificare nel codice: filtro per data nell'importazione .ics, nessun doppione se si importa due volte, regole di ripetizione di Google non previste (ad esempio "ultimo venerdì del mese").

## 8. Account nautargo (futuro)

1. `da progettare` Un solo account per più app (zenit, folio, altre collegabili), quando zenit si aprirà a persone esterne.
2. A cosa serve: condividere calendari, vedere quelli altrui sovrapposti al proprio e ad altri (come il selettore dei calendari di Teams), sincronizzazione propria al posto di Dropbox, casella in arrivo, assistente pagato dal servizio invece che con chiave propria.
3. Da tenere aperto fin d'ora: l'assistente dietro un solo punto del codice (oggi chiave propria, domani account), identificativi stabili degli elementi, nessun dato che dia per scontato un solo proprietario.

## 9. Vista a 5 giorni

1. `deciso` Schermi larghi: quattro tasti Giorno, 5 giorni, Settimana, Mese (i 3 giorni restano col pizzico). Telefono: il tasto Giorno, toccato di nuovo, passa a 3 e poi a 5 giorni.
2. `da fare` In 5 giorni le frecce saltano di una settimana (oggi avanzano di 5 giorni di calendario).

