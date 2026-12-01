import { useMemo, useRef, useState } from 'react';
import { Arrow, Ball, Highlight, OffsideLine, Pitch, ScenePlayer, Token, useBallFlight, useFieldDrag, type TokenState } from '../components/Pitch';
import { Btn } from '../components/ui';
import { FOUL_CASES, FORMATIONS, POSITION_TASKS, ROLE_NAMES, type SimStory } from '../data/games';
import type { Question } from '../data/lessons';
import { clamp, dist, evaluatePasses, FIELDS, keeperPositionScore, laneBlocker, type FieldSpec, type Pt } from '../lib/field';
import { judgeUnmark, makeOffsideScenario, makePassScenario, makeUnmarkScenario } from '../lib/generators';
import { draw, pick, rand, shuffle } from '../lib/random';
import type { Scene, SceneActor } from '../lib/scene';
import { sfx } from '../lib/sound';
import { Prompt, type RoundProps } from './GameShell';

const Board = ({ children }: { children: React.ReactNode }) => <div className="rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-2xl bg-[#0f6b33]">{children}</div>;

const inField = (p: Pt, f: FieldSpec): Pt => [clamp(p[0], 0.5, f.length - 0.5), clamp(p[1], 0.5, f.width - 0.5)];

/* ---------------- Trova la posizione ---------------- */

export function PositionRound({ difficulty, answered, onAnswer }: RoundProps) {
  const task = useMemo(() => {
    const list = POSITION_TASKS.filter((t) => t.minDifficulty <= difficulty);
    return draw(`pos${difficulty}`, list);
  }, [difficulty]);
  const field = FIELDS[task.format];
  const svgRef = useRef<SVGSVGElement>(null);
  const { startDrag } = useFieldDrag(svgRef);
  const [pos, setPos] = useState<Pt>(task.start);
  const [moved, setMoved] = useState(false);
  const tol = [0, 3, 1.5, 0.6][difficulty] * (field.length / 105) * 1.6;
  const t = task.target;
  const ok = pos[0] >= t.x - tol && pos[0] <= t.x + t.w + tol && pos[1] >= t.y - tol && pos[1] <= t.y + t.h + tol;

  return (
    <div>
      <Prompt text={task.prompt} sub="Trascina il giocatore giallo nel punto giusto, poi premi Conferma." />
      <Board>
        <Pitch format={task.format} zoom={task.zoom} svgRef={svgRef}>
          {answered && <Highlight h={{ kind: 'rect', ...t, color: '#22c55e', label: 'Qui!' }} />}
          {task.context.map((a, i) => (
            <Token key={i} pos={a.path[0]} team={a.team} label={a.label} gk={a.gk} />
          ))}
          {task.ball && <Ball pos={task.ball} />}
          <Token
            pos={pos}
            team="kid"
            label={task.label}
            state={answered ? (ok ? 'ok' : 'ko') : moved ? 'selected' : 'hint'}
            scale={1.15}
            title="Il tuo giocatore: trascinalo"
            onPointerDown={
              answered
                ? undefined
                : (e) =>
                    startDrag(e, (p) => {
                      setPos(inField(p, field));
                      setMoved(true);
                    })
            }
          />
        </Pitch>
      </Board>
      <Btn size="lg" className="w-full mt-4" disabled={answered || !moved} onClick={() => onAnswer(ok, task.explain)}>
        ✔ Conferma
      </Btn>
    </div>
  );
}

/* ---------------- A chi passo? ---------------- */

export function PassRound({ difficulty, answered, onAnswer }: RoundProps) {
  const sc = useMemo(() => makePassScenario(difficulty), [difficulty]);
  const ev = useMemo(() => evaluatePasses(sc.ball, sc.mates, sc.opponents, sc.field, sc.radius), [sc]);
  const { fly, flightPos } = useBallFlight();
  const [chosen, setChosen] = useState<number | null>(null);

  const choose = async (i: number) => {
    if (chosen !== null || answered) return;
    setChosen(i);
    sfx('kick');
    const e = ev[i];
    const end = e.blocker ?? sc.mates[i];
    await fly([sc.ball, end], 650);
    const best = Math.max(...ev.map((x) => x.score));
    if (e.open) onAnswer(true, e.score < best - 0.35 ? 'Passaggio riuscito! C’era anche un compagno più avanti e libero: la prossima volta guardalo.' : 'Compagno libero e linea di passaggio pulita. Ottima scelta!');
    else if (e.offside) onAnswer(false, 'Quel compagno era in fuorigioco: l’arbitro avrebbe fermato il gioco.');
    else onAnswer(false, 'C’era un avversario sulla linea di passaggio e ha intercettato il pallone. Cerca il compagno senza avversari in mezzo.');
  };

  const state = (i: number): TokenState => {
    if (!answered) return chosen === i ? 'selected' : 'hint';
    if (ev[i].open) return 'ok';
    return ev[i].offside ? 'offside' : chosen === i ? 'ko' : 'dim';
  };

  return (
    <div>
      <Prompt text="Hai tu il pallone! A quale compagno passi?" sub="Tocca il compagno libero: nessun avversario deve stare in mezzo." />
      <Board>
        <Pitch format={sc.field.format} showOffsideZone={sc.field.offside !== 'none'}>
          {answered && ev.map((e, i) => (e.open ? <Arrow key={i} from={sc.ball} to={sc.mates[i]} kind="pass" opacity={0.7} /> : null))}
          {sc.opponents.map((o, i) => (
            <Token key={`o${i}`} pos={o} team="away" gk={i === 0} label={i === 0 ? '1' : String(i + 2)} />
          ))}
          <Token pos={sc.ball} team="kid" label="TU" />
          {sc.mates.map((m, i) => (
            <Token key={`m${i}`} pos={m} team="home" label={String([7, 9, 10, 11][i])} state={state(i)} onClick={() => choose(i)} title={`Passa al numero ${[7, 9, 10, 11][i]}`} />
          ))}
          <Ball pos={flightPos ?? [sc.ball[0] + 0.9, sc.ball[1] + 0.6]} />
        </Pitch>
      </Board>
    </div>
  );
}

/* ---------------- Fuorigioco? ---------------- */

export function OffsideRound({ difficulty, answered, onAnswer }: RoundProps) {
  const sc = useMemo(() => makeOffsideScenario(difficulty), [difficulty]);
  const { fly, flightPos } = useBallFlight();
  const sortedIdx = useMemo(() => sc.defenders.map((d, i) => [d[0], i] as const).sort((a, b) => b[0] - a[0])[1][1], [sc]);

  const answer = async (saysOffside: boolean) => {
    if (answered) return;
    sfx('kick');
    await fly([sc.passer, sc.attacker], 700);
    if (sc.answer) sfx('whistle');
    onAnswer(saysOffside === sc.answer, sc.reason);
  };

  return (
    <div>
      <Prompt
        text={sc.restart === 'rimessa-laterale' ? 'Rimessa laterale! Il 9 riceve: è fuorigioco?' : 'Il 10 passa al 9. Nel momento del passaggio, il 9 è in fuorigioco?'}
        sub={difficulty === 1 ? 'Aiuto: il difensore cerchiato è il penultimo avversario.' : 'Guarda il penultimo avversario (il portiere conta!).'}
      />
      <Board>
        <Pitch zoom="right">
          {answered && <OffsideLine x={sc.lineX} />}
          <Arrow from={sc.passer} to={sc.attacker} kind="pass" opacity={0.55} />
          {sc.defenders.map((d, i) => (
            <Token key={i} pos={d} team="away" gk={i === 0} label={i === 0 ? '1' : String(i + 2)} state={(difficulty === 1 || answered) && i === sortedIdx ? 'hint' : 'normal'} />
          ))}
          <Token pos={sc.passer} team="home" label="10" />
          <Token pos={sc.attacker} team="home" label="9" state={answered ? (sc.answer ? 'offside' : 'ok') : 'normal'} />
          <Ball pos={flightPos ?? [sc.passer[0] + 0.7, sc.passer[1] - (sc.restart === 'gioco' ? -0.5 : 1)]} />
        </Pitch>
      </Board>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <Btn variant="orange" size="lg" disabled={answered} onClick={() => answer(true)}>
          🚩 Fuorigioco
        </Btn>
        <Btn variant="green" size="lg" disabled={answered} onClick={() => answer(false)}>
          ✅ Regolare
        </Btn>
      </div>
    </div>
  );
}

/* ---------------- Smarcati! ---------------- */

export function UnmarkRound({ difficulty, answered, onAnswer }: RoundProps) {
  const sc = useMemo(() => makeUnmarkScenario(difficulty), [difficulty]);
  const svgRef = useRef<SVGSVGElement>(null);
  const { startDrag } = useFieldDrag(svgRef);
  const [you, setYou] = useState<Pt>(sc.you);
  const [moved, setMoved] = useState(false);
  const { fly, flightPos } = useBallFlight();
  const verdict = judgeUnmark(sc, you);
  const blocker = laneBlocker(sc.ball, you, sc.opponents, sc.radius);

  const confirm = async () => {
    sfx('kick');
    await fly([sc.ball, verdict.ok ? you : blocker ?? you], 650);
    onAnswer(verdict.ok, verdict.reason);
  };

  return (
    <div>
      <Prompt text="Il compagno ha il pallone. Smarcati: trova uno spazio libero!" sub="Trascina TE (giallo) dove il compagno può passarti il pallone." />
      <Board>
        <Pitch format={sc.field.format} svgRef={svgRef} showOffsideZone={sc.field.offside !== 'none'}>
          <Arrow from={sc.ball} to={you} kind="pass" opacity={moved ? (blocker ? 0.35 : 0.9) : 0.2} />
          {sc.opponents.map((o, i) => (
            <Token key={i} pos={o} team="away" gk={i === 0} label={i === 0 ? '1' : String(i + 2)} />
          ))}
          <Token pos={sc.ball} team="home" label="8" />
          <Token
            pos={you}
            team="kid"
            label="TU"
            scale={1.15}
            state={answered ? (verdict.ok ? 'ok' : 'ko') : moved ? 'selected' : 'hint'}
            onPointerDown={
              answered
                ? undefined
                : (e) =>
                    startDrag(e, (p) => {
                      setYou(inField(p, sc.field));
                      setMoved(true);
                    })
            }
          />
          <Ball pos={flightPos ?? [sc.ball[0] + 0.8, sc.ball[1] + 0.5]} />
        </Pitch>
      </Board>
      <Btn size="lg" className="w-full mt-4" disabled={answered || !moved} onClick={confirm}>
        🙋 Sono libero!
      </Btn>
    </div>
  );
}

/* ---------------- Difendi la porta ---------------- */

export function KeeperRound({ difficulty, answered, onAnswer }: RoundProps) {
  const field = FIELDS[11];
  const shooter = useMemo<Pt>(() => [rand(9, difficulty === 1 ? 18 : 26), rand(12, 56)], [difficulty]);
  const svgRef = useRef<SVGSVGElement>(null);
  const { startDrag } = useFieldDrag(svgRef);
  const [keeper, setKeeper] = useState<Pt>([0.8, 34]);
  const [moved, setMoved] = useState(false);
  const { fly, flightPos } = useBallFlight();
  const cy = field.width / 2;
  const posts: Pt[] = [
    [0, cy - field.goalWidth / 2],
    [0, cy + field.goalWidth / 2],
  ];
  const tol = [0, 0.55, 0.4, 0.28][difficulty];

  const confirm = async () => {
    const s = keeperPositionScore(shooter, keeper, field, false);
    const tooFar = s.depth > Math.min(6, dist(shooter, [0, cy]) * 0.45);
    const ok = s.angleRatio <= tol && s.depth >= 0.3 && !tooFar;
    sfx('kick');
    const farPost = keeper[1] < cy ? posts[1] : posts[0];
    const target: Pt = ok ? keeper : [-0.6, farPost[1] + (farPost[1] > cy ? -0.8 : 0.8)];
    await fly([shooter, target, ...(ok ? ([[keeper[0] + 6, keeper[1] + (keeper[1] > cy ? 8 : -8)]] as Pt[]) : [])], ok ? 900 : 600);
    if (!ok) sfx('ko');
    onAnswer(
      ok,
      ok
        ? 'Parata! Eri al centro dell’angolo di tiro, un po’ avanti rispetto alla linea.'
        : tooFar
          ? 'Sei uscito troppo: l’attaccante può scavalcarti con un pallonetto.'
          : s.depth < 0.3
            ? 'Fai un passo avanti dalla linea: così chiudi meglio lo specchio della porta.'
            : 'Mettiti sulla linea immaginaria tra il pallone e il centro della porta (la bisettrice).',
    );
  };

  return (
    <div>
      <Prompt text="Sei il portiere! L’attaccante sta per tirare: dove ti metti?" sub="Trascina il portiere. Chiudi l’angolo tra il pallone e i due pali." />
      <Board>
        <Pitch zoom="left" svgRef={svgRef}>
          {(difficulty === 1 || answered) &&
            posts.map((p, i) => <line key={i} x1={shooter[0]} y1={shooter[1]} x2={p[0]} y2={p[1]} stroke="#facc15" strokeWidth={0.25} strokeDasharray="1 .6" opacity={0.8} />)}
          {answered && <line x1={shooter[0]} y1={shooter[1]} x2={0} y2={cy} stroke="#22c55e" strokeWidth={0.3} />}
          <Token pos={shooter} team="away" label="9" />
          <Token
            pos={keeper}
            team="home"
            gk
            scale={1.15}
            state={answered ? 'normal' : moved ? 'selected' : 'hint'}
            title="Il tuo portiere: trascinalo"
            onPointerDown={
              answered
                ? undefined
                : (e) =>
                    startDrag(e, (p) => {
                      setKeeper([clamp(p[0], 0.2, 16), clamp(p[1], 10, 58)]);
                      setMoved(true);
                    })
            }
          />
          <Ball pos={flightPos ?? [shooter[0] - 1, shooter[1]]} />
        </Pitch>
      </Board>
      <Btn size="lg" className="w-full mt-4" disabled={answered || !moved} onClick={confirm}>
        🧤 Pronto!
      </Btn>
    </div>
  );
}

/* ---------------- Organizza la squadra ---------------- */

export function TeamRound({ difficulty, answered, onAnswer }: RoundProps) {
  const setup = useMemo(() => {
    const format: 7 | 9 = difficulty === 3 ? 9 : 7;
    const formation = pick(FORMATIONS[format]);
    const phase = pick(['attack', 'defense'] as const);
    const targets = formation[phase];
    const n = difficulty === 1 ? 3 : difficulty === 2 ? 4 : 6;
    const movable = shuffle(targets.map((_, i) => i).slice(1)).slice(0, n);
    const f = FIELDS[format];
    const starts: Pt[] = movable.map((_, k) => [f.length / 2 + (k % 2 ? 3 : -3) * (f.length / 55), (f.width / (n + 1)) * (k + 1)]);
    return { format, formation, phase, targets, movable, starts, f, tol: (difficulty === 1 ? 6 : difficulty === 2 ? 5 : 4.5) * (f.length / 55) };
  }, [difficulty]);
  const svgRef = useRef<SVGSVGElement>(null);
  const { startDrag } = useFieldDrag(svgRef);
  const [pos, setPos] = useState<Pt[]>(setup.starts);
  const [touched, setTouched] = useState<boolean[]>(setup.starts.map(() => false));
  const good = setup.movable.map((ti, k) => dist(pos[k], setup.targets[ti]) <= setup.tol);
  const { roles } = setup.formation;
  const phaseText = setup.phase === 'attack' ? 'ATTACCO: la squadra si allarga e si allunga' : 'DIFESA: la squadra si stringe e resta compatta';

  return (
    <div>
      <Prompt text={`Modulo ${setup.formation.name}, fase di ${setup.phase === 'attack' ? 'attacco' : 'difesa'}. Metti i giocatori al loro posto!`} sub={`${phaseText}. Trascina ogni giocatore giallo${difficulty === 1 ? ' nel suo cerchio' : ''}.`} />
      <Board>
        <Pitch format={setup.format} svgRef={svgRef}>
          {setup.movable.map((ti) =>
            difficulty === 1 || answered ? <Highlight key={`h${ti}`} h={{ kind: 'circle', cx: setup.targets[ti][0], cy: setup.targets[ti][1], r: setup.tol, color: answered ? '#22c55e' : '#facc15', label: roles[ti] }} /> : null,
          )}
          {setup.targets.map((p, i) => (setup.movable.includes(i) ? null : <Token key={`f${i}`} pos={p} team="home" gk={i === 0} label={i === 0 ? '1' : roles[i]} />))}
          <Token pos={[setup.f.length - 2, setup.f.width / 2]} team="away" gk label="1" />
          {setup.movable.map((ti, k) => (
            <Token
              key={`m${ti}`}
              pos={pos[k]}
              team="kid"
              label={roles[ti]}
              title={ROLE_NAMES[roles[ti]]}
              state={answered ? (good[k] ? 'ok' : 'ko') : touched[k] ? 'selected' : 'hint'}
              onPointerDown={
                answered
                  ? undefined
                  : (e) =>
                      startDrag(e, (p) => {
                        setPos((prev) => prev.map((q, j) => (j === k ? inField(p, setup.f) : q)));
                        setTouched((prev) => prev.map((v, j) => v || j === k));
                      })
              }
            />
          ))}
        </Pitch>
      </Board>
      <div className="flex flex-wrap gap-2 mt-3 text-sm font-bold text-white/80">
        {setup.movable.map((ti) => (
          <span key={ti} className="bg-white/10 rounded-full px-3 py-1">
            {roles[ti]} = {ROLE_NAMES[roles[ti]]}
          </span>
        ))}
      </div>
      <Btn
        size="lg"
        className="w-full mt-3"
        disabled={answered || touched.some((t) => !t)}
        onClick={() =>
          onAnswer(
            good.every(Boolean),
            good.every(Boolean)
              ? `Squadra schierata alla perfezione! ${setup.phase === 'attack' ? 'In attacco occupiamo tutto il campo.' : 'In difesa restiamo corti e vicini.'}`
              : `${good.filter((g) => !g).length} giocatori non sono al posto giusto. Guarda i cerchi verdi.`,
          )
        }
      >
        📋 Squadra pronta!
      </Btn>
    </div>
  );
}

/* ---------------- Domande a scelta (quiz e falli) ---------------- */

export function ChoiceRound({ q, scene, answered, onAnswer }: { q: Pick<Question, 'q' | 'options' | 'answer' | 'explain'>; scene?: Scene } & Pick<RoundProps, 'answered' | 'onAnswer'>) {
  const order = useMemo(() => shuffle(q.options.map((_, i) => i)), [q]);
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div>
      <Prompt text={q.q} />
      {scene && (
        <Board>
          <ScenePlayer scene={scene} />
        </Board>
      )}
      <div className="grid gap-3 mt-4">
        {order.map((i, k) => {
          const isRight = i === q.answer;
          const style = !answered ? 'bg-white/10 hover:bg-white/20 border-white/20' : isRight ? 'bg-lime-400 text-lime-950 border-lime-300' : chosen === i ? 'bg-rose-500 border-rose-300' : 'bg-white/5 border-white/10 opacity-60';
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => {
                setChosen(i);
                onAnswer(isRight, q.explain);
              }}
              className={`text-left rounded-2xl border-2 px-4 py-4 text-lg font-extrabold transition flex items-center gap-3 ${style}`}
            >
              <span className="w-9 h-9 rounded-xl bg-black/20 grid place-items-center shrink-0">{'ABCD'[k]}</span>
              {q.options[i]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FoulRound({ difficulty, answered, onAnswer }: RoundProps) {
  const c = useMemo(() => draw(`foul${difficulty}`, FOUL_CASES.filter((f) => f.d <= difficulty)), [difficulty]);
  return <ChoiceRound q={{ q: `${c.text} Cosa decide l’arbitro?`, options: c.options, answer: c.answer, explain: c.explain }} scene={c.scene} answered={answered} onAnswer={onAnswer} />;
}

/* ---------------- Simula la partita ---------------- */

export function makeSimRound(story: SimStory) {
  return function SimRound({ round, answered, onAnswer }: RoundProps) {
    const step = story.steps[round];
    const [chosen, setChosen] = useState<number | null>(null);
    const options = useMemo(() => shuffle(step.options.map((_, i) => i)), [step]);
    const opt = chosen === null ? null : step.options[chosen];
    const outcome = useMemo<Scene | null>(() => {
      if (!opt) return null;
      const actors: SceneActor[] = step.actors.map((a, i) => ({ ...a, path: opt.moves?.[i] ? [a.path[0], opt.moves[i]] : a.path }));
      return { actors, ball: opt.ball ?? [step.ball], zoom: step.zoom, duration: 1.6 };
    }, [opt, step]);
    const still: Scene = { actors: step.actors, ball: [step.ball], zoom: step.zoom };

    return (
      <div>
        <div className="text-sm font-black text-lime-300 mb-1">
          {story.icon} {story.title} · azione {round + 1}/{story.steps.length}
        </div>
        <Prompt text={step.text} sub="Sei il giocatore che ha il pallone o quello indicato. Cosa fai?" />
        <Board>{outcome ? <ScenePlayer scene={outcome} loop={false} onEnd={() => opt && !answered && onAnswer(opt.correct, opt.feedback)} /> : <ScenePlayer scene={still} playing={false} />}</Board>
        <div className="grid gap-3 mt-4">
          {options.map((i) => {
            const o = step.options[i];
            const style = chosen === null ? 'bg-white/10 hover:bg-white/20 border-white/20' : o.correct ? 'bg-lime-400 text-lime-950 border-lime-300' : chosen === i ? 'bg-rose-500 border-rose-300' : 'bg-white/5 border-white/10 opacity-60';
            return (
              <button
                key={i}
                disabled={chosen !== null}
                onClick={() => {
                  sfx('kick');
                  setChosen(i);
                }}
                className={`text-left rounded-2xl border-2 px-4 py-4 text-lg font-extrabold transition ${style} ${chosen !== null && !answered && chosen === i ? 'animate-pulse' : ''}`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  };
}
