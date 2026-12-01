import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Bar, Btn, Bubble, Mascot, SpeakBtn, Stars, TopBar } from '../components/ui';
import { adaptiveDifficulty, starsFor, type Difficulty } from '../lib/progress';
import { speak } from '../lib/speech';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

export interface RoundProps {
  difficulty: Difficulty;
  round: number;
  answered: boolean;
  onAnswer: (correct: boolean, explain: string) => void;
}

interface ShellProps {
  gameId: string;
  title: string;
  intro: string;
  rounds?: number;
  Round: ComponentType<RoundProps>;
  onExit: () => void;
  /** Se presente, il risultato non viene salvato come minigioco ma passato al chiamante (es. quiz di fine lezione). */
  onComplete?: (correct: number, total: number) => void;
  skipIntro?: boolean;
}

const PRAISE = ['Bravissimo!', 'Grande!', 'Perfetto!', 'Che campione!', 'Esatto!', 'Super!'];
const TRY = ['Quasi!', 'Non proprio…', 'Riproviamo la prossima!', 'Ci sei quasi!'];

export function GameShell({ gameId, title, intro, rounds = 5, Round, onExit, onComplete, skipIntro }: ShellProps) {
  const { profile, record } = useStore();
  const difficulty = useMemo(() => adaptiveDifficulty(profile?.age ?? 8, profile?.games[gameId]), [gameId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro');
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; head: string } | null>(null);
  const [runId, setRunId] = useState(0);

  const correct = results.filter(Boolean).length;
  const stars = starsFor(correct, rounds);

  const onAnswer = (ok: boolean, explain: string) => {
    if (feedback) return;
    sfx(ok ? 'ok' : 'ko');
    const head = ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : TRY[Math.floor(Math.random() * TRY.length)];
    setResults((r) => [...r, ok]);
    setFeedback({ ok, text: explain, head });
    speak(`${head} ${explain}`);
  };

  const next = () => {
    setFeedback(null);
    if (round + 1 >= rounds) {
      setPhase('end');
    } else setRound((r) => r + 1);
  };

  useEffect(() => {
    if (phase !== 'end') return;
    sfx(stars >= 2 ? 'win' : 'ok');
    if (onComplete) onComplete(correct, rounds);
    else record({ type: 'game', id: gameId, correct, total: rounds, stars });
    speak(stars === 3 ? 'Fantastico! Tre stelle!' : stars === 2 ? 'Molto bene! Due stelle.' : 'Buon allenamento! Riprova per migliorare.');
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = () => {
    setRound(0);
    setResults([]);
    setFeedback(null);
    setRunId((n) => n + 1);
    setPhase('play');
  };

  if (phase === 'intro')
    return (
      <div className="pb-8">
        <TopBar title={title} onBack={onExit} />
        <div className="max-w-xl mx-auto mt-6 space-y-6 pop-in">
          <Bubble speakText={intro}>{intro}</Bubble>
          <div className="flex items-center justify-center gap-2 text-white/80 font-bold">
            Difficoltà: {['', '🟢 Facile', '🟡 Media', '🔴 Difficile'][difficulty]}
          </div>
          <Btn size="lg" className="w-full" onClick={() => setPhase('play')}>
            ▶ Gioca!
          </Btn>
        </div>
      </div>
    );

  if (phase === 'end')
    return (
      <div className="pb-8">
        <TopBar title={title} onBack={onExit} />
        <div className="max-w-md mx-auto mt-8 text-center space-y-5 pop-in">
          <Mascot size={110} mood={stars >= 2 ? 'wow' : 'happy'} className="mx-auto bounce-soft" />
          <div className="text-3xl font-black">{stars === 3 ? 'Perfetto!' : stars === 2 ? 'Molto bene!' : 'Continua così!'}</div>
          <Stars n={stars} size="text-5xl" />
          <div className="text-xl font-bold text-white/85">
            {correct} su {rounds} corrette
          </div>
          <div className="flex gap-3">
            <Btn variant="ghost" className="flex-1" onClick={onExit}>
              Esci
            </Btn>
            {!onComplete && (
              <Btn className="flex-1" onClick={restart}>
                ↻ Rigioca
              </Btn>
            )}
          </div>
        </div>
      </div>
    );

  return (
    <div className="pb-48">
      <TopBar
        title={title}
        onBack={onExit}
        right={
          <div className="flex gap-1" aria-label={`Domanda ${round + 1} di ${rounds}`}>
            {Array.from({ length: rounds }, (_, i) => (
              <span key={i} className={`w-3 h-3 rounded-full ${i < results.length ? (results[i] ? 'bg-lime-400' : 'bg-rose-500') : i === round ? 'bg-white' : 'bg-white/25'}`} />
            ))}
          </div>
        }
      />
      <Bar value={(round + (feedback ? 1 : 0)) / rounds} className="mb-3" />
      <div className="max-w-4xl mx-auto">
        <Round key={`${runId}-${round}`} difficulty={difficulty} round={round} answered={!!feedback} onAnswer={onAnswer} />
      </div>
      {feedback && (
        <div className={`fixed inset-x-0 bottom-0 z-30 slide-up ${feedback.ok ? 'bg-lime-400 text-lime-950' : 'bg-rose-500 text-white'} rounded-t-3xl shadow-2xl`}>
          <div className="max-w-3xl mx-auto px-5 pt-4 pb-[max(env(safe-area-inset-bottom),1rem)]">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{feedback.ok ? '✅' : '💡'}</span>
              <div className="flex-1">
                <div className="text-2xl font-black">{feedback.head}</div>
                <div className="font-bold leading-snug">{feedback.text}</div>
              </div>
              <SpeakBtn text={`${feedback.head} ${feedback.text}`} />
            </div>
            <Btn variant={feedback.ok ? 'white' : 'white'} size="lg" className="w-full mt-3" onClick={next}>
              {round + 1 >= rounds ? 'Risultati' : 'Avanti ➜'}
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/** Istruzione del round con pulsante di ascolto e lettura automatica. */
export function Prompt({ text, sub }: { text: string; sub?: string }) {
  const { data } = useStore();
  useEffect(() => {
    if (!data.settings.autoVoice) return;
    const id = setTimeout(() => speak(text), 200);
    return () => clearTimeout(id);
  }, [text, data.settings.autoVoice]);
  return (
    <div className="flex items-start gap-3 mb-3">
      <div className="flex-1">
        <div className="text-xl sm:text-2xl font-black leading-tight">{text}</div>
        {sub && <div className="text-white/70 font-semibold mt-1">{sub}</div>}
      </div>
      <SpeakBtn text={text} />
    </div>
  );
}
