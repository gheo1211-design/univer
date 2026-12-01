# Football Academy Kids ⚽

PWA in italiano per insegnare il calcio ai bambini dai 6 ai 12 anni: regole, campo, ruoli, tecnica, tattica, formati giovanili e fair play.

## Funzionalità
- **Percorso formativo**: 10 moduli, 32 lezioni con schede animate, lettura vocale e quiz finale.
- **Campo interattivo (Lavagna tattica)**: calcio a 5/7/9/11, moduli, trascinamento giocatori, corse disegnate, passaggi animati con intercetti, linea del fuorigioco.
- **8 minigiochi** con situazioni generate proceduralmente e difficoltà adattiva: posizione, passaggio, fuorigioco, smarcamento, portiere, organizzazione squadra, falli, simulazione di partita.
- **Allenamento pratico**: 14 esercizi reali filtrabili per età, difficoltà e obiettivo, con animazione, istruzioni vocali passo-passo, timer e indicazioni di sicurezza.
- **Gamification**: XP, livelli, missioni giornaliere, serie di giorni, 17 medaglie, avatar personalizzabile con oggetti sbloccabili, card giocatore.
- **Area genitori** (protetta da domanda o PIN): grafici di XP e tempo, avanzamento, precisione per gioco, impostazioni voce, gestione profili, esportazione e cancellazione dati.
- **Privacy**: nessun server, account, pubblicità o tracciamento. Solo soprannome, età, avatar e progressi in `localStorage`.

## Comandi
```bash
npm install
npm run dev       # sviluppo
npm test          # test unitari (Vitest)
npm run build     # build di produzione + service worker offline in dist/
npm run preview   # anteprima della build
```
Per installarla: aprire la build servita in HTTPS e usare “Aggiungi a Home” (iPhone/iPad, Safari) o “Installa app” (Chrome/Edge su PC).

## Fonti
- IFAB, Laws of the Game 2025/26 (portiere: 8 secondi → calcio d’angolo) e modifiche 2026/27 (conto alla rovescia di 5 s su rimesse laterali e calci di rinvio).
- FIGC – Settore Giovanile e Scolastico, Comunicato Ufficiale n.1 e regolamenti di categoria: Pulcini 7c7 senza fuorigioco, Esordienti 9c9 con fuorigioco solo in area di rigore, Giovanissimi 11c11.

Le misure dei campi ridotti sono indicative: le regole delle categorie giovanili cambiano ogni stagione, quindi fa fede il Comunicato Ufficiale in vigore.
