import type { Skill } from '../lib/progress';
import { A, GK, H, REF, type Scene } from '../lib/scene';

export interface Question {
  q: string;
  options: string[];
  answer: number;
  explain: string;
  d: 1 | 2 | 3;
}

export interface Card {
  title: string;
  text: string;
  scene?: Scene;
}

export interface Lesson {
  id: string;
  title: string;
  icon: string;
  cards: Card[];
  quiz: Question[];
}

export interface Module {
  id: string;
  title: string;
  icon: string;
  color: string;
  skill: Skill;
  minAge: number;
  lessons: Lesson[];
}

/* Fonti: IFAB Laws of the Game 2025/26 e modifiche 2026/27; FIGC-SGS Comunicato Ufficiale n.1 e regolamenti di categoria. */

export const MODULES: Module[] = [
  {
    id: 'regole',
    title: 'Le regole del gioco',
    icon: '📜',
    color: '#f59e0b',
    skill: 'regole',
    minAge: 6,
    lessons: [
      {
        id: 'reg-1',
        title: 'Come si fa gol',
        icon: '🥅',
        cards: [
          {
            title: 'Lo scopo del gioco',
            text: 'Due squadre giocano con un pallone. Vince chi fa più gol! Si segna quando il pallone entra nella porta avversaria.',
            scene: { ball: [[60, 34], [80, 30], [104.5, 33]], actors: [H('9', [58, 36], [78, 32], [92, 32]), GK('away', [103, 34], [103, 34], [102, 31])], arrows: [{ from: [80, 30], to: [105, 33], kind: 'shot', at: 0.4 }] },
          },
          {
            title: 'Tutto il pallone oltre la linea',
            text: 'È gol solo se il pallone supera TUTTO la linea di porta, tra i pali e sotto la traversa. Se tocca ancora la linea, il gioco continua.',
            scene: { zoom: 'right', highlights: [{ kind: 'line', x1: 105, y1: 30.3, x2: 105, y2: 37.7, label: 'Linea di porta', color: '#facc15' }], ball: [[100, 34], [104.9, 34], [104.9, 34], [106, 34]] },
          },
          {
            title: 'Solo il portiere usa le mani',
            text: 'Il portiere può prendere il pallone con le mani, ma solo dentro la sua area di rigore. Tutti gli altri giocano con piedi, testa e corpo, ma non con braccia e mani.',
            scene: { zoom: 'right', highlights: [{ kind: 'rect', x: 88.5, y: 13.84, w: 16.5, h: 40.32, label: 'Qui il portiere può usare le mani', color: '#22c55e' }], actors: [GK('away', [103, 34], [100, 30], [103, 34])] },
          },
          {
            title: 'L’arbitro',
            text: 'L’arbitro fa rispettare le regole e decide con il fischietto. Le sue decisioni si rispettano sempre, anche quando non siamo d’accordo.',
            scene: { actors: [REF([52, 30], [58, 36], [52, 30])] },
          },
        ],
        quiz: [
          { q: 'Quando è gol?', options: ['Quando il pallone tocca la linea', 'Quando il pallone supera tutto la linea di porta', 'Quando il pallone tocca il palo'], answer: 1, explain: 'Il pallone deve superare completamente la linea di porta, tra i pali e sotto la traversa.', d: 1 },
          { q: 'Chi può usare le mani?', options: ['Tutti i giocatori', 'Solo il capitano', 'Solo il portiere, nella sua area'], answer: 2, explain: 'Il portiere può usare le mani solo nella propria area di rigore.', d: 1 },
          { q: 'Il pallone è sulla linea laterale, metà dentro e metà fuori. È ancora in gioco?', options: ['Sì, è ancora in gioco', 'No, è fuori'], answer: 0, explain: 'Le linee fanno parte del campo: il pallone è fuori solo quando supera tutta la linea.', d: 2 },
        ],
      },
      {
        id: 'reg-2',
        title: 'Falli e cartellini',
        icon: '🟨',
        cards: [
          {
            title: 'Cos’è un fallo',
            text: 'È fallo quando un giocatore sgambetta, spinge, trattiene, colpisce, salta addosso o tocca il pallone con la mano o il braccio di proposito. In questi casi l’arbitro dà un calcio di punizione diretto.',
            scene: { actors: [H('7', [50, 30], [55, 32]), A('4', [58, 36], [55, 33])], ball: [[51, 30], [56, 32]] },
          },
          {
            title: 'Punizione indiretta',
            text: 'Per il gioco pericoloso (ad esempio il piede alto vicino alla testa) o per l’ostruzione senza contatto, l’arbitro dà una punizione indiretta: per fare gol, il pallone deve toccare un altro giocatore.',
          },
          {
            title: 'Fallo in area = rigore',
            text: 'Se un difensore commette un fallo da punizione diretta dentro la propria area di rigore, l’arbitro assegna un calcio di rigore.',
            scene: { zoom: 'right', highlights: [{ kind: 'rect', x: 88.5, y: 13.84, w: 16.5, h: 40.32, label: 'Area di rigore', color: '#ef4444' }], actors: [H('9', [92, 34], [95, 34]), A('5', [97, 36], [95, 35])] },
          },
          {
            title: 'I cartellini',
            text: 'Il cartellino giallo è un’ammonizione. Due gialli fanno un rosso: il giocatore esce e non rientra. Nel calcio giovanile FIGC esiste anche il cartellino verde, che premia i gesti di fair play!',
          },
          {
            title: 'Il portiere e gli 8 secondi',
            text: 'Dal 2025 il portiere può tenere il pallone in mano al massimo 8 secondi. Se lo tiene di più, l’arbitro dà un calcio d’angolo agli avversari.',
          },
        ],
        quiz: [
          { q: 'Un difensore fa lo sgambetto all’attaccante dentro la sua area. Cosa succede?', options: ['Rimessa laterale', 'Calcio di rigore', 'Niente'], answer: 1, explain: 'Un fallo da punizione diretta nella propria area di rigore diventa calcio di rigore.', d: 1 },
          { q: 'A cosa serve il cartellino verde?', options: ['A punire chi protesta', 'A premiare un gesto di fair play', 'A cambiare un giocatore'], answer: 1, explain: 'Nel calcio giovanile il cartellino verde premia i comportamenti corretti.', d: 1 },
          { q: 'Il portiere tiene il pallone in mano per più di 8 secondi. Cosa decide l’arbitro?', options: ['Punizione indiretta', 'Calcio d’angolo agli avversari', 'Cartellino rosso'], answer: 1, explain: 'Dalla stagione 2025/26 (IFAB) la sanzione è il calcio d’angolo per gli avversari.', d: 3 },
          { q: 'Su punizione indiretta calci direttamente in porta senza che nessuno tocchi il pallone. È gol?', options: ['Sì', 'No, si riprende con un calcio di rinvio'], answer: 1, explain: 'Sull’indiretta il pallone deve toccare un altro giocatore prima di entrare in porta.', d: 3 },
        ],
      },
      {
        id: 'reg-3',
        title: 'Il fuorigioco',
        icon: '🚩',
        cards: [
          {
            title: 'Cosa vuol dire',
            text: 'Sei in fuorigioco se, quando il compagno ti passa il pallone, sei nella metà campo avversaria e più vicino alla porta avversaria sia del pallone sia del penultimo avversario.',
            scene: { zoom: 'right', offsideLine: 85, actors: [H('10', [70, 30]), H('9', [90, 38], [92, 38]), A('4', [85, 30]), A('5', [84, 44]), GK('away', [102, 34])], ball: [[70, 30], [70, 30], [92, 38]], arrows: [{ from: [70, 30], to: [91, 38], kind: 'pass', at: 0.5 }] },
          },
          {
            title: 'Il penultimo avversario',
            text: 'Di solito l’ultimo avversario è il portiere, quindi il penultimo è l’ultimo difensore. La linea immaginaria che passa da lui si chiama linea del fuorigioco.',
            scene: { zoom: 'right', offsideLine: 86, actors: [A('3', [86, 20]), A('4', [80, 32]), A('5', [82, 46]), GK('away', [102, 34])] },
          },
          {
            title: 'In linea è regolare',
            text: 'Se sei esattamente in linea con il penultimo difensore, o dietro il pallone, non sei in fuorigioco. Anche nella tua metà campo non c’è mai fuorigioco.',
            scene: { zoom: 'right', offsideLine: 86, actors: [H('9', [86, 40]), A('4', [86, 30]), GK('away', [102, 34]), H('8', [74, 28])], ball: [[74, 28], [74, 28], [86, 40]] },
          },
          {
            title: 'Quando non c’è mai',
            text: 'Non c’è fuorigioco se ricevi direttamente da una rimessa laterale, da un calcio d’angolo o da un calcio di rinvio. E stare in fuorigioco non è fallo se non partecipi all’azione.',
          },
          {
            title: 'Nel calcio dei bambini',
            text: 'Con i Pulcini (calcio a 7) il fuorigioco non si applica. Con gli Esordienti (calcio a 9) vale solo dentro l’area di rigore. Dai Giovanissimi in poi, nel calcio a 11, vale la regola completa.',
            scene: { format: 9, highlights: [{ kind: 'rect', x: 52, y: 7.5, w: 13, h: 30, label: 'Esordienti: fuorigioco solo qui', color: '#f97316' }] },
          },
        ],
        quiz: [
          { q: 'Ricevi il pallone da una rimessa laterale e sei oltre tutti i difensori. È fuorigioco?', options: ['Sì', 'No, su rimessa laterale non c’è fuorigioco'], answer: 1, explain: 'Rimessa laterale, calcio d’angolo e calcio di rinvio non creano mai fuorigioco.', d: 2 },
          { q: 'Sei in linea con il penultimo difensore quando parte il passaggio. Sei…', options: ['In fuorigioco', 'In posizione regolare'], answer: 1, explain: 'In linea è sempre regolare.', d: 1 },
          { q: 'In quale categoria il fuorigioco non si applica?', options: ['Pulcini (calcio a 7)', 'Giovanissimi (calcio a 11)', 'Serie A'], answer: 0, explain: 'Nei regolamenti FIGC-SGS dei Pulcini il fuorigioco non è previsto.', d: 2 },
          { q: 'Cosa conta per il fuorigioco: dove sei quando il compagno calcia o quando ricevi?', options: ['Quando ricevi', 'Quando il compagno tocca il pallone'], answer: 1, explain: 'La posizione si valuta nel momento in cui il compagno gioca il pallone.', d: 3 },
        ],
      },
      {
        id: 'reg-4',
        title: 'Rimesse e riprese',
        icon: '🔄',
        cards: [
          {
            title: 'Rimessa laterale',
            text: 'Quando il pallone esce dalla linea laterale, la squadra che non l’ha toccato per ultima fa la rimessa: con due mani, da dietro la testa, con i piedi a terra sulla linea o fuori dal campo.',
            scene: { actors: [H('2', [52, 68.6]), H('7', [56, 60], [60, 62])], ball: [[52, 68], [52, 68], [60, 62]], arrows: [{ from: [52, 68], to: [60, 62], kind: 'pass', at: 0.4 }] },
          },
          {
            title: 'Calcio d’angolo',
            text: 'Se il pallone esce dalla linea di fondo toccato per ultimo da un difensore, gli attaccanti battono un calcio d’angolo dalla lunetta. Si può segnare direttamente!',
            scene: { zoom: 'right', actors: [H('11', [105, 0.5]), H('9', [96, 30], [99, 34]), A('5', [98, 32]), GK('away', [103, 34])], ball: [[104.5, 0.8], [104.5, 0.8], [99, 34]], arrows: [{ from: [104.5, 1], to: [99, 34], kind: 'pass', at: 0.4 }] },
          },
          {
            title: 'Calcio di rinvio',
            text: 'Se il pallone esce dalla linea di fondo toccato per ultimo da un attaccante, la squadra che difende batte il calcio di rinvio da dentro la propria area di porta.',
            scene: { zoom: 'right', highlights: [{ kind: 'rect', x: 99.5, y: 24.84, w: 5.5, h: 18.32, label: 'Area di porta', color: '#38bdf8' }], actors: [GK('away', [101, 30])], ball: [[101, 30], [101, 30], [85, 20]] },
          },
          {
            title: 'Calcio d’inizio e rimessa da parte dell’arbitro',
            text: 'Si comincia con il calcio d’inizio dal centro, anche dopo ogni gol. Se l’arbitro ferma il gioco senza un fallo, riprende con una rimessa: lascia cadere il pallone per un giocatore.',
            scene: { highlights: [{ kind: 'circle', cx: 52.5, cy: 34, r: 9.15, label: 'Cerchio di centrocampo', color: '#a3e635' }], ball: [[52.5, 34]] },
          },
          {
            title: 'Non perdere tempo!',
            text: 'Dalla stagione 2026/27 l’arbitro può mostrare un conto alla rovescia di 5 secondi se una squadra perde tempo nelle rimesse laterali o nei calci di rinvio.',
          },
        ],
        quiz: [
          { q: 'Come si batte una rimessa laterale?', options: ['Con i piedi', 'Con due mani da dietro la testa', 'Con una mano sola'], answer: 1, explain: 'Nel calcio a 11 si usano due mani, da dietro e sopra la testa, con i piedi a terra.', d: 1 },
          { q: 'Il difensore manda il pallone oltre la sua linea di fondo. Cosa si batte?', options: ['Calcio di rinvio', 'Calcio d’angolo', 'Rimessa laterale'], answer: 1, explain: 'Ultimo tocco del difensore oltre la propria linea di fondo: calcio d’angolo.', d: 1 },
          { q: 'Si può segnare direttamente da calcio d’angolo?', options: ['Sì', 'No'], answer: 0, explain: 'Sì, dal calcio d’angolo si può segnare direttamente nella porta avversaria.', d: 2 },
          { q: 'Si può segnare direttamente da una rimessa laterale?', options: ['Sì', 'No'], answer: 1, explain: 'Se il pallone entra direttamente in porta da rimessa laterale, non è gol.', d: 3 },
        ],
      },
      {
        id: 'reg-5',
        title: 'Punizioni e rigori',
        icon: '🎯',
        cards: [
          {
            title: 'La barriera',
            text: 'Sulle punizioni gli avversari devono stare ad almeno 9,15 metri dal pallone. Spesso formano una barriera per proteggere la porta.',
            scene: { zoom: 'right', actors: [H('10', [76, 34]), A('6', [85, 31]), A('7', [85, 33]), A('8', [85, 35]), GK('away', [103, 36])], ball: [[77, 34], [77, 34], [104, 30]], arrows: [{ from: [77, 34], to: [104, 30], kind: 'shot', at: 0.5 }] },
          },
          {
            title: 'Diretta o indiretta',
            text: 'Sulla punizione diretta puoi segnare subito. Sulla indiretta l’arbitro tiene il braccio alzato: il pallone deve toccare un altro giocatore prima del gol.',
          },
          {
            title: 'Il calcio di rigore',
            text: 'Il rigore si batte dal dischetto, a 11 metri dalla porta. Il portiere resta sulla linea di porta finché il pallone non viene calciato. Gli altri giocatori aspettano fuori dall’area.',
            scene: { zoom: 'right', highlights: [{ kind: 'circle', cx: 94, cy: 34, r: 0.6, label: 'Dischetto: 11 m', color: '#facc15' }], actors: [H('9', [90, 34], [93.5, 34]), GK('away', [104.6, 34], [104.6, 34], [104.6, 37])], ball: [[94, 34], [94, 34], [104.8, 37.5]] },
          },
        ],
        quiz: [
          { q: 'A che distanza devono stare gli avversari su una punizione?', options: ['2 metri', '9,15 metri', '20 metri'], answer: 1, explain: 'La distanza è di 9,15 metri (10 iarde).', d: 2 },
          { q: 'Da dove si batte il rigore nel calcio a 11?', options: ['Dal dischetto a 11 metri', 'Dalla linea dell’area', 'Da centrocampo'], answer: 0, explain: 'Il dischetto del rigore è a 11 metri dalla linea di porta.', d: 1 },
          { q: 'Durante il rigore, dove deve stare il portiere?', options: ['Sulla linea di porta', 'Sul dischetto', 'Dove vuole'], answer: 0, explain: 'Il portiere resta sulla linea di porta, tra i pali, fino al calcio.', d: 2 },
        ],
      },
    ],
  },
  {
    id: 'campo',
    title: 'Il campo da calcio',
    icon: '🏟️',
    color: '#22c55e',
    skill: 'regole',
    minAge: 6,
    lessons: [
      {
        id: 'campo-1',
        title: 'Linee e misure',
        icon: '📏',
        cards: [
          {
            title: 'Il rettangolo di gioco',
            text: 'Il campo è un rettangolo. Le linee lunghe si chiamano linee laterali, quelle corte linee di porta. Nel calcio a 11 è lungo da 90 a 120 metri e largo da 45 a 90.',
            scene: { highlights: [{ kind: 'line', x1: 0, y1: 68, x2: 105, y2: 68, label: 'Linea laterale', color: '#facc15' }, { kind: 'line', x1: 105, y1: 0, x2: 105, y2: 68, label: 'Linea di porta', color: '#38bdf8' }] },
          },
          {
            title: 'Metà campo e cerchio',
            text: 'La linea di metà campo divide il campo in due. Al centro c’è il cerchio di centrocampo, con raggio di 9,15 metri: al calcio d’inizio gli avversari stanno fuori.',
            scene: { highlights: [{ kind: 'line', x1: 52.5, y1: 0, x2: 52.5, y2: 68, label: 'Metà campo', color: '#facc15' }, { kind: 'circle', cx: 52.5, cy: 34, r: 9.15, color: '#a3e635' }] },
          },
          {
            title: 'Le aree',
            text: 'L’area di rigore è profonda 16,5 metri. Dentro c’è l’area di porta, profonda 5,5 metri. Il dischetto del rigore è a 11 metri dalla porta.',
            scene: { zoom: 'right', highlights: [{ kind: 'rect', x: 88.5, y: 13.84, w: 16.5, h: 40.32, label: 'Area di rigore 16,5 m', color: '#ef4444' }, { kind: 'rect', x: 99.5, y: 24.84, w: 5.5, h: 18.32, label: 'Area di porta 5,5 m', color: '#38bdf8' }] },
          },
          {
            title: 'La porta e la bandierina',
            text: 'La porta del calcio a 11 è larga 7,32 metri e alta 2,44. In ogni angolo c’è una bandierina con una lunetta di 1 metro per il calcio d’angolo. Nel calcio dei bambini porte e campi sono più piccoli.',
            scene: { zoom: 'right', highlights: [{ kind: 'line', x1: 105, y1: 30.34, x2: 105, y2: 37.66, label: 'Porta 7,32 m', color: '#facc15' }, { kind: 'circle', cx: 105, cy: 68, r: 1.5, label: 'Lunetta', color: '#a3e635' }] },
          },
        ],
        quiz: [
          { q: 'Come si chiamano le linee lunghe del campo?', options: ['Linee di porta', 'Linee laterali', 'Linee di metà campo'], answer: 1, explain: 'Le linee lunghe sono le linee laterali.', d: 1 },
          { q: 'Quanto è profonda l’area di rigore nel calcio a 11?', options: ['5,5 metri', '11 metri', '16,5 metri'], answer: 2, explain: 'L’area di rigore è profonda 16,5 metri.', d: 2 },
          { q: 'Quanto è larga la porta nel calcio a 11?', options: ['5 metri', '7,32 metri', '10 metri'], answer: 1, explain: '7,32 metri di larghezza e 2,44 di altezza.', d: 3 },
        ],
      },
      {
        id: 'campo-2',
        title: 'Le zone del campo',
        icon: '🗺️',
        cards: [
          {
            title: 'Difesa, centrocampo, attacco',
            text: 'Gli allenatori dividono il campo in tre parti: la zona di difesa vicino alla nostra porta, il centrocampo e la zona d’attacco vicino alla porta avversaria.',
            scene: { highlights: [{ kind: 'rect', x: 0, y: 0, w: 35, h: 68, label: 'Difesa', color: '#38bdf8' }, { kind: 'rect', x: 35, y: 0, w: 35, h: 68, label: 'Centrocampo', color: '#a3e635' }, { kind: 'rect', x: 70, y: 0, w: 35, h: 68, label: 'Attacco', color: '#f97316' }] },
          },
          {
            title: 'Le corsie',
            text: 'In larghezza ci sono tre corsie: la fascia sinistra, il centro e la fascia destra. Le ali e i terzini giocano spesso sulle fasce.',
            scene: { highlights: [{ kind: 'rect', x: 0, y: 0, w: 105, h: 18, label: 'Fascia sinistra', color: '#e879f9' }, { kind: 'rect', x: 0, y: 18, w: 105, h: 32, label: 'Centro', color: '#facc15' }, { kind: 'rect', x: 0, y: 50, w: 105, h: 18, label: 'Fascia destra', color: '#e879f9' }] },
          },
          {
            title: 'La zona pericolosa',
            text: 'Davanti all’area avversaria, al centro, c’è la zona più pericolosa: da lì si tira e si fanno gli ultimi passaggi. In difesa dobbiamo proteggerla bene!',
            scene: { highlights: [{ kind: 'rect', x: 76, y: 20, w: 29, h: 28, label: 'Zona da gol', color: '#ef4444' }] },
          },
        ],
        quiz: [
          { q: 'Dove giocano spesso ali e terzini?', options: ['Al centro', 'Sulle fasce', 'In porta'], answer: 1, explain: 'Ali e terzini occupano le fasce laterali.', d: 1 },
          { q: 'Qual è la zona più pericolosa per segnare?', options: ['Vicino alla bandierina', 'Al centro davanti all’area avversaria', 'A centrocampo'], answer: 1, explain: 'Centralmente, davanti alla porta, l’angolo di tiro è più ampio.', d: 2 },
          { q: 'In quante parti si divide il campo in lunghezza?', options: ['Due', 'Tre: difesa, centrocampo, attacco', 'Cinque'], answer: 1, explain: 'Difesa, centrocampo e attacco.', d: 1 },
        ],
      },
    ],
  },
  {
    id: 'ruoli',
    title: 'I ruoli in campo',
    icon: '👕',
    color: '#3b82f6',
    skill: 'tattica',
    minAge: 6,
    lessons: [
      {
        id: 'ruoli-1',
        title: 'Portiere e difensori',
        icon: '🧤',
        cards: [
          {
            title: 'Il portiere',
            text: 'Il portiere difende la porta. Para i tiri, esce sui palloni alti, parla ai compagni e fa ripartire l’azione con le mani o con i piedi.',
            scene: { zoom: 'left', actors: [GK('home', [1.5, 34], [3, 30], [1.5, 34])], ball: [[30, 25], [3, 30], [20, 40]] },
          },
          {
            title: 'I difensori centrali',
            text: 'I difensori centrali stanno davanti alla porta. Marcano gli attaccanti, colpiscono di testa e chiudono la strada verso il gol.',
            scene: { actors: [H('5', [18, 28]), H('6', [18, 40]), GK('home', [2, 34])], highlights: [{ kind: 'rect', x: 10, y: 22, w: 18, h: 24, label: 'Difensori centrali', color: '#38bdf8' }] },
          },
          {
            title: 'I terzini',
            text: 'I terzini difendono sulle fasce. Quando la squadra attacca possono spingersi in avanti e crossare, poi tornano velocemente in difesa.',
            scene: { actors: [H('2', [20, 60], [55, 62], [20, 60]), H('3', [20, 8])], arrows: [{ from: [22, 60], to: [55, 62], kind: 'run' }] },
          },
        ],
        quiz: [
          { q: 'Chi gioca sulle fasce in difesa?', options: ['I terzini', 'Il portiere', 'L’attaccante'], answer: 0, explain: 'I terzini sono i difensori laterali.', d: 1 },
          { q: 'Cosa fa il portiere oltre a parare?', options: ['Niente', 'Parla ai compagni e fa ripartire l’azione', 'Batte i calci d’angolo'], answer: 1, explain: 'Il portiere guida la difesa e inizia l’azione.', d: 1 },
          { q: 'Dove stanno i difensori centrali?', options: ['Davanti alla propria porta', 'Vicino alla porta avversaria', 'Sulla linea laterale'], answer: 0, explain: 'Proteggono il centro davanti alla propria porta.', d: 1 },
        ],
      },
      {
        id: 'ruoli-2',
        title: 'Centrocampisti, ali e attaccanti',
        icon: '⚡',
        cards: [
          {
            title: 'I centrocampisti',
            text: 'I centrocampisti collegano difesa e attacco. Recuperano palloni, passano, corrono tanto e aiutano sia in difesa sia in attacco.',
            scene: { actors: [H('6', [45, 34], [40, 30], [45, 34]), H('8', [55, 24]), H('10', [60, 44])] },
          },
          {
            title: 'Le ali',
            text: 'Le ali giocano larghe, vicino alla linea laterale. Saltano l’avversario in dribbling, crossano in area o tagliano verso la porta.',
            scene: { actors: [H('7', [65, 62], [90, 60]), H('9', [80, 34], [97, 36])], ball: [[65, 62], [90, 60], [97, 36]], arrows: [{ from: [90, 60], to: [97, 36], kind: 'pass', at: 0.5 }] },
          },
          {
            title: 'L’attaccante',
            text: 'L’attaccante (o centravanti) gioca vicino alla porta avversaria. Il suo compito principale è fare gol, ma anche tenere palla e far salire la squadra.',
            scene: { zoom: 'right', actors: [H('9', [85, 34], [95, 32])], ball: [[85, 34], [94, 32], [105, 30]], arrows: [{ from: [94, 32], to: [105, 30], kind: 'shot', at: 0.5 }] },
          },
        ],
        quiz: [
          { q: 'Chi collega difesa e attacco?', options: ['Il portiere', 'I centrocampisti', 'Le ali'], answer: 1, explain: 'Il centrocampo è il collegamento tra i reparti.', d: 1 },
          { q: 'Dove gioca di solito un’ala?', options: ['Larga, vicino alla linea laterale', 'In porta', 'Davanti alla propria area'], answer: 0, explain: 'Le ali danno ampiezza giocando vicino alle linee laterali.', d: 1 },
          { q: 'Qual è il compito principale dell’attaccante?', options: ['Battere le rimesse', 'Fare gol', 'Parare'], answer: 1, explain: 'L’attaccante cerca soprattutto il gol.', d: 1 },
        ],
      },
      {
        id: 'ruoli-3',
        title: 'Prova tutti i ruoli',
        icon: '🔁',
        cards: [
          {
            title: 'Da piccoli si prova tutto',
            text: 'Nel calcio dei bambini è importante provare ruoli diversi: anche il portiere! Così impari a capire il gioco da ogni punto del campo.',
          },
          {
            title: 'Tutti difendono, tutti attaccano',
            text: 'Nel calcio moderno l’attaccante è il primo difensore e il difensore può iniziare l’azione. Ogni ruolo aiuta la squadra.',
            scene: { actors: [H('9', [70, 34], [62, 34]), A('5', [64, 34])], arrows: [{ from: [70, 34], to: [63, 34], kind: 'run' }] },
          },
        ],
        quiz: [
          { q: 'Perché è utile provare ruoli diversi?', options: ['Per capire meglio il gioco', 'Non è utile', 'Per stancarsi'], answer: 0, explain: 'Provare più ruoli aiuta a capire il gioco e a crescere.', d: 1 },
          { q: 'Chi è il primo difensore quando perdiamo palla in attacco?', options: ['Il portiere', 'Chi è più vicino al pallone, anche l’attaccante', 'Nessuno'], answer: 1, explain: 'Difende subito chi è più vicino al pallone.', d: 2 },
        ],
      },
    ],
  },
  {
    id: 'tecnica',
    title: 'Tecnica col pallone',
    icon: '⚽',
    color: '#a3e635',
    skill: 'tecnica',
    minAge: 6,
    lessons: [
      {
        id: 'tec-1',
        title: 'Il passaggio',
        icon: '➡️',
        cards: [
          {
            title: 'Con l’interno del piede',
            text: 'Il passaggio più preciso si fa con l’interno del piede. Il piede d’appoggio sta accanto al pallone e punta verso il compagno.',
            scene: { zoom: 'left', actors: [H('8', [20, 34]), H('6', [38, 34])], ball: [[21, 34], [21, 34], [37, 34]], arrows: [{ from: [21, 34], to: [37, 34], kind: 'pass' }] },
          },
          {
            title: 'Guarda prima di passare',
            text: 'Prima di ricevere, guarda intorno: dove sono i compagni? Dove sono gli avversari? Poi passa a chi è libero, sul piede giusto.',
          },
          {
            title: 'Forza giusta',
            text: 'Il passaggio non deve essere né troppo piano (lo prende l’avversario) né troppo forte (il compagno non lo controlla). Passa a terra, è più facile.',
          },
        ],
        quiz: [
          { q: 'Con quale parte del piede si fa il passaggio più preciso?', options: ['Punta', 'Interno del piede', 'Tallone'], answer: 1, explain: 'L’interno del piede ha la superficie più larga e precisa.', d: 1 },
          { q: 'Dove si mette il piede d’appoggio?', options: ['Dietro al pallone', 'Accanto al pallone', 'Sopra il pallone'], answer: 1, explain: 'Accanto al pallone, puntato verso il bersaglio.', d: 2 },
          { q: 'Cosa fai prima di ricevere il pallone?', options: ['Chiudo gli occhi', 'Guardo intorno', 'Mi siedo'], answer: 1, explain: 'Guardarsi intorno aiuta a decidere in anticipo.', d: 1 },
        ],
      },
      {
        id: 'tec-2',
        title: 'Il controllo',
        icon: '🛑',
        cards: [
          {
            title: 'Ammortizza il pallone',
            text: 'Per fermare il pallone, accompagnalo: il piede va leggermente indietro quando arriva la palla, come se fosse un uovo da non rompere.',
          },
          {
            title: 'Il controllo orientato',
            text: 'Il controllo migliore porta già il pallone dove vuoi andare, lontano dall’avversario. Così guadagni tempo e spazio!',
            scene: { zoom: 'left', actors: [H('8', [30, 34], [33, 40]), A('7', [26, 30])], ball: [[15, 34], [30, 34], [35, 41]] },
          },
          {
            title: 'Tante parti del corpo',
            text: 'Puoi controllare con interno, esterno, suola, coscia, petto. Allenali tutti, con entrambi i piedi.',
          },
        ],
        quiz: [
          { q: 'Cosa vuol dire controllo orientato?', options: ['Fermare la palla e basta', 'Portare il pallone già nella direzione giusta', 'Calciare subito'], answer: 1, explain: 'Il controllo orientato prepara la giocata successiva.', d: 2 },
          { q: 'Come si ammortizza il pallone?', options: ['Piede rigido', 'Piede che accompagna indietro', 'Saltando'], answer: 1, explain: 'Accompagnare il pallone ne riduce la velocità.', d: 1 },
          { q: 'Con quale piede devi allenarti?', options: ['Solo con il destro', 'Con entrambi i piedi', 'Solo con il sinistro'], answer: 1, explain: 'Usare entrambi i piedi ti rende più forte e imprevedibile.', d: 1 },
        ],
      },
      {
        id: 'tec-3',
        title: 'La conduzione',
        icon: '🏃',
        cards: [
          {
            title: 'Tocchi piccoli',
            text: 'Condurre vuol dire correre con il pallone. Usa tocchi piccoli e tieni il pallone vicino, così l’avversario non te lo ruba.',
            scene: { actors: [H('8', [30, 34], [40, 34], [50, 34], [60, 34])], ball: [[31, 34], [41, 34], [51, 34], [61, 34]], arrows: [{ from: [32, 34], to: [60, 34], kind: 'dribble' }] },
          },
          {
            title: 'Testa alta',
            text: 'Guarda il pallone con la coda dell’occhio e tieni la testa alta per vedere compagni, avversari e spazi.',
          },
          {
            title: 'Spazio libero? Avanti!',
            text: 'Se davanti a te c’è spazio, conduci velocemente con tocchi più lunghi. Se arriva un avversario, rallenta e proteggi il pallone con il corpo.',
          },
        ],
        quiz: [
          { q: 'Come devono essere i tocchi in conduzione vicino agli avversari?', options: ['Piccoli', 'Lunghissimi', 'Di testa'], answer: 0, explain: 'Tocchi piccoli tengono il pallone sotto controllo.', d: 1 },
          { q: 'Perché si tiene la testa alta?', options: ['Per vedere compagni e spazi', 'Per guardare il cielo', 'Non serve'], answer: 0, explain: 'Vedere il campo permette di scegliere bene.', d: 1 },
          { q: 'Arriva un avversario mentre conduci. Cosa fai?', options: ['Proteggo il pallone con il corpo', 'Mi fermo e lo lascio', 'Chiudo gli occhi'], answer: 0, explain: 'Metti il corpo tra avversario e pallone.', d: 2 },
        ],
      },
      {
        id: 'tec-4',
        title: 'Il dribbling',
        icon: '🌀',
        cards: [
          {
            title: 'Finta e via',
            text: 'Per superare un avversario fai una finta: fai credere di andare da una parte e poi vai dall’altra, cambiando velocità.',
            scene: { actors: [H('7', [55, 34], [62, 31], [66, 38], [75, 38]), A('3', [66, 34], [65, 32], [66, 33])], ball: [[56, 34], [63, 31], [67, 38], [76, 38]] },
          },
          {
            title: 'Quando dribblare',
            text: 'Dribbla quando sei vicino alla porta avversaria o quando non hai compagni liberi. Vicino alla tua porta è meglio passare: perdere palla lì è pericoloso.',
            scene: { highlights: [{ kind: 'rect', x: 70, y: 0, w: 35, h: 68, label: 'Qui prova il dribbling!', color: '#22c55e' }, { kind: 'rect', x: 0, y: 0, w: 30, h: 68, label: 'Qui meglio passare', color: '#ef4444' }] },
          },
        ],
        quiz: [
          { q: 'Cosa serve per un buon dribbling?', options: ['Una finta e un cambio di velocità', 'Tirare forte', 'Stare fermi'], answer: 0, explain: 'La finta inganna, il cambio di velocità ti fa scappare.', d: 1 },
          { q: 'Dove è rischioso dribblare?', options: ['Vicino alla propria porta', 'Vicino alla porta avversaria'], answer: 0, explain: 'Perdere palla vicino alla tua porta può far segnare gli avversari.', d: 2 },
        ],
      },
      {
        id: 'tec-5',
        title: 'Il tiro',
        icon: '💥',
        cards: [
          {
            title: 'Collo del piede',
            text: 'Per tirare forte usa il collo del piede (dove ci sono i lacci). Il piede d’appoggio accanto al pallone, il busto un po’ sopra la palla per tenerla bassa.',
            scene: { zoom: 'right', actors: [H('9', [86, 36], [89, 35]), GK('away', [103, 34])], ball: [[90, 35], [90, 35], [104.8, 31]], arrows: [{ from: [90, 35], to: [105, 31], kind: 'shot', at: 0.5 }] },
          },
          {
            title: 'Mira agli angoli',
            text: 'Il portiere sta al centro: mira agli angoli della porta, lontano da lui. La precisione conta più della potenza!',
          },
          {
            title: 'Interno per la precisione',
            text: 'Vicino alla porta puoi piazzare il pallone con l’interno del piede, come un passaggio alla rete.',
          },
        ],
        quiz: [
          { q: 'Con quale parte del piede tiri più forte?', options: ['Collo del piede', 'Tallone', 'Suola'], answer: 0, explain: 'Il collo del piede dà potenza.', d: 1 },
          { q: 'Dove conviene mirare?', options: ['Addosso al portiere', 'Agli angoli della porta', 'Sopra la traversa'], answer: 1, explain: 'Gli angoli sono i punti più difficili per il portiere.', d: 1 },
          { q: 'Per tenere il tiro basso, il busto deve stare…', options: ['Indietro', 'Sopra il pallone'], answer: 1, explain: 'Se ti inclini indietro, il pallone si alza.', d: 3 },
        ],
      },
    ],
  },
  {
    id: 'movimenti',
    title: 'Movimenti con e senza palla',
    icon: '🧭',
    color: '#06b6d4',
    skill: 'tattica',
    minAge: 7,
    lessons: [
      {
        id: 'mov-1',
        title: 'Smarcarsi',
        icon: '🙋',
        cards: [
          {
            title: 'Fatti vedere!',
            text: 'Smarcarsi vuol dire muoversi in uno spazio libero dove il compagno può passarti il pallone, lontano dall’avversario che ti marca.',
            scene: { actors: [H('10', [50, 34]), H('8', [60, 40], [62, 50]), A('6', [61, 41], [60, 44])], ball: [[50, 34], [50, 34], [62, 50]], arrows: [{ from: [60, 41], to: [62, 50], kind: 'run' }, { from: [51, 35], to: [62, 50], kind: 'pass', at: 0.5 }] },
          },
          {
            title: 'Linea di passaggio libera',
            text: 'Tra te e il compagno con il pallone non devono esserci avversari. Se c’è un avversario in mezzo, spostati!',
            scene: { actors: [H('10', [40, 34]), H('9', [60, 34], [60, 24]), A('4', [50, 34])], arrows: [{ from: [60, 34], to: [60, 25], kind: 'run' }] },
          },
          {
            title: 'Il controsmarcamento',
            text: 'Un trucco: fai un passo da una parte per portarti dietro il difensore, poi scatta dall’altra parte. Così ti liberi!',
            scene: { actors: [H('9', [75, 34], [80, 34], [70, 30]), A('5', [78, 35], [81, 35], [76, 33])], arrows: [{ from: [80, 34], to: [70, 30], kind: 'run', at: 0.5 }] },
          },
        ],
        quiz: [
          { q: 'Cosa vuol dire smarcarsi?', options: ['Andare in uno spazio libero per ricevere', 'Stare vicino all’avversario', 'Uscire dal campo'], answer: 0, explain: 'Ci si smarca per ricevere il pallone liberi.', d: 1 },
          { q: 'C’è un avversario tra te e il compagno con il pallone. Cosa fai?', options: ['Resto fermo', 'Mi sposto per liberare la linea di passaggio', 'Mi siedo'], answer: 1, explain: 'Bisogna liberare la linea di passaggio.', d: 1 },
          { q: 'Cos’è il controsmarcamento?', options: ['Una finta di movimento per liberarsi', 'Un fallo', 'Un tipo di tiro'], answer: 0, explain: 'Si va da una parte per poi scattare dall’altra.', d: 3 },
        ],
      },
      {
        id: 'mov-2',
        title: 'Ampiezza e profondità',
        icon: '↔️',
        cards: [
          {
            title: 'Allarga il campo',
            text: 'Quando abbiamo palla, qualcuno deve stare largo sulle fasce. Così gli avversari devono allargarsi e si aprono spazi al centro.',
            scene: { actors: [H('7', [60, 34], [60, 64]), H('11', [60, 34], [60, 4]), H('9', [70, 34]), A('4', [68, 30], [68, 24]), A('5', [68, 38], [68, 46])] },
          },
          {
            title: 'Attacca la profondità',
            text: 'Correre verso la porta avversaria, alle spalle dei difensori, si chiama attaccare la profondità. Attento a partire al momento giusto per non finire in fuorigioco!',
            scene: { zoom: 'right', offsideLine: 82, actors: [H('10', [66, 30]), H('9', [80, 38], [95, 40]), A('4', [82, 32]), A('5', [82, 44]), GK('away', [102, 34])], ball: [[66, 30], [66, 30], [95, 40]], arrows: [{ from: [80, 38], to: [95, 40], kind: 'run' }] },
          },
          {
            title: 'Sostegno',
            text: 'Un compagno deve stare dietro o accanto a chi ha il pallone, per dargli un passaggio sicuro. Si chiama sostegno.',
            scene: { actors: [H('7', [70, 60]), H('8', [62, 52]), A('3', [74, 62])], ball: [[70, 60], [70, 60], [62, 52]] },
          },
        ],
        quiz: [
          { q: 'Perché qualcuno sta largo sulle fasce?', options: ['Per allargare la difesa avversaria', 'Per riposare', 'Per battere le rimesse'], answer: 0, explain: 'L’ampiezza apre spazi in mezzo.', d: 2 },
          { q: 'Cosa vuol dire attaccare la profondità?', options: ['Correre verso la porta avversaria alle spalle dei difensori', 'Tornare in difesa', 'Stare fermi'], answer: 0, explain: 'Si corre negli spazi dietro la difesa avversaria.', d: 2 },
          { q: 'Il compagno che sta vicino per un passaggio sicuro dà…', options: ['Sostegno', 'Fuorigioco', 'Pressing'], answer: 0, explain: 'Il sostegno offre una soluzione facile.', d: 2 },
        ],
      },
    ],
  },
  {
    id: 'difesa',
    title: 'Difendere insieme',
    icon: '🛡️',
    color: '#ef4444',
    skill: 'tattica',
    minAge: 7,
    lessons: [
      {
        id: 'dif-1',
        title: 'La marcatura',
        icon: '👀',
        cards: [
          {
            title: 'Tra l’avversario e la porta',
            text: 'Quando marchi un avversario mettiti tra lui e la tua porta, un po’ spostato verso il pallone. Così vedi sia il pallone sia l’avversario.',
            scene: { zoom: 'left', actors: [A('9', [20, 30]), H('5', [16, 31]), A('8', [40, 40])], highlights: [{ kind: 'line', x1: 20, y1: 30, x2: 0, y2: 34, color: '#38bdf8' }] },
          },
          {
            title: 'La distanza giusta',
            text: 'Non troppo lontano (riceve facilmente), non troppo vicino (ti salta). Circa un braccio o due, e più vicino quando è vicino alla tua porta.',
          },
          {
            title: 'Non buttarti a terra',
            text: 'Resta in piedi, sulle punte, con le gambe piegate. Prova a rubare palla quando l’avversario la allontana dal piede.',
          },
        ],
        quiz: [
          { q: 'Dove ti metti per marcare un avversario?', options: ['Dietro di lui verso la sua porta', 'Tra lui e la tua porta', 'Lontanissimo'], answer: 1, explain: 'Tra avversario e porta proteggi il gol.', d: 1 },
          { q: 'Quando è il momento migliore per rubare palla?', options: ['Quando il pallone si stacca dal suo piede', 'Sempre, buttandosi a terra'], answer: 0, explain: 'Interveniamo quando l’avversario perde il controllo.', d: 2 },
          { q: 'Vicino alla tua porta, la marcatura deve essere…', options: ['Più stretta', 'Più larga'], answer: 0, explain: 'Vicino alla porta l’avversario è più pericoloso.', d: 2 },
        ],
      },
      {
        id: 'dif-2',
        title: 'Il pressing',
        icon: '🔥',
        cards: [
          {
            title: 'Andare sul portatore',
            text: 'Fare pressing vuol dire andare in tanti, velocemente, verso chi ha il pallone per toglierlo tempo e spazio.',
            scene: { actors: [A('6', [60, 34]), H('9', [70, 34], [63, 34]), H('10', [66, 22], [62, 30]), H('8', [66, 46], [62, 38])], arrows: [{ from: [70, 34], to: [63, 34], kind: 'run' }, { from: [66, 22], to: [62, 30], kind: 'run' }, { from: [66, 46], to: [62, 38], kind: 'run' }] },
          },
          {
            title: 'Chiudi i passaggi',
            text: 'Chi va sul pallone corre in modo da chiudere un passaggio. Gli altri si avvicinano agli avversari vicini. Il pressing funziona solo se è di squadra!',
          },
          {
            title: 'Quando pressare',
            text: 'Il momento giusto: quando l’avversario riceve spalle alla porta, quando sbaglia il controllo o quando il pallone va verso la linea laterale.',
          },
        ],
        quiz: [
          { q: 'Cos’è il pressing?', options: ['Andare in tanti verso chi ha il pallone', 'Aspettare in porta', 'Fare un fallo'], answer: 0, explain: 'Il pressing toglie tempo e spazio all’avversario.', d: 1 },
          { q: 'Il pressing funziona meglio se…', options: ['Lo fa un solo giocatore', 'Lo fa tutta la squadra insieme'], answer: 1, explain: 'Da soli si viene superati facilmente.', d: 2 },
          { q: 'Un buon momento per pressare è quando l’avversario…', options: ['Sbaglia il controllo', 'È lontanissimo dal pallone'], answer: 0, explain: 'Un controllo sbagliato è l’occasione per recuperare palla.', d: 2 },
        ],
      },
      {
        id: 'dif-3',
        title: 'La copertura',
        icon: '🤝',
        cards: [
          {
            title: 'Il secondo difensore',
            text: 'Quando un compagno va sul pallone, un altro si mette dietro di lui in diagonale: se il primo viene saltato, c’è subito qualcuno pronto.',
            scene: { zoom: 'left', actors: [A('7', [30, 50], [26, 52]), H('3', [26, 50], [23, 51]), H('5', [20, 42], [18, 45])], highlights: [{ kind: 'line', x1: 23, y1: 50, x2: 18, y2: 44, label: 'Diagonale', color: '#a3e635' }] },
          },
          {
            title: 'Parlate tra voi',
            text: 'Chi copre dice al compagno: “Vai, ci sono io!”. Parlare in campo aiuta a non lasciare buchi.',
          },
        ],
        quiz: [
          { q: 'Dove si mette chi fa copertura?', options: ['Dietro al compagno in diagonale', 'Davanti al compagno', 'In attacco'], answer: 0, explain: 'In diagonale dietro chi attacca il pallone.', d: 2 },
          { q: 'Perché serve la copertura?', options: ['Se il primo difensore viene saltato, c’è un secondo pronto', 'Non serve'], answer: 0, explain: 'La copertura rimedia agli errori.', d: 1 },
        ],
      },
    ],
  },
  {
    id: 'posizioni',
    title: 'Posizionamento in campo',
    icon: '📍',
    color: '#8b5cf6',
    skill: 'tattica',
    minAge: 8,
    lessons: [
      {
        id: 'pos-1',
        title: 'Quando attacchiamo',
        icon: '🚀',
        cards: [
          {
            title: 'Il campo diventa grande',
            text: 'Quando abbiamo il pallone ci allarghiamo e ci allunghiamo: più spazio c’è tra gli avversari, più facile è passare.',
            scene: {
              format: 7,
              actors: [GK('home', [2, 17.5]), H('2', [14, 12], [20, 5]), H('3', [14, 23], [20, 30]), H('4', [22, 17.5], [28, 17.5]), H('7', [24, 10], [34, 4]), H('8', [24, 25], [34, 31]), H('9', [32, 17.5], [44, 17.5])],
            },
          },
          {
            title: 'Triangoli',
            text: 'Chi ha il pallone deve avere almeno due compagni vicini, messi a triangolo: così c’è sempre una soluzione di passaggio.',
            scene: { actors: [H('8', [50, 34]), H('7', [58, 46]), H('10', [60, 26])], highlights: [{ kind: 'line', x1: 50, y1: 34, x2: 58, y2: 46, color: '#a3e635' }, { kind: 'line', x1: 58, y1: 46, x2: 60, y2: 26, color: '#a3e635' }, { kind: 'line', x1: 60, y1: 26, x2: 50, y2: 34, color: '#a3e635' }] },
          },
          {
            title: 'Occupa le zone libere',
            text: 'Non andate tutti sul pallone come uno sciame d’api! Ognuno occupa una zona diversa del campo.',
          },
        ],
        quiz: [
          { q: 'In fase d’attacco la squadra…', options: ['Si allarga e si allunga', 'Si stringe tutta vicino al pallone'], answer: 0, explain: 'Più spazi creiamo, più facile è giocare.', d: 1 },
          { q: 'Che forma fanno tre compagni vicini al pallone?', options: ['Un triangolo', 'Una fila indiana'], answer: 0, explain: 'Il triangolo offre due linee di passaggio.', d: 2 },
          { q: 'Perché non andare tutti sul pallone?', options: ['Perché lasciamo il campo vuoto e nessuno è libero', 'Perché è vietato'], answer: 0, explain: 'Occupare zone diverse crea soluzioni di passaggio.', d: 1 },
        ],
      },
      {
        id: 'pos-2',
        title: 'Quando difendiamo',
        icon: '🧱',
        cards: [
          {
            title: 'Il campo diventa piccolo',
            text: 'Quando difendiamo ci stringiamo e restiamo compatti, vicini tra noi. Così gli avversari non trovano spazi per passare.',
            scene: {
              format: 7,
              actors: [GK('home', [2, 17.5]), H('2', [20, 5], [12, 12]), H('3', [20, 30], [12, 22]), H('4', [28, 17.5], [10, 17.5]), H('7', [34, 4], [20, 11]), H('8', [34, 31], [20, 24]), H('9', [44, 17.5], [28, 17.5])],
            },
          },
          {
            title: 'Scivola verso il pallone',
            text: 'Se il pallone va su una fascia, tutta la squadra si sposta da quella parte, come un blocco unico.',
            scene: { actors: [H('2', [20, 56], [22, 60]), H('5', [18, 40], [20, 48]), H('6', [18, 28], [20, 36]), H('3', [20, 12], [20, 26]), A('7', [35, 50], [35, 62])], ball: [[35, 50], [35, 62]] },
          },
          {
            title: 'Torna dietro la linea della palla',
            text: 'Quando perdiamo palla, chi è davanti al pallone corre indietro e si mette tra il pallone e la nostra porta.',
          },
        ],
        quiz: [
          { q: 'In fase difensiva la squadra…', options: ['Si stringe e resta compatta', 'Si allarga tantissimo'], answer: 0, explain: 'Compattezza = pochi spazi per gli avversari.', d: 1 },
          { q: 'Il pallone va sulla fascia destra. La squadra…', options: ['Si sposta tutta verso destra', 'Resta ferma'], answer: 0, explain: 'Si scivola verso il lato del pallone.', d: 2 },
          { q: 'Dopo aver perso palla, dove devi tornare?', options: ['Tra il pallone e la nostra porta', 'In attacco'], answer: 0, explain: 'Si rientra dietro la linea della palla.', d: 2 },
        ],
      },
      {
        id: 'pos-3',
        title: 'Le transizioni',
        icon: '⚡',
        cards: [
          {
            title: 'Palla persa',
            text: 'Appena perdiamo palla, i più vicini provano subito a riconquistarla, gli altri tornano a coprire. I primi secondi sono i più importanti!',
          },
          {
            title: 'Palla recuperata',
            text: 'Appena la recuperiamo, guardiamo subito avanti: se gli avversari sono sbilanciati, attacchiamo velocemente in contropiede.',
            scene: { actors: [H('6', [40, 34]), H('9', [55, 30], [80, 30]), A('8', [42, 36])], ball: [[40, 34], [40, 34], [78, 30]], arrows: [{ from: [41, 34], to: [78, 30], kind: 'pass', at: 0.4 }] },
          },
        ],
        quiz: [
          { q: 'Cosa fai appena la tua squadra perde palla?', options: ['Mi fermo a protestare', 'Provo a riconquistarla o torno a coprire'], answer: 1, explain: 'La reazione immediata è fondamentale.', d: 1 },
          { q: 'Cos’è il contropiede?', options: ['Un attacco veloce subito dopo aver recuperato palla', 'Un fallo'], answer: 0, explain: 'Si sfrutta la difesa avversaria sbilanciata.', d: 2 },
        ],
      },
    ],
  },
  {
    id: 'schemi',
    title: 'Schemi e gioco di squadra',
    icon: '📋',
    color: '#ec4899',
    skill: 'tattica',
    minAge: 9,
    lessons: [
      {
        id: 'sch-1',
        title: 'I moduli',
        icon: '🔢',
        cards: [
          {
            title: 'Cosa vogliono dire i numeri',
            text: 'Un modulo come 4-3-3 dice quanti giocatori ci sono in ogni reparto, dalla difesa all’attacco. Il portiere non si conta.',
            scene: {
              actors: [GK('home', [3, 34]), H('2', [20, 58]), H('5', [17, 42]), H('6', [17, 26]), H('3', [20, 10]), H('8', [38, 48]), H('4', [34, 34]), H('10', [38, 20]), H('7', [60, 60]), H('9', [64, 34]), H('11', [60, 8])],
            },
          },
          {
            title: 'Nel calcio a 7 e a 9',
            text: 'Nel calcio a 7 si usano moduli come 2-3-1 o 3-2-1. Nel calcio a 9 per esempio 3-3-2 o 3-2-3. L’importante è occupare bene il campo.',
            scene: { format: 7, actors: [GK('home', [2, 17.5]), H('2', [14, 10]), H('3', [14, 25]), H('7', [28, 5]), H('4', [26, 17.5]), H('8', [28, 30]), H('9', [42, 17.5])] },
          },
        ],
        quiz: [
          { q: 'Nel modulo 4-3-3 quanti difensori ci sono?', options: ['3', '4', '2'], answer: 1, explain: 'Il primo numero indica i difensori.', d: 1 },
          { q: 'Nel modulo il portiere…', options: ['Si conta sempre', 'Non si conta'], answer: 1, explain: 'I numeri riguardano i giocatori di movimento.', d: 2 },
          { q: 'Quale modulo può usare una squadra di calcio a 7?', options: ['4-4-2', '2-3-1', '5-5-5'], answer: 1, explain: '2+3+1 = 6 giocatori più il portiere.', d: 2 },
        ],
      },
      {
        id: 'sch-2',
        title: 'Dai e vai e sovrapposizione',
        icon: '🔺',
        cards: [
          {
            title: 'Il dai e vai (uno-due)',
            text: 'Passi il pallone al compagno e scatti subito in avanti: lui te lo ridà di prima alle spalle dell’avversario.',
            scene: { actors: [H('8', [50, 34], [52, 34], [64, 34]), H('9', [58, 26]), A('6', [56, 34])], ball: [[51, 34], [57, 27], [64, 34]], arrows: [{ from: [51, 34], to: [57, 27], kind: 'pass' }, { from: [52, 35], to: [64, 35], kind: 'run', at: 0.3 }] },
          },
          {
            title: 'La sovrapposizione',
            text: 'Il compagno che ha il pallone va verso il centro, mentre il terzino corre alle sue spalle e lo supera all’esterno per ricevere libero.',
            scene: { actors: [H('7', [60, 60], [64, 54]), H('2', [50, 62], [62, 64], [76, 64]), A('3', [66, 58], [66, 56])], ball: [[60, 60], [64, 54], [76, 64]], arrows: [{ from: [50, 62], to: [76, 64], kind: 'run' }] },
          },
          {
            title: 'Il cambio di gioco',
            text: 'Se da una parte ci sono tanti avversari, un passaggio lungo verso la fascia opposta trova spazio libero.',
            scene: { actors: [H('3', [50, 10]), H('7', [65, 62], [70, 60]), A('2', [52, 16]), A('4', [55, 20]), A('8', [48, 22])], ball: [[50, 10], [50, 10], [70, 60]], arrows: [{ from: [50, 10], to: [70, 60], kind: 'pass', at: 0.4 }] },
          },
        ],
        quiz: [
          { q: 'Cosa fai dopo aver passato nel dai e vai?', options: ['Mi fermo', 'Scatto subito in avanti', 'Torno in porta'], answer: 1, explain: 'Scatti per ricevere il passaggio di ritorno.', d: 1 },
          { q: 'Nella sovrapposizione il terzino passa…', options: ['Alle spalle del compagno, all’esterno', 'Davanti al portiere'], answer: 0, explain: 'Supera il compagno sul lato esterno.', d: 2 },
          { q: 'A cosa serve il cambio di gioco?', options: ['A trovare spazio sull’altro lato', 'A perdere tempo'], answer: 0, explain: 'Sposta il pallone dove ci sono meno avversari.', d: 2 },
        ],
      },
      {
        id: 'sch-3',
        title: 'Calci piazzati',
        icon: '🚩',
        cards: [
          {
            title: 'Calcio d’angolo in attacco',
            text: 'Sul calcio d’angolo alcuni compagni attaccano il primo palo, altri il secondo palo, uno resta fuori area per i palloni respinti.',
            scene: { zoom: 'right', actors: [H('11', [105, 0.5]), H('9', [92, 30], [100, 30]), H('5', [92, 40], [101, 40]), H('10', [86, 34]), GK('away', [103, 34])], ball: [[104.5, 0.8], [104.5, 0.8], [100, 31]] },
          },
          {
            title: 'Difendere sul calcio d’angolo',
            text: 'In difesa marca il tuo avversario o la tua zona, guarda il pallone e colpisci per primo. Non lasciare mai solo l’attaccante più bravo di testa.',
          },
        ],
        quiz: [
          { q: 'Sul calcio d’angolo un compagno resta fuori area per…', options: ['Riposare', 'Prendere i palloni respinti', 'Fare il tifo'], answer: 1, explain: 'Chi resta al limite riprende le respinte e protegge dal contropiede.', d: 2 },
          { q: 'In difesa sul calcio d’angolo devi…', options: ['Guardare il pallone e il tuo avversario', 'Guardare il pubblico'], answer: 0, explain: 'Attenzione al pallone e all’uomo o alla zona.', d: 1 },
        ],
      },
    ],
  },
  {
    id: 'formati',
    title: 'Calcio a 5, 7, 9 e 11',
    icon: '🧩',
    color: '#14b8a6',
    skill: 'regole',
    minAge: 8,
    lessons: [
      {
        id: 'form-1',
        title: 'Le categorie giovanili',
        icon: '👶',
        cards: [
          {
            title: 'Si cresce un passo alla volta',
            text: 'In Italia la FIGC organizza il calcio dei bambini per età. Più si cresce, più il campo e la squadra diventano grandi.',
          },
          {
            title: 'Attività di base',
            text: 'Piccoli Amici (5-6 anni): giochi e partite piccolissime. Primi Calci (7-8 anni): partite 4 contro 4 o 5 contro 5. Pulcini (9-10 anni): 7 contro 7. Esordienti (11-12 anni): 9 contro 9.',
            scene: { format: 7 },
          },
          {
            title: 'Dai 13 anni il calcio a 11',
            text: 'Con i Giovanissimi (Under 14 e Under 15) si gioca a 11, con il regolamento completo dell’IFAB e tempi di gioco più corti dei grandi.',
          },
          {
            title: 'Tutti giocano',
            text: 'Nell’attività di base tutti i bambini convocati devono giocare. Il risultato conta meno del divertimento e dell’imparare.',
          },
        ],
        quiz: [
          { q: 'In che formato giocano i Pulcini?', options: ['11 contro 11', '7 contro 7', '2 contro 2'], answer: 1, explain: 'La modalità base dei Pulcini è il 7c7 (con varianti 6c6 e 5c5).', d: 1 },
          { q: 'In che formato giocano gli Esordienti?', options: ['9 contro 9', '5 contro 5', '11 contro 11'], answer: 0, explain: 'Gli Esordienti giocano principalmente 9c9.', d: 2 },
          { q: 'Da quale categoria si gioca a 11?', options: ['Primi Calci', 'Giovanissimi', 'Piccoli Amici'], answer: 1, explain: 'I Giovanissimi (U14-U15) giocano a 11.', d: 2 },
        ],
      },
      {
        id: 'form-2',
        title: 'Calcio a 7 e calcio a 9',
        icon: '7️⃣',
        cards: [
          {
            title: 'Il calcio a 7 dei Pulcini',
            text: 'Campo e porte più piccoli, pallone più leggero (misura 4). Il fuorigioco non c’è. Le regole dei Pulcini premiano il gioco corretto e il coinvolgimento di tutti.',
            scene: { format: 7, actors: [GK('home', [2, 17.5]), H('2', [14, 10]), H('3', [14, 25]), H('7', [28, 5]), H('4', [26, 17.5]), H('8', [28, 30]), H('9', [42, 17.5]), GK('away', [53, 17.5])] },
          },
          {
            title: 'Il calcio a 9 degli Esordienti',
            text: 'Il campo è più grande. Il fuorigioco vale, ma solo dentro l’area di rigore: è il primo passo verso la regola completa.',
            scene: { format: 9, highlights: [{ kind: 'rect', x: 52, y: 7.5, w: 13, h: 30, label: 'Zona fuorigioco', color: '#f97316' }] },
          },
          {
            title: 'Controlla il tuo regolamento',
            text: 'Ogni stagione la FIGC pubblica i regolamenti di categoria con misure, durata e regole speciali. Chiedi al tuo allenatore!',
          },
        ],
        quiz: [
          { q: 'Nel calcio a 9 degli Esordienti il fuorigioco vale…', options: ['In tutta la metà campo', 'Solo dentro l’area di rigore', 'Mai'], answer: 1, explain: 'Secondo i regolamenti SGS il fuorigioco vale solo in area.', d: 2 },
          { q: 'Nel calcio a 7 dei Pulcini il fuorigioco…', options: ['Non c’è', 'C’è come nei grandi'], answer: 0, explain: 'Nei Pulcini non si applica.', d: 1 },
        ],
      },
      {
        id: 'form-3',
        title: 'Il calcio a 5 (futsal)',
        icon: '5️⃣',
        cards: [
          {
            title: 'Un altro sport, molto tecnico',
            text: 'Nel calcio a 5 si gioca 4 giocatori più il portiere, su un campo piccolo e duro, con un pallone che rimbalza poco. Le regole sono del regolamento Futsal.',
            scene: { format: 5, actors: [GK('home', [1, 10]), H('2', [10, 10]), H('3', [18, 4]), H('4', [18, 16]), H('9', [27, 10])] },
          },
          {
            title: 'Regole speciali',
            text: 'Niente fuorigioco. La rimessa laterale si fa con i piedi. Le sostituzioni sono “volanti”, senza fermare il gioco. Per le rimesse ci sono solo 4 secondi!',
          },
          {
            title: 'Falli cumulativi',
            text: 'Nel futsal si contano i falli di squadra: dal sesto fallo in ogni tempo gli avversari hanno un tiro libero senza barriera.',
          },
        ],
        quiz: [
          { q: 'Come si fa la rimessa laterale nel calcio a 5?', options: ['Con le mani', 'Con i piedi'], answer: 1, explain: 'Nel futsal si batte il calcio di rimessa con il piede.', d: 2 },
          { q: 'Nel calcio a 5 c’è il fuorigioco?', options: ['Sì', 'No'], answer: 1, explain: 'Nel futsal il fuorigioco non esiste.', d: 1 },
          { q: 'Quanti secondi ci sono per battere una rimessa nel futsal?', options: ['4', '10', '30'], answer: 0, explain: 'La regola dei 4 secondi vale per le riprese del gioco.', d: 3 },
        ],
      },
    ],
  },
  {
    id: 'fairplay',
    title: 'Fair play e rispetto',
    icon: '💚',
    color: '#10b981',
    skill: 'fairplay',
    minAge: 6,
    lessons: [
      {
        id: 'fp-1',
        title: 'Rispetto per tutti',
        icon: '🙌',
        cards: [
          { title: 'Rispetta l’arbitro', text: 'Anche l’arbitro può sbagliare, come noi. Non si protesta: si continua a giocare. Solo il capitano può parlare con lui, con calma.' },
          { title: 'Rispetta gli avversari', text: 'Senza avversari non si può giocare! A inizio e fine partita ci si saluta e ci si stringe la mano.' },
          { title: 'Rispetta i compagni', text: 'Mai prendere in giro chi sbaglia. Una pacca sulla spalla e “dai, la prossima va meglio!” aiuta tutta la squadra.' },
        ],
        quiz: [
          { q: 'L’arbitro fischia un fallo che secondo te non c’era. Cosa fai?', options: ['Protesto forte', 'Continuo a giocare', 'Esco dal campo'], answer: 1, explain: 'Rispettare le decisioni dell’arbitro è parte del gioco.', d: 1 },
          { q: 'Cosa si fa alla fine della partita?', options: ['Ci si saluta e ci si stringe la mano', 'Si va via senza salutare'], answer: 0, explain: 'Il saluto finale è un gesto di rispetto.', d: 1 },
          { q: 'Un compagno sbaglia un gol facile. Cosa gli dici?', options: ['Sei scarso!', 'Dai, la prossima la segni!'], answer: 1, explain: 'Incoraggiare rende la squadra più forte.', d: 1 },
        ],
      },
      {
        id: 'fp-2',
        title: 'Collaborare',
        icon: '🫂',
        cards: [
          { title: 'Parliamo in campo', text: 'Dire “solo!”, “uomo!”, “dai!” aiuta i compagni a decidere. Il calcio si gioca con i piedi, la testa e la voce.' },
          { title: 'L’errore insegna', text: 'Tutti i campioni hanno sbagliato tantissimo da piccoli. Sbagliare vuol dire che stai provando: continua!' },
          { title: 'Passala!', text: 'Un passaggio a un compagno libero vale più di un dribbling difficile. Il gol è di tutta la squadra.' },
        ],
        quiz: [
          { q: 'Cosa vuol dire gridare “uomo!” al compagno?', options: ['Che sta arrivando un avversario', 'Che è finita la partita'], answer: 0, explain: '“Uomo” avvisa che un avversario si avvicina alle spalle.', d: 2 },
          { q: 'Sbagliare è…', options: ['Una vergogna', 'Una parte normale dell’imparare'], answer: 1, explain: 'Si impara anche dagli errori.', d: 1 },
        ],
      },
      {
        id: 'fp-3',
        title: 'Vincere e perdere',
        icon: '🏆',
        cards: [
          { title: 'Palla fuori se uno si fa male', text: 'Se un avversario resta a terra infortunato, metti il pallone fuori. Poi chi riprende il gioco lo restituisce: è fair play!' },
          { title: 'Il cartellino verde', text: 'Nel calcio giovanile FIGC l’arbitro può mostrare il cartellino verde a chi fa un bel gesto: ammettere un fallo, aiutare un avversario, restituire il pallone.' },
          { title: 'Vincere bene, perdere bene', text: 'Quando vinci, non prendere in giro gli avversari. Quando perdi, complimentati con loro e pensa a cosa migliorare.' },
        ],
        quiz: [
          { q: 'Un avversario è a terra infortunato e tu hai il pallone. Cosa fai?', options: ['Vado a segnare', 'Metto il pallone fuori'], answer: 1, explain: 'Fermare il gioco per un infortunato è un gesto di fair play.', d: 1 },
          { q: 'Quando si mostra il cartellino verde?', options: ['Per un gesto di fair play', 'Per un fallo grave'], answer: 0, explain: 'Il verde premia i comportamenti corretti.', d: 1 },
          { q: 'Hai perso la partita. Cosa fai?', options: ['Mi complimento con gli avversari', 'Litigo con l’arbitro'], answer: 0, explain: 'Saper perdere è da campioni.', d: 1 },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = MODULES.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));

export const LESSON_SKILL: Record<string, Skill> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l.module.skill]));

export const ALL_QUESTIONS: (Question & { lesson: string })[] = ALL_LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, lesson: l.id })));

export const SOURCES = [
  { name: 'IFAB – Laws of the Game (Regolamento del Giuoco del Calcio)', url: 'https://www.theifab.com/laws-of-the-game-documents/' },
  { name: 'IFAB – Modifiche 2025/26 (portiere 8 secondi)', url: 'https://www.theifab.com/law-changes/2025-26/' },
  { name: 'IFAB – Modifiche 2026/27', url: 'https://theifab.com/law-changes/latest/' },
  { name: 'FIGC – Settore Giovanile e Scolastico (Comunicato Ufficiale n.1)', url: 'https://www.figc.it/it/giovani/' },
  { name: 'AIA-FIGC – Regolamento del Giuoco del Calcio (edizione italiana)', url: 'https://www.aia-figc.it/' },
];

