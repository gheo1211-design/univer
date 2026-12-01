import { useCallback, useMemo, useState } from 'react';
import { ScenePlayer } from '../components/Pitch';
import { Bar, Btn, Mascot, SpeakBtn, Stars, TopBar, useAutoSpeak } from '../components/ui';
import { ALL_LESSONS } from '../data/lessons';
import { GameShell, type RoundProps } from '../games/GameShell';
import { ChoiceRound } from '../games/rounds';
import { starsFor } from '../lib/progress';
import { shuffle } from '../lib/random';
import { useStore } from '../lib/store';

export function LessonScreen({ id }: { id: string }) {
  const { go, record } = useStore();
  const lesson = ALL_LESSONS.find((l) => l.id === id);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'cards' | 'quiz' | 'done'>('cards');
  const [stars, setStars] = useState(0);
  const quiz = useMemo(() => shuffle(lesson?.quiz ?? []), [lesson]);
  const Round = useCallback((p: RoundProps) => <ChoiceRound q={quiz[p.round]} answered={p.answered} onAnswer={p.onAnswer} />, [quiz]);
  const card = lesson?.cards[i];
  useAutoSpeak(phase === 'cards' && card ? `${card.title}. ${card.text}` : null);
  if (!lesson || !card) return null;
  const exit = () => go({ name: 'home' });

  if (phase === 'quiz')
    return (
      <GameShell
        gameId={`lesson-${lesson.id}`}
        title={`Quiz: ${lesson.title}`}
        intro=""
        skipIntro
        rounds={quiz.length}
        Round={Round}
        onExit={exit}
        onComplete={(c, t) => {
          const s = Math.max(1, starsFor(c, t));
          setStars(s);
          record({ type: 'lesson', id: lesson.id, stars: s });
          setPhase('done');
        }}
      />
    );

  if (phase === 'done')
    return (
      <div className="max-w-md mx-auto pt-16 text-center space-y-6 pop-in">
        <Mascot size={120} mood="wow" className="mx-auto bounce-soft" />
        <div className="text-3xl font-black">Lezione completata!</div>
        <div className="text-xl font-bold text-white/80">
          {lesson.icon} {lesson.title}
        </div>
        <Stars n={stars} size="text-5xl" />
        <Btn size="lg" className="w-full" onClick={exit}>
          Continua il percorso ➜
        </Btn>
      </div>
    );

  const last = i === lesson.cards.length - 1;
  return (
    <div className="pb-10">
      <TopBar title={`${lesson.icon} ${lesson.title}`} onBack={exit} right={<span className="font-black text-white/70">{i + 1}/{lesson.cards.length}</span>} />
      <Bar value={(i + 1) / (lesson.cards.length + 1)} color={lesson.module.color} className="mb-4" />
      <div key={i} className="max-w-3xl mx-auto space-y-4 slide-in">
        <div className="flex items-start gap-3">
          <Mascot size={56} mood={i % 2 ? 'think' : 'happy'} className="shrink-0" />
          <div className="flex-1">
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">{card.title}</h2>
          </div>
          <SpeakBtn text={`${card.title}. ${card.text}`} label="Ascolta" />
        </div>
        <p className="text-xl sm:text-2xl font-semibold leading-relaxed text-white/95">{card.text}</p>
        {card.scene && (
          <div className="rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-2xl">
            <ScenePlayer scene={card.scene} />
          </div>
        )}
        <div className="flex gap-3 pt-2">
          {i > 0 && (
            <Btn variant="ghost" onClick={() => setI(i - 1)}>
              ‹
            </Btn>
          )}
          <Btn size="lg" className="flex-1" onClick={() => (last ? setPhase('quiz') : setI(i + 1))}>
            {last ? '❓ Vai al quiz' : 'Avanti ➜'}
          </Btn>
        </div>
      </div>
    </div>
  );
}
