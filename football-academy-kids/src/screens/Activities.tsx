import { useEffect, useMemo, useRef, useState } from 'react';
import { ScenePlayer } from '../components/Pitch';
import { Btn, Chip, Panel, Stars, TopBar } from '../components/ui';
import { DRILLS, OBJECTIVES, SAFETY_BASE, type Objective } from '../data/drills';
import { GAMES } from '../data/games';
import { adaptiveDifficulty } from '../lib/progress';
import { speak, stopSpeaking } from '../lib/speech';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

const DIFF = ['', '🟢 Facile', '🟡 Media', '🔴 Difficile'];

export function GamesScreen() {
  const { profile, go } = useStore();
  if (!profile) return null;
  return (
    <div className="pb-6">
      <TopBar title="🎮 Minigiochi" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
        {GAMES.map((g) => {
          const st = profile.games[g.id];
          const d = adaptiveDifficulty(profile.age, st);
          return (
            <button key={g.id} onClick={() => go({ name: 'game', id: g.id })} className="game-card text-left rounded-3xl p-4 border border-white/10 shadow-xl transition active:scale-95" style={{ background: `linear-gradient(160deg, ${g.color}, ${g.color}55)` }}>
              <div className="text-5xl drop-shadow">{g.icon}</div>
              <div className="font-black text-lg leading-tight mt-2">{g.title}</div>
              <div className="text-sm font-semibold text-white/85 leading-snug">{g.desc}</div>
              <div className="flex items-center justify-between mt-3">
                <Stars n={st?.best ?? 0} size="text-base" />
                <span className="text-[11px] font-black bg-black/25 rounded-full px-2 py-0.5">{DIFF[d]}</span>
              </div>
              {g.minAge > profile.age && <div className="text-[11px] font-bold mt-1 text-white/75">Consigliato dai {g.minAge} anni</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TrainingScreen() {
  const { profile, go } = useStore();
  const [obj, setObj] = useState<Objective | 'all'>('all');
  const [forMe, setForMe] = useState(true);
  const [diff, setDiff] = useState<0 | 1 | 2 | 3>(0);
  const list = useMemo(
    () => DRILLS.filter((d) => (obj === 'all' || d.objective === obj) && (!forMe || !profile || (profile.age >= d.minAge && profile.age <= d.maxAge)) && (!diff || d.difficulty === diff)),
    [obj, forMe, diff, profile],
  );
  if (!profile) return null;
  return (
    <div className="pb-6">
      <TopBar title="⚽ Allenamento col pallone" />
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
        <Chip active={obj === 'all'} onClick={() => setObj('all')}>
          Tutti
        </Chip>
        {(Object.keys(OBJECTIVES) as Objective[]).map((o) => (
          <Chip key={o} active={obj === o} onClick={() => setObj(o)}>
            {OBJECTIVES[o].icon} {OBJECTIVES[o].label}
          </Chip>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3">
        <Chip active={forMe} onClick={() => setForMe(!forMe)}>
          🎂 Per i miei {profile.age} anni
        </Chip>
        {[1, 2, 3].map((d) => (
          <Chip key={d} active={diff === d} onClick={() => setDiff(diff === d ? 0 : (d as 1 | 2 | 3))}>
            {DIFF[d]}
          </Chip>
        ))}
      </div>
      {list.length === 0 && <Panel className="p-6 text-center font-bold">Nessun esercizio con questi filtri.</Panel>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((d) => (
          <button key={d.id} onClick={() => go({ name: 'drill', id: d.id })} className="text-left rounded-3xl bg-white/[.07] border border-white/10 p-4 flex gap-4 items-center active:scale-95 transition hover:bg-white/10">
            <div className="w-16 h-16 rounded-2xl bg-lime-400/90 grid place-items-center text-4xl shrink-0">{d.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="font-black text-lg leading-tight">{d.title}</div>
              <div className="text-xs font-bold text-white/70 mt-1">
                {OBJECTIVES[d.objective].icon} {OBJECTIVES[d.objective].label} · {d.minutes} min · {d.minAge}-{d.maxAge} anni
              </div>
              <div className="text-xs font-bold mt-1">
                {DIFF[d.difficulty]} · {d.people} {profile.drills[d.id] ? `· ✅ ${profile.drills[d.id]}×` : ''}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [run, setRun] = useState(false);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (!run) return;
    ref.current = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [run]);
  useEffect(() => {
    if (left === 0 && run) {
      setRun(false);
      sfx('whistle');
      speak('Tempo scaduto! Ottimo lavoro, ora riposati e bevi un po’ d’acqua.');
    }
  }, [left, run]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <Panel className="p-4 flex items-center gap-4">
      <div className="text-5xl font-black tabular-nums flex-1">
        ⏱️ {mm}:{ss}
      </div>
      <Btn variant={run ? 'orange' : 'green'} onClick={() => setRun(!run)}>
        {run ? '⏸' : '▶'}
      </Btn>
      <Btn variant="ghost" onClick={() => (setRun(false), setLeft(minutes * 60))} aria-label="Azzera timer">
        ↺
      </Btn>
    </Panel>
  );
}

export function DrillScreen({ id }: { id: string }) {
  const { go, record } = useStore();
  const drill = DRILLS.find((d) => d.id === id);
  const [step, setStep] = useState(-1);
  const [done, setDone] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!drill) return null;

  const readAll = (i = 0) => {
    if (i >= drill.steps.length) {
      setStep(-1);
      return;
    }
    setStep(i);
    speak(`Passo ${i + 1}. ${drill.steps[i]}`, () => setTimeout(() => readAll(i + 1), 350));
  };

  return (
    <div className="pb-10">
      <TopBar title={`${drill.icon} ${drill.title}`} onBack={() => go({ name: 'training' })} />
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-2xl">
          <ScenePlayer scene={{ duration: 4, ...drill.scene }} />
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-bold">
          {[`${OBJECTIVES[drill.objective].icon} ${OBJECTIVES[drill.objective].label}`, `🎂 ${drill.minAge}-${drill.maxAge} anni`, DIFF[drill.difficulty], `👥 ${drill.people}`, `⏱️ ${drill.minutes} min`, `📐 ${drill.space}`].map((t) => (
            <span key={t} className="bg-white/10 rounded-full px-3 py-1">
              {t}
            </span>
          ))}
        </div>
        <Panel className="p-4">
          <div className="font-black mb-2">🎒 Cosa serve</div>
          <div className="font-semibold text-white/90">{drill.equipment.join(' · ')}</div>
        </Panel>
        <Panel className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-black text-lg">📋 Come si fa</div>
            <Btn variant="blue" size="sm" onClick={() => (step >= 0 ? (stopSpeaking(), setStep(-1)) : readAll())}>
              {step >= 0 ? '⏹ Stop' : '🔊 Ascolta tutto'}
            </Btn>
          </div>
          <ol className="space-y-2">
            {drill.steps.map((s, i) => (
              <li key={i} className={`flex gap-3 items-start rounded-2xl p-2 transition ${step === i ? 'bg-sky-500/30 ring-2 ring-sky-400' : ''}`}>
                <span className="w-8 h-8 rounded-full bg-lime-400 text-lime-950 font-black grid place-items-center shrink-0">{i + 1}</span>
                <span className="text-lg font-semibold leading-snug">{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-3 font-bold text-amber-300">🔁 {drill.reps}</div>
        </Panel>
        <Timer minutes={drill.minutes} />
        <Panel className="p-4 border-amber-400/40">
          <div className="font-black text-lg mb-2">🦺 Sicurezza</div>
          <ul className="space-y-1.5 font-semibold text-white/90">
            {[...drill.safety, ...SAFETY_BASE].map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>
        </Panel>
        <Btn
          size="lg"
          className="w-full"
          disabled={done}
          onClick={() => {
            setDone(true);
            sfx('win');
            record({ type: 'drill', id: drill.id });
            speak('Bravissimo! Esercizio completato.');
          }}
        >
          {done ? '✅ Completato!' : '💪 Ho finito l’esercizio!'}
        </Btn>
      </div>
    </div>
  );
}
