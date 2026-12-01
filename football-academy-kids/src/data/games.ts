import type { FormatId, Pt } from '../lib/field';
import type { Skill } from '../lib/progress';
import { A, GK, H, REF, type Scene, type SceneActor } from '../lib/scene';

export interface GameInfo {
  id: string;
  title: string;
  icon: string;
  desc: string;
  skill: Skill;
  color: string;
  minAge: number;
}

export const GAMES: GameInfo[] = [
  { id: 'posizione', title: 'Trova la posizione', icon: '📍', desc: 'Trascina il giocatore nel posto giusto', skill: 'tattica', color: '#8b5cf6', minAge: 6 },
  { id: 'passaggio', title: 'A chi passo?', icon: '🎯', desc: 'Tocca il compagno libero', skill: 'tecnica', color: '#22c55e', minAge: 6 },
  { id: 'fuorigioco', title: 'Fuorigioco?', icon: '🚩', desc: 'Sei un guardalinee: decidi tu!', skill: 'regole', color: '#f59e0b', minAge: 8 },
  { id: 'smarcati', title: 'Smarcati!', icon: '🙋', desc: 'Trova lo spazio libero per ricevere', skill: 'tattica', color: '#06b6d4', minAge: 7 },
  { id: 'portiere', title: 'Difendi la porta', icon: '🧤', desc: 'Piazza il portiere e para il tiro', skill: 'tecnica', color: '#3b82f6', minAge: 6 },
  { id: 'squadra', title: 'Organizza la squadra', icon: '📋', desc: 'Schiera i compagni in attacco e in difesa', skill: 'tattica', color: '#ec4899', minAge: 8 },
  { id: 'falli', title: 'Falli e situazioni', icon: '🟨', desc: 'Fai l’arbitro: cosa fischi?', skill: 'regole', color: '#ef4444', minAge: 6 },
  { id: 'partita', title: 'Simula la partita', icon: '🏟️', desc: 'Prendi le decisioni durante l’azione', skill: 'tattica', color: '#14b8a6', minAge: 7 },
];

export const GAME_SKILL: Record<string, Skill> = Object.fromEntries(GAMES.map((g) => [g.id, g.skill]));

/* ---------- Moduli per formato (squadra di casa che attacca verso destra) ---------- */

export interface Formation {
  name: string;
  roles: string[];
  attack: Pt[];
  defense: Pt[];
}

export const FORMATIONS: Record<FormatId, Formation[]> = {
  11: [
    {
      name: '4-3-3',
      roles: ['P', 'TD', 'DC', 'DC', 'TS', 'CC', 'M', 'CC', 'AD', 'ATT', 'AS'],
      attack: [[4, 34], [40, 62], [28, 44], [28, 24], [40, 6], [55, 46], [48, 34], [55, 22], [80, 62], [86, 34], [80, 6]],
      defense: [[3, 34], [20, 54], [16, 40], [16, 28], [20, 14], [30, 42], [26, 34], [30, 26], [40, 56], [46, 34], [40, 12]],
    },
    {
      name: '4-4-2',
      roles: ['P', 'TD', 'DC', 'DC', 'TS', 'ED', 'CC', 'CC', 'ES', 'ATT', 'ATT'],
      attack: [[4, 34], [40, 62], [28, 44], [28, 24], [40, 6], [70, 60], [52, 40], [52, 28], [70, 8], [86, 40], [86, 28]],
      defense: [[3, 34], [20, 54], [16, 40], [16, 28], [20, 14], [32, 54], [30, 40], [30, 28], [32, 14], [44, 40], [44, 28]],
    },
  ],
  9: [
    {
      name: '3-3-2',
      roles: ['P', 'DD', 'DC', 'DS', 'ED', 'CC', 'ES', 'ATT', 'ATT'],
      attack: [[3, 22.5], [20, 38], [16, 22.5], [20, 7], [38, 41], [32, 22.5], [38, 4], [52, 29], [52, 16]],
      defense: [[2, 22.5], [12, 33], [10, 22.5], [12, 12], [22, 36], [20, 22.5], [22, 9], [30, 28], [30, 17]],
    },
    {
      name: '3-2-3',
      roles: ['P', 'DD', 'DC', 'DS', 'CC', 'CC', 'AD', 'ATT', 'AS'],
      attack: [[3, 22.5], [20, 38], [16, 22.5], [20, 7], [32, 28], [32, 17], [50, 41], [54, 22.5], [50, 4]],
      defense: [[2, 22.5], [12, 33], [10, 22.5], [12, 12], [20, 27], [20, 18], [28, 38], [30, 22.5], [28, 7]],
    },
  ],
  7: [
    {
      name: '2-3-1',
      roles: ['P', 'DD', 'DS', 'ED', 'CC', 'ES', 'ATT'],
      attack: [[3, 17.5], [16, 27], [16, 8], [32, 32], [26, 17.5], [32, 3], [44, 17.5]],
      defense: [[2, 17.5], [10, 23], [10, 12], [18, 28], [17, 17.5], [18, 7], [26, 17.5]],
    },
    {
      name: '3-2-1',
      roles: ['P', 'DD', 'DC', 'DS', 'CC', 'CC', 'ATT'],
      attack: [[3, 17.5], [18, 30], [14, 17.5], [18, 5], [30, 24], [30, 11], [44, 17.5]],
      defense: [[2, 17.5], [10, 26], [8, 17.5], [10, 9], [18, 22], [18, 13], [26, 17.5]],
    },
  ],
  5: [
    {
      name: 'Rombo 1-2-1',
      roles: ['P', 'C', 'LD', 'LS', 'PIV'],
      attack: [[2, 10], [12, 10], [22, 17], [22, 3], [32, 10]],
      defense: [[1.5, 10], [7, 10], [13, 15], [13, 5], [19, 10]],
    },
    {
      name: 'Quadrato 2-2',
      roles: ['P', 'DD', 'DS', 'AD', 'AS'],
      attack: [[2, 10], [14, 15], [14, 5], [28, 15], [28, 5]],
      defense: [[1.5, 10], [8, 14], [8, 6], [17, 14], [17, 6]],
    },
  ],
};

export const ROLE_NAMES: Record<string, string> = {
  P: 'Portiere',
  TD: 'Terzino destro',
  TS: 'Terzino sinistro',
  DC: 'Difensore centrale',
  DD: 'Difensore destro',
  DS: 'Difensore sinistro',
  CC: 'Centrocampista',
  M: 'Mediano',
  ED: 'Esterno destro',
  ES: 'Esterno sinistro',
  AD: 'Ala destra',
  AS: 'Ala sinistra',
  ATT: 'Attaccante',
  C: 'Centrale',
  LD: 'Laterale destro',
  LS: 'Laterale sinistro',
  PIV: 'Pivot',
};

/* ---------- Trova la posizione ---------- */

export interface PositionTask {
  prompt: string;
  format: FormatId;
  zoom?: Scene['zoom'];
  label: string;
  start: Pt;
  context: SceneActor[];
  ball?: Pt;
  target: { x: number; y: number; w: number; h: number };
  explain: string;
  minDifficulty: 1 | 2 | 3;
}

export const POSITION_TASKS: PositionTask[] = [
  { prompt: 'Sei il portiere. Il pallone è a centrocampo: dove ti metti?', format: 7, label: '1', start: [20, 30], context: [A('9', [30, 17.5])], ball: [29, 17.5], target: { x: 1, y: 13, w: 7, h: 9 }, explain: 'Il portiere sta al centro della porta, un po’ avanti rispetto alla linea.', minDifficulty: 1 },
  { prompt: 'Sei il terzino destro e la squadra difende: torna al tuo posto sulla fascia destra!', format: 11, label: '2', start: [60, 40], context: [H('5', [16, 40]), H('6', [16, 28]), H('3', [20, 14]), GK('home', [3, 34])], ball: [45, 50], target: { x: 10, y: 48, w: 20, h: 16 }, explain: 'Il terzino destro difende sulla fascia destra, in linea con i difensori.', minDifficulty: 1 },
  { prompt: 'Sei l’ala sinistra e stiamo attaccando: allarga il campo!', format: 11, label: '11', start: [60, 34], context: [H('9', [86, 34]), H('7', [80, 62]), A('4', [90, 28]), A('5', [90, 40])], ball: [62, 30], target: { x: 62, y: 0, w: 30, h: 10 }, explain: 'L’ala sinistra sta larga vicino alla linea laterale sinistra per dare ampiezza.', minDifficulty: 1 },
  { prompt: 'Calcio d’angolo per noi! Sei l’attaccante: vai a colpire davanti alla porta.', format: 11, zoom: 'right', label: '9', start: [75, 50], context: [H('7', [105, 0.5]), GK('away', [103, 34]), A('5', [98, 36])], ball: [104.5, 0.8], target: { x: 94, y: 26, w: 10, h: 16 }, explain: 'Sul calcio d’angolo l’attaccante va davanti alla porta, nell’area piccola o al dischetto.', minDifficulty: 1 },
  { prompt: 'Rigore per noi. Tu non lo tiri: dove devi aspettare?', format: 11, zoom: 'right', label: '8', start: [95, 25], context: [H('9', [92, 34]), GK('away', [104.6, 34])], ball: [94, 34], target: { x: 72, y: 12, w: 12, h: 44 }, explain: 'Durante il rigore gli altri giocatori stanno fuori dall’area e fuori dalla lunetta.', minDifficulty: 2 },
  { prompt: 'Sei il difensore centrale. Marca il 9 avversario: mettiti tra lui e la porta!', format: 11, zoom: 'left', label: '5', start: [35, 50], context: [A('9', [24, 30]), GK('home', [2, 34])], ball: [40, 25], target: { x: 17, y: 28, w: 5, h: 6 }, explain: 'Marcare vuol dire stare tra l’avversario e la propria porta, a breve distanza.', minDifficulty: 1 },
  { prompt: 'Il pallone è sulla nostra fascia sinistra in difesa. Sei il centrocampista centrale: spostati verso il pallone!', format: 7, label: '4', start: [26, 25], context: [A('7', [15, 4]), H('2', [10, 23]), H('3', [10, 9]), GK('home', [2, 17.5])], ball: [15, 4], target: { x: 12, y: 5, w: 12, h: 10 }, explain: 'In difesa tutta la squadra scivola verso il lato del pallone.', minDifficulty: 2 },
  { prompt: 'Il compagno 7 ha il pallone ed è pressato. Dagli sostegno: mettiti dietro di lui, di lato.', format: 11, label: '8', start: [70, 30], context: [H('7', [60, 56]), A('3', [65, 57])], ball: [60.5, 56], target: { x: 48, y: 44, w: 9, h: 10 }, explain: 'Il sostegno sta dietro e di lato al compagno: così il passaggio è facile e sicuro.', minDifficulty: 2 },
  { prompt: 'Punizione per gli avversari vicino alla nostra porta: fai la barriera!', format: 11, zoom: 'left', label: '6', start: [40, 55], context: [A('10', [27, 34]), GK('home', [1.5, 32])], ball: [26, 34], target: { x: 15, y: 30, w: 3.5, h: 7 }, explain: 'La barriera sta tra il pallone e la porta, a 9,15 metri dal pallone.', minDifficulty: 2 },
  { prompt: 'Calcio d’inizio degli avversari. Dove devi stare?', format: 11, label: '10', start: [70, 30], context: [A('9', [52.5, 34]), A('10', [55, 36])], ball: [52.5, 34], target: { x: 25, y: 8, w: 18, h: 52 }, explain: 'Al calcio d’inizio ogni squadra sta nella propria metà campo e gli avversari fuori dal cerchio.', minDifficulty: 2 },
  { prompt: 'Sei l’attaccante. Mettiti in linea con l’ultimo difensore, così non sei in fuorigioco!', format: 11, zoom: 'right', label: '9', start: [70, 50], context: [H('10', [64, 30]), A('4', [80, 30]), A('5', [80, 42]), GK('away', [102, 34])], ball: [64.5, 30], target: { x: 77.5, y: 22, w: 2.5, h: 28 }, explain: 'In linea con il penultimo difensore sei in posizione regolare, pronto a scattare.', minDifficulty: 3 },
  { prompt: 'Rimessa laterale per noi a destra. Avvicinati per ricevere libero!', format: 11, label: '7', start: [80, 30], context: [H('2', [70, 68.4]), A('3', [78, 60])], ball: [70, 68], target: { x: 62, y: 56, w: 10, h: 10 }, explain: 'Chi riceve la rimessa si avvicina in uno spazio libero, lontano dall’avversario.', minDifficulty: 2 },
];

/* ---------- Falli e situazioni ---------- */

export interface FoulCase {
  text: string;
  scene: Scene;
  options: string[];
  answer: number;
  explain: string;
  d: 1 | 2 | 3;
}

const ref = REF([50, 40]);

export const FOUL_CASES: FoulCase[] = [
  { text: 'Il difensore rosso fa lo sgambetto all’attaccante blu a centrocampo.', scene: { actors: [H('9', [48, 34], [53, 34], [54, 36]), A('4', [56, 30], [53, 33]), ref], ball: [[49, 34], [54, 34], [56, 34]] }, options: ['Punizione diretta', 'Rimessa laterale', 'Nessun fallo'], answer: 0, explain: 'Lo sgambetto è un fallo da punizione diretta.', d: 1 },
  { text: 'Dentro la sua area, il difensore rosso spinge l’attaccante blu.', scene: { zoom: 'right', actors: [H('9', [90, 34], [95, 34], [96, 37]), A('5', [97, 31], [95, 33])], ball: [[91, 34], [96, 34], [98, 34]] }, options: ['Calcio di rigore', 'Punizione indiretta', 'Calcio d’angolo'], answer: 0, explain: 'Fallo da punizione diretta nella propria area: rigore!', d: 1 },
  { text: 'Il difensore rosso, nella sua area, allarga il braccio e ferma il tiro con la mano.', scene: { zoom: 'right', actors: [H('9', [86, 30]), A('5', [94, 32], [94, 32])], ball: [[86.5, 30], [94, 31.5], [92, 34]] }, options: ['Calcio di rigore', 'Nessun fallo', 'Calcio di rinvio'], answer: 0, explain: 'Il fallo di mano volontario in area è punito con il rigore.', d: 1 },
  { text: 'L’attaccante blu tira e il pallone esce sul fondo senza toccare nessuno.', scene: { zoom: 'right', actors: [H('9', [85, 50]), GK('away', [103, 34])], ball: [[85.5, 50], [106, 45]] }, options: ['Calcio di rinvio', 'Calcio d’angolo', 'Rimessa laterale'], answer: 0, explain: 'Ultimo tocco dell’attaccante: calcio di rinvio per chi difende.', d: 1 },
  { text: 'Il difensore rosso devia il pallone oltre la sua linea di fondo.', scene: { zoom: 'right', actors: [H('7', [88, 60]), A('2', [98, 52], [100, 50])], ball: [[88.5, 60], [99, 51], [106, 47]] }, options: ['Calcio d’angolo', 'Calcio di rinvio', 'Punizione diretta'], answer: 0, explain: 'Ultimo tocco del difensore oltre la sua linea di fondo: calcio d’angolo.', d: 1 },
  { text: 'Il difensore rosso entra sul pallone e lo porta via, senza toccare l’avversario.', scene: { actors: [H('7', [50, 34], [54, 34]), A('3', [57, 38], [54, 36])], ball: [[51, 34], [55, 35], [58, 42]] }, options: ['Nessun fallo, si gioca', 'Punizione diretta', 'Rigore'], answer: 0, explain: 'Un contrasto pulito sul pallone è regolare.', d: 1 },
  { text: 'Il difensore alza il piede altissimo vicino alla testa dell’avversario, senza toccarlo.', scene: { actors: [H('9', [60, 34], [62, 34]), A('5', [64, 33], [63, 33])], ball: [[60, 32], [62.5, 32]] }, options: ['Punizione indiretta', 'Calcio di rigore', 'Nessun fallo'], answer: 0, explain: 'Il gioco pericoloso senza contatto si punisce con una punizione indiretta.', d: 2 },
  { text: 'Il difensore passa volontariamente il pallone col piede al suo portiere, che lo prende con le mani.', scene: { zoom: 'left', actors: [H('5', [18, 30]), GK('home', [3, 34], [4, 32])], ball: [[18.5, 30], [4.2, 32]] }, options: ['Punizione indiretta per gli avversari', 'Calcio di rigore', 'Nessun fallo'], answer: 0, explain: 'Su passaggio volontario di piede di un compagno, il portiere non può usare le mani: punizione indiretta.', d: 3 },
  { text: 'Il pallone tocca la linea laterale, ma una parte è ancora sopra la linea.', scene: { actors: [H('7', [50, 64], [52, 66])], ball: [[50, 64], [52, 67.8], [55, 64]] }, options: ['Si continua a giocare', 'Rimessa laterale'], answer: 0, explain: 'Il pallone è fuori solo quando supera completamente la linea.', d: 2 },
  { text: 'Il giocatore blu batte la rimessa laterale direttamente in porta senza che nessuno la tocchi.', scene: { zoom: 'right', actors: [H('2', [95, 68.6]), GK('away', [103, 34])], ball: [[95, 68], [104.8, 36]] }, options: ['Gol valido', 'Non è gol: calcio di rinvio', 'Calcio di rigore'], answer: 1, explain: 'Da rimessa laterale non si può segnare direttamente: si riprende con il calcio di rinvio.', d: 3 },
  { text: 'Il portiere rosso tiene il pallone in mano per più di 8 secondi.', scene: { zoom: 'right', actors: [GK('away', [100, 34], [99, 33], [100, 34]), H('9', [90, 34])], ball: [[99.6, 34], [98.6, 33], [99.6, 34]] }, options: ['Calcio d’angolo per i blu', 'Nessun fallo', 'Rigore'], answer: 0, explain: 'Regola IFAB 2025/26: oltre 8 secondi, calcio d’angolo agli avversari.', d: 3 },
  { text: 'Calcio d’angolo dei blu: il pallone entra direttamente in porta.', scene: { zoom: 'right', actors: [H('11', [105, 0.5]), GK('away', [103, 34])], ball: [[104.5, 0.8], [104.8, 31]] }, options: ['Gol valido', 'Non è gol', 'Si ripete l’angolo'], answer: 0, explain: 'Dal calcio d’angolo si può segnare direttamente.', d: 2 },
  { text: 'Il fallo avviene proprio sulla linea dell’area di rigore.', scene: { zoom: 'right', highlights: [{ kind: 'line', x1: 88.5, y1: 13.84, x2: 88.5, y2: 54.16, color: '#facc15' }], actors: [H('9', [84, 40], [88.5, 40]), A('4', [92, 40], [89, 40])], ball: [[85, 40], [89.3, 40]] }, options: ['Calcio di rigore', 'Punizione fuori area'], answer: 0, explain: 'Le linee fanno parte dell’area: il fallo sulla linea è in area, quindi rigore.', d: 3 },
  { text: 'Il difensore trattiene la maglia dell’attaccante che sta scappando.', scene: { actors: [H('9', [60, 30], [66, 30]), A('4', [58, 31], [64, 31])], ball: [[61, 30], [67, 30]] }, options: ['Punizione diretta', 'Nessun fallo', 'Rimessa laterale'], answer: 0, explain: 'Trattenere un avversario è fallo da punizione diretta.', d: 1 },
];

/* ---------- Simula la partita ---------- */

export interface SimOption {
  label: string;
  correct: boolean;
  feedback: string;
  ball?: Pt[];
  moves?: Record<number, Pt>;
}

export interface SimStep {
  text: string;
  actors: SceneActor[];
  ball: Pt;
  zoom?: Scene['zoom'];
  options: SimOption[];
}

export interface SimStory {
  title: string;
  icon: string;
  steps: SimStep[];
}

export const SIM_STORIES: SimStory[] = [
  {
    title: 'Contropiede!',
    icon: '⚡',
    steps: [
      {
        text: 'Hai recuperato palla a centrocampo (sei il 10). Il 9 scatta in avanti, un avversario corre verso di te.',
        actors: [H('10', [50, 34]), H('9', [62, 30]), A('6', [55, 36]), A('4', [75, 28]), A('5', [75, 42]), GK('away', [103, 34])],
        ball: [50.5, 34],
        options: [
          { label: 'Passo subito al 9 in profondità', correct: true, feedback: 'Bravo! Il passaggio veloce sfrutta la difesa sbilanciata.', ball: [[50.5, 34], [80, 24]], moves: { 1: [80, 24], 0: [62, 36] } },
          { label: 'Torno indietro dal portiere', correct: false, feedback: 'Così perdiamo il contropiede: gli avversari hanno il tempo di tornare.', ball: [[50.5, 34], [20, 34]], moves: { 3: [60, 30], 4: [60, 40] } },
          { label: 'Provo a dribblare tutti', correct: false, feedback: 'Troppo rischioso: ti ruba palla l’avversario vicino.', ball: [[50.5, 34], [55, 36]], moves: { 0: [54, 35] } },
        ],
      },
      {
        text: 'Il 9 arriva sulla fascia vicino all’area. Tu stai correndo verso la porta.',
        actors: [H('10', [70, 36]), H('9', [88, 20]), A('5', [92, 32]), A('4', [84, 24]), GK('away', [103, 34])],
        ball: [88.5, 20],
        zoom: 'right',
        options: [
          { label: 'Corro dentro l’area per ricevere il cross', correct: true, feedback: 'Giusto! Attaccare l’area è fondamentale per segnare.', ball: [[88.5, 20], [94, 38]], moves: { 0: [94, 38] } },
          { label: 'Mi fermo a guardare', correct: false, feedback: 'Se ti fermi, il 9 resta senza nessuno a cui passare.', ball: [[88.5, 20], [92, 31]] },
          { label: 'Vado anch’io sulla fascia vicino al 9', correct: false, feedback: 'Così occupate lo stesso spazio e in area non c’è nessuno.', moves: { 0: [86, 16] } },
        ],
      },
      {
        text: 'Ricevi dentro l’area. Il portiere esce verso di te e copre il palo vicino.',
        actors: [H('10', [94, 38]), GK('away', [100, 36]), A('5', [92, 30])],
        ball: [94.5, 38],
        zoom: 'right',
        options: [
          { label: 'Tiro sul palo lontano', correct: true, feedback: 'GOL! Il palo lontano era libero. Fantastico!', ball: [[94.5, 38], [105, 31]] },
          { label: 'Tiro addosso al portiere', correct: false, feedback: 'Parato! Mira dove il portiere non arriva.', ball: [[94.5, 38], [100, 36], [95, 45]] },
          { label: 'Passo indietro senza guardare', correct: false, feedback: 'Il difensore intercetta: era il momento di tirare!', ball: [[94.5, 38], [92, 31]] },
        ],
      },
    ],
  },
  {
    title: 'Difendi la fascia',
    icon: '🛡️',
    steps: [
      {
        text: 'Gli avversari attaccano sulla tua fascia. Sei il terzino 2 e l’ala rossa ha il pallone.',
        actors: [H('2', [30, 56]), H('5', [16, 40]), H('6', [16, 28]), A('7', [38, 60]), A('9', [26, 34]), GK('home', [3, 34])],
        ball: [37.5, 60],
        options: [
          { label: 'Mi metto tra l’ala e la porta, sulle punte', correct: true, feedback: 'Perfetto! Così l’ala non può andare dritta verso la porta.', moves: { 0: [32, 58] } },
          { label: 'Mi butto subito in scivolata', correct: false, feedback: 'L’ala ti salta facilmente: resta in piedi e aspetta il momento giusto.', moves: { 0: [36, 61], 3: [28, 62] }, ball: [[37.5, 60], [28, 62]] },
          { label: 'Corro in attacco', correct: false, feedback: 'Lasci la fascia libera: gli avversari arrivano in porta!', moves: { 0: [60, 56] } },
        ],
      },
      {
        text: 'L’ala ti supera! Il difensore centrale 5 va a chiuderla.',
        actors: [H('2', [32, 58]), H('5', [16, 40]), H('6', [16, 28]), A('7', [24, 58]), A('9', [22, 34]), GK('home', [3, 34])],
        ball: [23.5, 58],
        options: [
          { label: 'Rientro di corsa verso il centro a coprire', correct: true, feedback: 'Ottimo! Ora copri lo spazio lasciato dal 5.', moves: { 0: [18, 44], 1: [22, 54] } },
          { label: 'Mi fermo e protesto con l’arbitro', correct: false, feedback: 'Mai fermarsi! L’azione continua.', moves: { 1: [22, 54] } },
        ],
      },
      {
        text: 'Avete recuperato palla dentro la vostra area. Hai il pallone, il 7 è libero sulla fascia.',
        actors: [H('2', [12, 44]), H('7', [30, 62]), H('5', [14, 34]), A('9', [16, 40]), A('10', [22, 30]), GK('home', [3, 34])],
        ball: [12.5, 44],
        options: [
          { label: 'Passaggio al 7 libero sulla fascia', correct: true, feedback: 'Scelta sicura e intelligente: si riparte!', ball: [[12.5, 44], [30, 62]] },
          { label: 'Dribbling davanti alla porta', correct: false, feedback: 'Rischiosissimo: perdere palla qui vuol dire gol avversario.', ball: [[12.5, 44], [16, 40]] },
        ],
      },
    ],
  },
  {
    title: 'Costruisci dal portiere',
    icon: '🧤',
    steps: [
      {
        text: 'Calcio di rinvio per noi. Sei il difensore centrale 5: dove vai a ricevere?',
        actors: [GK('home', [4, 34]), H('5', [10, 30]), H('6', [10, 38]), H('8', [30, 34]), A('9', [24, 34]), A('11', [26, 20])],
        ball: [4.5, 34],
        zoom: 'left',
        options: [
          { label: 'Mi allargo al limite dell’area, lontano dal 9', correct: true, feedback: 'Bravo! Così il portiere ha una linea di passaggio libera.', moves: { 1: [14, 16] }, ball: [[4.5, 34], [14, 16]] },
          { label: 'Resto vicino al compagno 6', correct: false, feedback: 'Vicini vi marca un solo avversario: allargatevi!', moves: { 1: [10, 36] } },
        ],
      },
      {
        text: 'Hai ricevuto. L’attaccante rosso ti corre addosso, il centrocampista 8 è libero.',
        actors: [GK('home', [4, 34]), H('5', [14, 16]), H('6', [12, 50]), H('8', [28, 28]), A('9', [20, 20]), A('11', [26, 12])],
        ball: [14.5, 16],
        zoom: 'left',
        options: [
          { label: 'Passo al centrocampista 8 libero', correct: true, feedback: 'Esatto! Il passaggio al compagno libero supera il pressing.', ball: [[14.5, 16], [28, 28]] },
          { label: 'Tengo il pallone fermo', correct: false, feedback: 'L’attaccante ti ruba palla vicino alla porta!', moves: { 4: [15, 16] } },
        ],
      },
      {
        text: 'L’8 conduce. Al centro ci sono tanti avversari, ma l’ala 7 è larga e libera.',
        actors: [H('8', [45, 30]), H('7', [62, 62]), H('9', [66, 30]), A('4', [55, 28]), A('6', [56, 34]), A('5', [62, 36]), A('3', [62, 20])],
        ball: [45.5, 30],
        options: [
          { label: 'Cambio gioco verso l’ala libera', correct: true, feedback: 'Spettacolo! Avete trovato lo spazio libero.', ball: [[45.5, 30], [62, 62]], moves: { 1: [66, 62] } },
          { label: 'Passo dritto in mezzo ai difensori', correct: false, feedback: 'Intercettato! Al centro c’era troppa gente.', ball: [[45.5, 30], [56, 34]] },
        ],
      },
    ],
  },
];
