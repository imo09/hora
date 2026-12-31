# zenit 2.2

Calendario calmo e locale di nautargo (prima "hora", e prima ancora "marea"). File sorgente unico: `src/zenit.jsx` (React, generato da `src/parts/`), stile in `src/style.css`.

## Novità della 2.2

1. Nuovo marchio "Zeta e sole": la z con il sole nel punto più alto; nella scritta la stessa z, sottile, e lo stesso sole sulla i. Icona a colore pieno (di riserva quella su fondo scuro). File in `marchio/zenit/`.
2. Splash nuovo, di 2,6 secondi: il sole passa dalla z alla i e disegna la scritta. Resta fino al tocco e si spegne dalle Impostazioni, come prima.
3. Informazioni: icona e scritta affiancate.

## Novità della 2.1

1. Assistente con chiave propria: il campo del Nuovo diventa "Scrivi, detta o incolla" e, con il tasto "Chiedi all'assistente" (o Invio), la richiesta va all'API di Anthropic con la chiave dell'utente. L'assistente può aggiungere, spostare, modificare, eliminare e rispondere a domande ("cosa ho giovedì?", "trova due ore libere"). Un solo elemento nuovo compila il modulo; in tutti gli altri casi compare l'elenco "Ecco cosa farei", con una casella per ogni passo, e niente cambia prima di "Conferma". Dopo, un solo Annulla (anche Ctrl+Z) riporta tutto com'era.
2. Serie ripetute: l'assistente distingue "solo questa" occorrenza, "da qui in poi" e "tutta la serie", come l'eliminazione a mano.
3. Cosa viene inviato: la richiesta, i nomi delle categorie e titoli, date, orari e ripetizioni degli elementi da due settimane prima a sei mesi dopo (al massimo 300), più l'agenda dei 14 giorni successivi. Mai note, indirizzi e link. I dati vanno dal dispositivo ad Anthropic, senza altri server in mezzo.
4. Impostazioni > Assistente: guida in quattro passi con i collegamenti alla Claude Console (account, limite di spesa, chiave), campo per incollare la chiave con "Prova e salva", scelta del modello (Veloce = Haiku 5.5, Accurato = Sonnet 5.6), consumo stimato del mese, rimozione della chiave. Sparisce il campo "Codice per l'IA".
5. La chiave resta sul dispositivo (chiave locale `zenit.aikey`), fuori da backup e sincronizzazione. Per gli altri dispositivi si può chiudere con una parola d'ordine ("Proteggi e sincronizza"): la versione cifrata (PBKDF2 + AES-GCM) viaggia con i dati su Dropbox e si apre altrove con la stessa parola d'ordine. Non entra nei backup .json.
6. Foto e immagini: il tasto con la macchina fotografica manda all'assistente una locandina, un invito o una schermata (ridotta a 1.568 px) e ne ricava gli elementi.
7. Esempi toccabili al posto di "Come dettare": richieste per l'assistente e frasi per la dettatura.
8. Barra di comando sugli schermi da 1.180 px: campo "Chiedi o scrivi" in alto (Ctrl+K), che apre il Nuovo con la richiesta già inviata.
9. Condivisione da altre app (Android, app installata): zenit compare nel menu "Condividi" per testi e collegamenti, che arrivano nel campo del Nuovo.
10. Vista a 5 giorni: sugli schermi larghi ha il suo tasto accanto a Giorno, Settimana e Mese; sul telefono il tasto Giorno, toccato di nuovo, passa a 3 e poi a 5 giorni. Le frecce saltano di una settimana, sempre da lunedì a venerdì.
11. Tolto "Interpreta con IA" e il servizio su Cloudflare che lo serviva: il Worker è spento (sorgente in `worker/worker.js`, per memoria).
12. Test: nuova serie `test/v21.test.mjs` (contesto, passi, serie, cassaforte, modulo dell'SDK con API simulata, interfaccia).

### Come è fatto l'assistente

1. `src/parts/02b-assistant.jsx`: contesto (`aiContext`), istruzioni (`AI_SYSTEM`), schema della risposta (`AI_SCHEMA`: `reply` e `actions` con `op`, `ref`, `scope`, `occ_date`, `line`), passi (`aiPlan`) e applicazione (`aiApply`). Gli elementi viaggiano come righe nel formato dei blocchi (`itemLine`), con una sigla (`E1`, `E2`...) al posto dell'identificativo; di una modifica si applicano solo i campi che la riga cambia.
2. `src/ai/ai.js`: l'unico punto che parla con l'API, attraverso l'SDK ufficiale `@anthropic-ai/sdk` (uso dal browser dichiarato, risposta in formato rigido). Con il modello Accurato chiede anche la riserva lato server in caso di rifiuto; se l'API non la accetta riprova senza. Viene compilato in `assistente.js`, caricato solo al primo uso (circa 500 KB).
3. Modelli e prezzi di listino per la stima stanno in `AI_MODELS`. Per cambiare il modo di accesso (ad esempio un account al posto della chiave propria) basta sostituire `aiAsk`.

## Novità della 2.0

0. Nuovo nome e nuova identità: zenit, il sole che arriva al punto più alto. Logo in tracciati (`marchio/zenit/`), il punto della i è il sole con due cerchi; icona con il solo sole; splash con il sole che percorre l'arco e si ferma sopra la i. Tema chiaro pastello e tema scuro grafite. Indirizzo `https://zenit.nautargo.com`. Chiavi locali `zenit.*` (sullo stesso indirizzo quelle `hora.*` vengono riprese da sole), blocco di testo `#zenit` (`#hora` e `#marea` ancora accettati), file su Dropbox `/zenit.json`.
1. Ultima vista: la vista (Giorno, 3, 5 giorni, Settimana, Mese, Attività) resta salvata sul dispositivo e si riapre uguale. Al primo accesso su uno schermo da 1.180 px in su si parte dalla Settimana, altrimenti dal Giorno.
2. Zoom verticale del calendario a ore: da 760 px un cursore nella seconda riga della barra, in alternativa a Ctrl + rotella con il puntatore sul calendario (e al pizzico verticale su touch). L'altezza dell'ora resta salvata sul dispositivo. Nessun cursore orizzontale: per i giorni bastano i selettori in alto.
3. Barra estesa: da 760 px le opzioni di Oggi diventano tasti con etichetta (Filtro, Cerca, Vai a data, Oggi, frecce); da 1.180 px ci sono anche Nuovo, Impostazioni e il commutatore del tema chiaro o scuro. Sotto 760 px, e sul telefono in orizzontale, tutto resta com'era.
4. Clic destro (solo mouse): su un elemento Copia, Duplica, Modifica, Elimina; su una cella vuota Incolla qui (a quel giorno e a quell'ora) e Nuovo. Vale anche nel Mese, sui giorni e sull'elenco del giorno. Su touch la pressione lunga resta quella di sempre.
5. Tastiera: Ctrl o Cmd + C copia l'elemento selezionato, Ctrl + V lo incolla nella stessa posizione e lascia la copia selezionata per trascinarla, Canc o Backspace elimina con conferma, Ctrl + Z annulla l'ultimo incolla, duplica o elimina (un livello; l'avviso in basso ha anche il tasto Annulla). Col mouse un elemento aperto resta selezionato alla chiusura del riepilogo. Le scorciatoie non agiscono mentre si scrive o con un foglio aperto.
6. Riepilogo di un elemento: accanto alla matita le icone Duplica ed Elimina.
7. Serie ripetute: eliminando un'occorrenza si sceglie tra "Solo questo" (la serie salta quel giorno, nel file .ics diventa EXDATE), "Questo e i successivi" (la serie finisce all'occorrenza precedente, "Fino al") e "Tutta la serie". La copia di un'occorrenza è un elemento singolo, senza ripetizione e senza nota di folio. Le sveglie si eliminano intere, come prima.
8. Interpreta con IA (sostituito dall'assistente nella 2.1): nel Nuovo il testo andava a un servizio su Cloudflare e la risposta arrivava nell'elenco "Da aggiungere".
9. Dropbox: chiave dell'app inserita, quindi in Impostazioni > Sincronizzazione compare "Collega Dropbox". L'indirizzo di ritorno è quello da cui si apre l'app (origine e percorso), da registrare tra i Redirect URI dell'app Dropbox.
10. Test: nuova serie `test/v20.test.mjs` (serie, copia, vista salvata, barra estesa, clic destro, tastiera, IA).

## Novità della 1.9

1. Telefono in orizzontale: barra in alto su una sola riga (marchio, viste, Attività, elenco, sveglie, titolo, filtro, Oggi, frecce), così il calendario ha quasi tutta l'altezza.
2. Mese in orizzontale: sei settimane nell'altezza dello schermo; con il pannello del giorno i titoli nelle celle lasciano il posto alle icone; sui telefoni più stretti (sotto 760 px) l'elenco del giorno e i da fare stanno accanto alla griglia invece che sotto.
3. Pannello del giorno: il mese piccolo compare solo se c'è altezza (da 600 px) e mai accanto alla vista Mese, dove sarebbe un doppione.
4. Attività, fogli dal basso e modulo Nuovo più compatti in orizzontale; margini per la tacca dello schermo a sinistra e a destra.
5. Nella risposta alla 1.8: la modifica delle note di folio da hora resta in markdown semplice.

## Novità della 1.8

1. Nota in folio già nel modulo Nuovo e Modifica (riga "Nota in folio", "Crea o collega"): un Foglio nuovo nasce al salvataggio, oppure si sceglie una nota già legata o si incolla il collegamento di folio.
2. Anteprima della nota nel riepilogo: titolo, Quaderno e Gruppo, prime righe leggibili (titoli, elenchi, caselle), data dell'ultima modifica. Si aggiorna da sola quando la nota cambia in folio (anche con folio aperta in un'altra scheda) e quando si torna su hora. Con la matita (o un tocco sull'anteprima) si modifica il testo da hora, in markdown, e si salva direttamente in folio.
3. Come funziona: hora apre in modo invisibile `https://folio.nautargo.com/ponte.html` (folio 9.2). Le due app sono sullo stesso dominio, quindi il ponte vede i Fogli di folio di questo dispositivo: se folio è aperta chiede a lei, altrimenti lavora sull'archivio di folio. Se il ponte non risponde (folio mai aperta su questo dispositivo, senza rete, browser che lo blocca), hora mostra l'ultima anteprima salvata nell'elemento e apre folio come prima.
4. Colonna delle settimane nel Mese e nel mese piccolo: fondo più scuro e numeri in grassetto a contrasto, in chiaro e in scuro.
5. Nuovo: il testo di esempio nella barra è centrato in verticale rispetto al microfono.
6. Marchio Settimana (opzione E): sette giorni come colonne, oggi pieno con il punto ottone. Nello splash niente sottotitolo; sotto "nautargo" la versione dell'app.

## Novità della 1.7

1. Festività: aggiunto San Francesco d'Assisi (4 ottobre), di nuovo festa nazionale dal 2026 (legge 151/2025); negli anni precedenti resta un giorno normale.
2. Nota in folio: nel riepilogo di un evento o promemoria, "Aggiungi una nota in folio" crea un Foglio in folio (Gruppo "hora" del Quaderno aperto) o collega un Foglio esistente (in folio: menu del Foglio, Copia collegamento). Una serie ripetuta ha una sola nota; con "Anche agli altri N con questo titolo" la stessa nota va su più eventi separati. Dal Foglio, "Apri in hora" riapre l'elemento. Indirizzi: `https://folio.nautargo.com/#hora?id=...&t=titolo&q=quando` (crea o riapre), `#foglio=<id>` (apre un Foglio), `https://hora.nautargo.com/#nota=<id>` (ritorno in hora).
3. Da fare del giorno: lista semplice per giorno, separata dagli eventi e salvata in hora (anche nella sincronizzazione e nei backup). Nella vista Giorno è una striscia che si apre in alto; nel Mese sta sotto il giorno scelto; su tablet e computer nel pannello del giorno. Tocco sul testo per modificarlo, "Sposta a domani i non fatti".
4. Numero di settimana (ISO): nell'angolo dell'intestazione di Giorno, 3, 5 giorni e Settimana ("S48"), in una colonna a sinistra del Mese, su una riga dedicata in Attività (scala Settimane), nel mese piccolo e nel pannello del giorno.
5. Tablet e computer: accanto al calendario il pannello del giorno con mese piccolo (giorni con elementi o da fare segnati), elementi e sveglie del giorno, da fare e prossimi giorni. Compare nel Mese e in Giorno e 3 giorni da 760 px, in 5 giorni e Settimana da 1.180 px. Nel Mese a pannello aperto le celle si allungano e mostrano i titoli. Larghezza massima dell'app portata a 1.680 px.
6. Marchio nuovo: la "h" è lo gnomone di una meridiana sull'orizzonte, il punto ottone è il sole; fa coppia con la "f" di folio. Splash, icone e favicon rifatti. Le alternative con animazione sono in `marchio/opzioni-marchio.html` (si rigenera con `node marchio/opzioni.mjs`).
7. Impostazioni dal marchio, senza l'ingranaggio.
8. Barra in alto: icone di Eventi e promemoria e di Sveglie accanto ad Attività; tolte dalle impostazioni.
9. Esporta: un solo pannello con formato (.json o .ics), cosa (tutto, eventi, promemoria, sveglie, da fare), categorie e periodo (sempre, da una data, intervallo), con il conteggio prima di scaricare. Un .json parziale, ripristinato, si aggiunge ai dati senza sostituirli.

## Novità della 1.6

1. Filtro: le caselle delle categorie si vedono sempre, anche quando sono spente. Erano invisibili per un difetto nei colori di base (alcune variabili rimandavano a se stesse), ora corretto: tornano visibili anche altri bordi e testi tenui.
2. Festività italiane: i giorni di festa sono colorati come il fine settimana, con il nome nell'intestazione della vista Giorno e nell'elenco del Mese; in Attività colorano la colonna, senza diventare una barra. Si spengono da Impostazioni > Calendario. Pasqua e Lunedì dell'Angelo sono calcolati, le altre dodici date sono fisse.
3. Alba e tramonto: le righe tratteggiate stanno sopra le celle, quindi si vedono sempre.
4. Oggi ha un angolo ottone: tenendolo premuto si aprono Oggi, Vai a data e Cerca.
5. Impostazioni dal marchio in alto a sinistra; l'ingranaggio è sparito e, sugli schermi stretti, anche la lente (Cerca resta nel menu di Oggi).
6. Titolo del periodo: si accorcia da "Settembre 2026" a "set 2026" e "set 26" quando lo spazio non basta, invece di tagliarsi.

## Novità della 1.5

1. Dropbox: un solo dispositivo modifica alla volta. Gli altri collegati sono in sola lettura (etichetta "Sola lettura" in alto); al primo tentativo di modifica (+, maniglie, matita, sveglie, categorie, importazioni) chiedono se proseguire da lì, e l'altro passa in sola lettura. Impostazioni > Sincronizzazione > Sincronizza allinea ai dati su Dropbox; avviene da solo all'apertura e ogni 5 minuti.
2. Tocco su un evento o promemoria: riepilogo chiaro con tutte le informazioni; la matita in alto a destra apre la modifica. Le sveglie si aprono direttamente in modifica.
3. Nuovo evento con pressione lunga su uno spazio vuoto: parte da quell'ora, trascinando in basso si sceglie la durata.
4. Maniglia inferiore: l'orario di fine compare sotto la maniglia mentre si trascina.
5. Vista Giorno: gli elementi lasciano libera una fascia stretta a destra, per toccare e creare anche accanto.
6. Celle orarie tutte uguali: restano solo le righe tratteggiate di alba e tramonto.
7. Elementi piccoli: icona centrata in verticale e in orizzontale.
8. Cerca: testo, Vai a data e intervallo di date, con elenco di eventi, promemoria e sveglie filtrabile per tipo e categoria.
9. Sveglie suggerite: dopo "Nascondi" si riaprono con "Mostra le sveglie suggerite".
10. Rotazione: l'app installata si sblocca in orizzontale anche se era stata installata in verticale.
11. Calendario: tolta la riga vuota sotto l'intestazione dei giorni con lo scorrimento continuo; intestazione più bassa.

## Novità della 1.4

1. Calendario a griglia: ogni ora è una cella arrotondata su un fondo più scuro, da 1 a 7 giorni; il mese è una griglia di giorni dove il mese guardato è pieno e gli altri giorni restano vuoti.
2. Tema chiaro, scuro o automatico (Impostazioni > Aspetto), senza lampo di colore all'apertura.
3. Rotazione: l'app installata si può usare anche in orizzontale.
4. Intestazioni dei giorni leggibili anche sul telefono: "lun 26" nei 5 giorni, "L 26" più piccolo nei 7 giorni.
5. Colonne strette (5 e 7 giorni sul telefono) e celle del mese: solo l'icona colorata degli elementi, al massimo 3, poi "...".
6. Eventi di tutto il giorno: pressione lunga (o trascinamento col mouse) e spostamento su un altro giorno.
7. Blocco nuovo disegnato nel calendario: si completa con un tocco sul blocco o con il +; un tocco su una maniglia apre, trascinarla cambia la durata.
8. Vai a data in tre tocchi (anno, mese, giorno), anche con la pressione lunga su titolo, Oggi e frecce.
9. Attività ha la stessa forma delle viste, in tono ottone; pulsanti delle due righe in alto allineati a 40 px.
10. Schermata iniziale: resta finché non si tocca lo schermo, con il sottotitolo "ogni cosa a suo tempo"; si spegne dalle impostazioni.
11. Impostazioni riorganizzate su un solo fondo tenue: in alto Eventi e promemoria e Sveglie, poi Aspetto, Calendario, Categorie - Attività, Sincronizzazione, Dati.
12. Elenco: eventi e promemoria in fila, filtrabili per tipo, categoria e testo; sveglie a gruppi riordinabili, con interruttore, modelli suggeriti (Mattina, Medicinali, Lavoro, Riposo) e "Fino al".
13. Dati > Importa da un'altra app: istruzioni .md da copiare o scaricare per far convertire i dati a un'IA, poi riquadro per incollare il risultato.
14. Sincronizzazione con Dropbox predisposta (vedi sotto): manca solo la chiave dell'app.
15. Avviso "Nuova versione" con Ricarica quando viene pubblicato un aggiornamento (file `version.json`).

## Dropbox: cosa serve per attivarla

1. Su https://www.dropbox.com/developers/apps crea un'app: "Scoped access", accesso "App folder", nome ad esempio `zenit-nautargo`.
2. In Permissions abilita `files.content.write` e `files.content.read`, poi Submit.
3. In Settings > OAuth 2 > Redirect URIs aggiungi `https://zenit.nautargo.com/`. zenit usa come ritorno l'indirizzo da cui è aperta: se il dominio cambia, va aggiunto anche quello nuovo.
4. La "App key" (non serve il segreto: zenit usa PKCE) sta in `src/parts/07b-screens.jsx`, costante `DBX_KEY`: dalla 2.0 è già inserita. Per cambiarla: modifica la costante, poi `npm test` e pubblica.
5. In zenit: Impostazioni > Sincronizzazione > Collega Dropbox. I dati vanno nel file `/Apps/<nome app>/zenit.json`, con il dispositivo che sta modificando; gli altri sono in sola lettura finché non prendono il controllo.

## Novità della 1.3

1. Durata dal calendario: con le maniglie visibili si trascinano subito (prima si perdeva il primo tocco); un elemento già selezionato si sposta senza pressione lunga.
2. Intestazione dei giorni su una riga, secondo lo spazio: "giovedì 22 ottobre 2026" nella vista Giorno, "gio 22/10" in 3 giorni e Settimana, "gio 22" o "G 22" se stretta; oggi in evidenza. Sopra, il mese o i mesi guardati.
3. Barra in alto: marchio a sinistra, viste solo con icone quando i nomi non ci stanno, Attività scura con barre ottone, comandi della seconda riga uniformi (filtro, Oggi, frecce accoppiate).
4. Attività: scorrimento infinito, senza frecce; Oggi e Vai a data. Il titolo segue il periodo visibile.
5. Sovrapposizioni: eventi e promemoria alla stessa ora si dividono la colonna e si allargano negli spazi liberi; se la colonna è stretta vanno a cascata, con titolo e ora su una riga. Gli eventi di più giorni senza orario sono una barra continua.

## Novità della 1.2

1. Alba e tramonto: la notte è velata d'azzurro con bordo a puntini; la sveglia è una riga prugna con l'icona; l'ora attuale resta ottone.
2. Pizzico: 1, 3, 5, 7 giorni sempre (prima il 5 giorni mancava nel fine settimana); nel fine settimana il 5 giorni parte dal lunedì che arriva.
3. Scorrimento: di base si passa al periodo precedente o successivo (anche nei 5 giorni). Impostazioni > Calendario > Scorrimento continuo lo rende uno scroll libero in Giorno, 3, 5, Settimana (orizzontale) e Mese (verticale, per settimane). Attività scorre sempre.
4. Impostazioni in blocchi staccati con fondo tenue e icone.
5. Attività è un pulsante a sé, scuro (il negativo delle viste), accanto alle viste del calendario. Sul telefono le viste mostrano solo l'icona, tranne quella attiva.
6. Icone nei campi del Nuovo / Modifica.
7. Voce: grammatica semplice descritta in `VOCE.md` (fasce orarie, durate, numeri a parole, parti del giorno, categoria, indirizzo, note, "salva" finale). Esempi toccabili in "Come dettare".

## Dove stanno i file

1. Radice del repository `imo09/zenit`: il sito pubblicato (index.html, manifest, sw.js, icone, CNAME, `.nojekyll`).
2. Cartella `sorgenti/` dello stesso repository: questi sorgenti. Dopo una modifica: `cd sorgenti`, `npm test`, poi copia il contenuto di `dist/` nella radice (tranne CNAME).

## Comandi

1. `npm install` una volta sola.
2. `npm run build` crea la cartella `dist/` pronta per GitHub Pages.
3. `npm test` rifà il build ed esegue i test (motore, rendering, gesti touch, 5 giorni, una serie per versione).

## Pubblicazione su zenit.nautargo.com

1. Crea su GitHub il repository `zenit`.
2. Carica nella radice del repository tutti i file del pacchetto `zenit-sito-2.0.zip` (index.html, manifest, sw.js, icone, CNAME).
3. In Settings > Pages scegli il ramo `main` e la cartella `/ (root)`.
4. Su Aruba aggiungi un record CNAME: nome `zenit`, valore `imo09.github.io`.
5. Torna in Settings > Pages, attendi il controllo del dominio e attiva "Enforce HTTPS".

I dati di un indirizzo restano su quell'indirizzo: se usavi hora su hora.nautargo.com, esporta il backup (.json) da lì e ripristinalo in zenit.

## Formato del blocco per Claude

Prima riga `#zenit` (`#hora` e `#marea` sono ancora accettati), poi una riga per elemento, campi separati da `|`:

```
#zenit
13/10 07:00-07:45 | Corsa | evento | Personale | ripete mar gio sab
14/10 18:30 | Spesa | promemoria | Casa | avviso 30 minuti
23/10-25/10 | Lisbona | evento | Personale › Viaggio Lisbona | link: https://...
23/10-24/10 22:00-08:30 | Volo notturno | evento | Personale
13/10 06:45 | Sveglia | sveglia | ripete lun mar mer gio ven
```

1. Campo 1: data `GG/MM` (anno facoltativo), intervallo `GG/MM-GG/MM` per più giorni, poi l'ora `HH:MM` o `HH:MM-HH:MM`. Con intervallo e orario, l'evento va dal primo giorno all'ora di inizio fino all'ultimo giorno all'ora di fine.
2. Campo 2: titolo. Campo 3: `evento`, `promemoria` o `sveglia`. Campo 4: categoria, con `›` per la sottocategoria (le sveglie non hanno categoria).
3. Campi facoltativi: `ripete ...`, `avviso ...`, `indirizzo: ...`, `link: ...`, `note: ...`.
4. Una riga senza `|` viene letta come testo naturale (es. `dentista giovedì 15:30 #casa`).
5. Link diretto: `https://zenit.nautargo.com/#aggiungi=` seguito dal blocco codificato (encodeURIComponent).

## Importare da Google Calendar

Impostazioni > Importa calendario: accetta il singolo `.ics` oppure il `.zip` scaricato da Google (Takeout o "Esporta" nelle impostazioni di Google Calendar). Ogni calendario diventa una categoria; il calendario principale (con l'indirizzo email come nome) va in "Non assegnate". Gli elementi già presenti sono proposti spenti.
