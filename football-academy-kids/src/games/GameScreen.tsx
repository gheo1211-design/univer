import { useCallback, useMemo, type ComponentType } from 'react';
import { GAMES, SIM_STORIES } from '../data/games';
import { ALL_QUESTIONS, MODULES } from '../data/lessons';
import { adaptiveDifficulty } from '../lib/progress';
import { shuffle } from '../lib/random';
import { useStore } from '../lib/store';
import { GameShell, type RoundProps } from './GameShell';
import { ChoiceRound, FoulRound, KeeperRound, makeSimRound, OffsideRound, PassRound, PositionRound, TeamRound, UnmarkRound } from './rounds';

const CONFIG: Record<string, { Round: ComponentType<RoundProps>; intro: string; rounds?: number }> = {
  posizione: { Round: PositionRound, intro: 'Ogni giocatore ha il suo posto in campo! Trascina il giocatore giallo dove deve stare.' },
  passaggio: { Round: PassRound, intro: 'Hai il pallone. Guarda bene: passa solo al compagno libero, senza avversari in mezzo!' },
  fuorigioco: { Round: OffsideRound, intro: 'Oggi sei il guardalinee! Guarda dov’è l’attaccante quando parte il passaggio e decidi: fuorigioco o regolare?' },
  smarcati: { Round: UnmarkRound, intro: 'Per ricevere il pallone devi smarcarti: vai in uno spazio libero, lontano dagli avversari.' },
  portiere: { Round: KeeperRound, intro: 'Sei il portiere! Mettiti tra il pallone e il centro della porta, un passo avanti, per parare il tiro.' },
  squadra: { Round: TeamRound, intro: 'Sei il mister! Schiera la squadra: in attacco ci si allarga, in difesa ci si stringe.' },
  falli: { Round: FoulRound, intro: 'Oggi fai l’arbitro! Guarda l’azione e decidi cosa fischiare.' },
};

export function GameScreen({ id }: { id: string }) {
  const { go } = useStore();
  const info = GAMES.find((g) => g.id === id);
  const story = useMemo(() => SIM_STORIES[Math.floor(Math.random() * SIM_STORIES.length)], []);
  const SimRound = useMemo(() => makeSimRound(story), [story]);
  if (!info) return null;
  const exit = () => go({ name: 'games' });
  if (id === 'partita')
    return <GameShell gameId="partita" title={info.title} intro={`Azione: “${story.title}”. Leggi la situazione e scegli la giocata migliore!`} rounds={story.steps.length} Round={SimRound} onExit={exit} />;
  const c = CONFIG[id];
  return <GameShell gameId={id} title={info.title} intro={c.intro} rounds={c.rounds ?? 5} Round={c.Round} onExit={exit} />;
}

/** Quiz misto: domande scelte per età e difficoltà adattiva. */
export function QuizScreen() {
  const { go, profile } = useStore();
  const qs = useMemo(() => {
    const age = profile?.age ?? 8;
    const d = adaptiveDifficulty(age, profile?.games.quiz);
    const allowed = new Set(MODULES.filter((m) => m.minAge <= age).flatMap((m) => m.lessons.map((l) => l.id)));
    const pool = ALL_QUESTIONS.filter((q) => q.d <= d && allowed.has(q.lesson));
    return shuffle(pool).slice(0, 8);
  }, [profile?.age]); // eslint-disable-line react-hooks/exhaustive-deps
  const Round = useCallback((p: RoundProps) => <ChoiceRound q={qs[p.round]} answered={p.answered} onAnswer={p.onAnswer} />, [qs]);
  return <GameShell gameId="quiz" title="Quiz del campione" intro="Rispondi alle domande sul calcio. Puoi ascoltarle con il pulsante blu!" rounds={qs.length} Round={Round} onExit={() => go({ name: 'home' })} />;
}
