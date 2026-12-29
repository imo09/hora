# zenit 2.0 - Backlog

Raccolta delle modifiche concordate dopo hora 1.9.

Stato: `fatto` = già sul ramo di lavoro, `deciso` = si può sviluppare, `da decidere` = manca una scelta, `da progettare` = serve un disegno prima.

## 0. Stato al passaggio di consegne

1. Repository: `imo09/zenit` (prima `imo09/hora`). Sito: `https://zenit.nautargo.com` (CNAME già aggiornato su `main`).
2. Ramo di lavoro: `claude/exciting-carson-lpylt2`, ripartito da `claude/jolly-hamilton-zdxwhw`, senza pull request. Contiene tutto ciò che qui è segnato `fatto`. Il sito pubblicato è ancora la 1.9.
3. Sul ramo l'app si chiama zenit: nome, logo, icone, splash, temi, chiavi locali, prefisso del blocco. `VERSION` 2.0. `npm test` passa per intero (11 gruppi).
4. Prossimo passo: chiudere i punti `da decidere` delle sezioni 1 e 2, poi una sola pull request con tutto. Dopo la pubblicazione: caricare `worker/worker.js` sul Worker (risponde `#zenit`; l'app accetta già entrambi i prefissi).
5. Worker Cloudflare `zenit` attivo su `https://zenit.nautargo.workers.dev`, con chiave API inserita e provato dal vivo. Sorgente in `worker/worker.js`; variabile `MODEL` = `claude-haiku-5-5`; origini ammesse: `hora.nautargo.com`, `zenit.nautargo.com`, `localhost`.

## 1. Nome e identità

1. `deciso` Nuovo nome: zenit, sempre minuscolo. Concetto: il sole che arriva al punto più alto. Tono calmo, in famiglia con folio e sestante.
2. `deciso` Logo "Punto alto 1": scritta minuscola in Outfit 300 con la t ridisegnata, alta quanto la z (tratto in cima, 4 a sinistra e 15 a destra dell'asta, piede curvo). Il punto della i è il sole, rialzato, con due cerchi sottili.
3. `fatto` File del logo in `marchio/zenit/`, con le lettere già convertite in tracciati (nessun carattere da caricare): `logo-chiaro.svg`, `logo-scuro.svg`, `icona-chiaro.svg`, `icona-scuro.svg`, `icona-piccola-*.svg`, `splash.html`.
4. Misure del logo (corpo 100, linea di base a y = 0): fascia delle lettere da 0 a -47; asta 7; sole in (167,9; -82,3) raggio 7,2, colore `#F2A541`; cerchi di raggio 15,2 e 24,2, tratto 1,6, opacità 0,40 e 0,18; riquadro `-30 -119.5 272.6 137.5`.
5. `fatto` Icona dell'app: solo il sole con i due cerchi, centrato, su fondo `#FCFBF9` (chiaro) o `#181B21` (scuro). Sotto i 32 px un solo cerchio (file `icona-piccola-*`). Generate dal build su fondo chiaro: `favicon.svg` (un cerchio, fondo che segue il tema del sistema), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`.
6. `fatto` Splash: compare un arco grigio intero sopra la scritta (ellisse di semiassi 187,9 e 49,4, da sinistra della z fino oltre la t); il sole lo percorre da sinistra e si ferma sopra la i; l'arco sparisce; solo dopo nascono i due cerchi, che restano. Riferimento funzionante: `marchio/zenit/splash.html` (6 secondi: arco 0,2 - 0,7 s, corsa 0,8 - 3,6 s, arco via entro 4,5 s, cerchi 4,5 - 6,0 s). Sotto la scritta resta "nautargo" e la versione. Con movimento ridotto: stato finale fermo.
7. `fatto` Tema scuro: grafite, non nero (fondo `#0F1115`, finestra `#181B21`, righe `#2A2F38`, testo `#F2F0EA`, testo tenue `#A4A9B4`; eventi `#1E3246` / `#B4DBFF`, `#45291A` / `#FFC9A6`, `#2E2A45` / `#D4CCFF`).
8. `fatto` Tema chiaro: pastello (fondo `#EEF1F6`, finestra `#FCFBF9`, righe `#E3E6EC`, testo `#232936`, testo tenue `#5F6878`; eventi azzurro `#D6E6F8` / `#1D3E5E`, albicocca `#FFE0CC` / `#7A3410`, lavanda `#E5DFF6` / `#3F3170`).
9. `da decidere` Colore d'accento dell'interfaccia: l'ambra del logo `#F2A541` oppure l'arancio dei mock dei temi (`#F47B45` chiaro, `#FF7A33` scuro). Nel codice sono le variabili `--acc*` di `src/style.css`; il sole e "oggi" usano `--sun*` (ambra) in ogni caso. Provvisorio sul ramo: arancio, con testo scuro sui pulsanti pieni (contrasto 5,39 in chiaro e 6,64 in scuro; con l'ambra sarebbe 7,10 e 8,41; il testo bianco si fermerebbe a 2,70 sull'arancio e a 2,05 sull'ambra).
10. `da decidere` Carattere dell'interfaccia: resta Space Grotesk oppure passa a Outfit, come il logo. Nel codice è la variabile `--font`; provvisorio sul ramo: Space Grotesk. I numeri (ore, settimane) restano in Space Mono.

## 2. Repository e dominio

1. `fatto` Cambio di nome del repository e `CNAME` sul nuovo dominio.
2. `fatto` Aggiornati con l'identità: `manifest.webmanifest` (nome, colori), `sw.js` (cache `zenit-2.0`), icone e favicon, titolo e testi con il nome (italiano e inglese), `README.md`, `VOCE.md`, nomi dei file esportati, prefisso del blocco di testo (`#zenit`, accettando ancora `#hora` e `#marea`), campi `X-ZENIT-*` nei file .ics (letti anche `X-HORA-*`), file su Dropbox `/zenit.json`. Sorgente del Worker aggiornato (`#zenit`), da caricare su Cloudflare dopo la pubblicazione. Il build scriveva ancora `hora.nautargo.com` nel CNAME di `dist/`: corretto.
3. `da decidere` I dati restano legati all'indirizzo: quelli salvati dal browser su `hora.nautargo.com` non compaiono su `zenit.nautargo.com`. Servono un backup (.json) dal vecchio indirizzo, finché risponde, e il ripristino sul nuovo. `fatto` per lo stesso indirizzo: le chiavi sono `zenit.*` e quelle `hora.*` vengono lette se le nuove mancano. Resta da decidere il passaggio tra i due indirizzi: (a) backup a mano dal vecchio indirizzo, (b) pagina di trasloco servita su `hora.nautargo.com`, (c) lettura automatica da zenit attraverso una pagina ponte sul vecchio indirizzo. Per (b) e (c) `hora.nautargo.com` deve tornare a rispondere (oggi GitHub Pages serve solo il nuovo dominio).
4. `da fare in folio` Il ponte `https://folio.nautargo.com/ponte.html` e i collegamenti di ritorno usano l'indirizzo di hora; vanno aggiornati in folio (origine ammessa `zenit.nautargo.com`, ritorno `https://zenit.nautargo.com/#nota=`). zenit riconosce già i collegamenti di ritorno con entrambi gli indirizzi. Restano con il vecchio nome, finché folio non cambia: l'indirizzo `#hora?id=...` di folio, il messaggio `{ hora: 1 }` verso il ponte, il Gruppo "hora" dove nascono i Fogli.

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
5. `da decidere` Ctrl+V quando il giorno dell'originale non è visibile: oggi incolla sul primo giorno visibile alla stessa ora; alternativa, sempre sulla data originale.

## 6. Inserimento con l'IA

1. `fatto` Dall'app: "Interpreta con IA" nel modulo Nuovo manda il testo al Worker (`AI_URL`) e riceve un blocco di righe che passa dalla stessa conferma dell'importazione. Campo facoltativo "codice di accesso" nelle Impostazioni (segreto `ACCESS_CODE` del Worker, oggi non impostato).
2. `fatto` Worker provato dal vivo: frase semplice, frase con tre elementi, richiesta di modifica (torna vuoto). Non ancora provato dal sito pubblicato.
3. `deciso` Modello Haiku 5.5, sostituibile con Sonnet 5.6 dalla variabile `MODEL`.
4. `da fare` Foto e locandine: il Worker accetta già un'immagine (`image: { type, data }`), manca il comando nell'app.
5. `da progettare` Dalla chat di Claude, scritta o vocale. Subito: Claude risponde con il link `#aggiungi=` e l'elemento si conferma con un tocco. Poi: connettore che scrive in una "casella in arrivo" su Dropbox.
6. `da progettare` Da Gemini con "Ok Google" su Android: da verificare cosa permette oggi. Strada sicura: l'evento dettato finisce in un calendario Google dedicato e un Worker lo sposta nella casella in arrivo.
7. `da progettare` Casella in arrivo: file separato nella cartella Dropbox dell'app, solo in aggiunta, così non tocca la regola "un solo dispositivo modifica".

## 7. Trasferimento da Google Calendar

1. `da fare` Tutti gli eventi futuri passano in zenit; il pregresso viene archiviato in .ics e .xlsx.
2. Passi: elenco dei calendari e scelta, estrazione completa, archivio del pregresso, file di importazione per gli eventi futuri, controlli automatici, prova su un profilo vuoto, backup dell'app, importazione vera, periodo di doppio controllo con Google lasciato intatto.
3. Controlli prima dell'importazione: conteggi per calendario e per mese, serie ripetute confrontate occorrenza per occorrenza sui 12 mesi successivi, eventi di più giorni e di tutto il giorno, cambio dell'ora legale, avvisi.
4. `da decidere` Data da cui un evento conta come futuro, calendari da includere, categoria di arrivo per ogni calendario.
5. Da verificare nel codice: filtro per data nell'importazione .ics, nessun doppione se si importa due volte, regole di ripetizione di Google non previste (ad esempio "ultimo venerdì del mese").
