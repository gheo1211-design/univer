import { useRef, useState } from 'react';
import { Arrow, Ball, OffsideLine, Pitch, Token, useBallFlight, useFieldDrag } from '../components/Pitch';
import { Btn, Chip, Panel, SpeakBtn, TopBar } from '../components/ui';
import { FORMATIONS } from '../data/games';
import { checkOffside, clamp, dist, evaluateShot, FIELDS, laneBlocker, lerpPt, type FormatId, type Pt } from '../lib/field';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

interface P {
  team: 'home' | 'away';
  label: string;
  gk: boolean;
  pos: Pt;
  run?: Pt;
}

type Mode = 'move' | 'run' | 'pass';

function lineup(format: FormatId, fi: number, withOpp: boolean): P[] {
  const f = FIELDS[format];
  const form = FORMATIONS[format][fi];
  const home: P[] = form.attack.map((p, i) => ({ team: 'home', label: i === 0 ? '1' : form.roles[i], gk: i === 0, pos: [p[0] * 0.75, p[1]] }));
  const oppForm = FORMATIONS[format][0];
  const away: P[] = withOpp ? oppForm.defense.map((p, i) => ({ team: 'away', label: String(i + 1), gk: i === 0, pos: [f.length - p[0], f.width - p[1]] })) : [];
  return [...home, ...away];
}

const HELP: Record<Mode, string> = {
  move: 'Trascina i giocatori dove vuoi sul campo.',
  run: 'Trascina partendo da un giocatore per disegnare la sua corsa. Poi premi Gioca!',
  pass: 'Tocca un giocatore per passargli il pallone, oppure premi Tira! per calciare in porta.',
};

export function BoardScreen() {
  const { go, record } = useStore();
  const [format, setFormat] = useState<FormatId>(7);
  const [fi, setFi] = useState(0);
  const [withOpp, setWithOpp] = useState(true);
  const [players, setPlayers] = useState<P[]>(() => lineup(7, 0, true));
  const [holder, setHolder] = useState(4);
  const [mode, setMode] = useState<Mode>('pass');
  const [showOffside, setShowOffside] = useState(false);
  const [msg, setMsg] = useState(HELP.pass);
  const [anim, setAnim] = useState<number | null>(null);
  const [score, setScore] = useState({ home: 0, away: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const { startDrag } = useFieldDrag(svgRef);
  const { fly, flightPos, clear } = useBallFlight();
  const used = useRef(false);
  const field = FIELDS[format];

  const touch = () => {
    if (!used.current) {
      used.current = true;
      record({ type: 'board' });
    }
  };

  const reset = (fm = format, f = fi, opp = withOpp) => {
    setPlayers(lineup(fm, f, opp));
    setScore({ home: 0, away: 0 });
    setHolder(Math.min(4, FORMATIONS[fm][f].attack.length - 1));
    clear();
    setMsg(HELP[mode]);
  };

  const cur = (p: P, i: number): Pt => (anim !== null && p.run ? lerpPt(p.pos, p.run, anim) : players[i].pos);
  const holderTeam = players[holder]?.team ?? 'home';
  const attackRight = holderTeam === 'home';
  // Il fuorigioco si calcola per la squadra di casa che attacca verso destra.
  const awayPos = players.filter((p) => p.team === 'away').map((p) => p.pos);
  const offsideOf = (p: P) => p.team === 'home' && awayPos.length > 1 && checkOffside({ attacker: p.pos, ball: players[holder].pos, defenders: awayPos, field }).offside;
  const lineX = awayPos.length > 1 ? Math.max(awayPos.map((p) => p[0]).sort((a, b) => b - a)[1], players[holder]?.pos[0] ?? 0) : null;

  const pass = async (to: number) => {
    if (to === holder || flightPos) return;
    touch();
    const from = players[holder].pos;
    const target = players[to].pos;
    const opp = players.map((p, i) => ({ p, i })).filter(({ p }) => p.team !== players[holder].team);
    const blocker = laneBlocker(from, target, opp.map((o) => o.p.pos), field.length * 0.035);
    sfx('kick');
    if (blocker) {
      await fly([from, blocker], Math.max(350, dist(from, blocker) * 22));
      const idx = opp.find((o) => o.p.pos === blocker)!.i;
      setHolder(idx);
      setMsg(`Intercettato! Il ${players[idx].label} ${players[idx].team === 'away' ? 'rosso' : 'blu'} era sulla linea di passaggio.`);
      sfx('ko');
    } else {
      await fly([from, target], Math.max(350, dist(from, target) * 22));
      if (showOffside && players[to].team === 'home' && players[holder].team === 'home' && offsideOf(players[to])) {
        setMsg(`Fuorigioco! Il ${players[to].label} era oltre la linea quando è partito il passaggio.`);
        sfx('whistle');
      } else setMsg(`Passaggio riuscito al ${players[to].label}! ${players[to].team === players[holder].team ? '' : 'Ma… era un avversario! 😅'}`);
      setHolder(to);
    }
    clear();
  };

  const shoot = async () => {
    const h = players[holder];
    if (!h || flightPos || anim !== null) return;
    touch();
    const opp = players.map((p, i) => ({ p, i })).filter(({ p }) => p.team !== h.team);
    const res = evaluateShot(h.pos, h.team === 'home', opp.map(({ p }) => ({ pos: p.pos, gk: p.gk })), field);
    sfx('kick');
    const d = dist(h.pos, res.stopAt);
    await fly([h.pos, res.stopAt], Math.max(300, d * 14));
    if (res.outcome === 'goal') {
      sfx('win');
      setScore((sc) => ({ ...sc, [h.team]: sc[h.team] + 1 }));
      // Dopo il gol riparte la squadra che l'ha subito, dal giocatore più vicino al centro.
      const centre: Pt = [field.length / 2, field.width / 2];
      const restart = players
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => p.team !== h.team)
        .sort((a, b) => dist(a.p.pos, centre) - dist(b.p.pos, centre))[0];
      setMsg(`GOOOL dei ${h.team === 'home' ? 'blu' : 'rossi'}! Tiro del ${h.label} sul palo lontano dal portiere.${restart ? ' Ora riparte l’altra squadra.' : ''}`);
      if (restart) setHolder(restart.i);
    } else {
      sfx('ko');
      const by = opp[res.by ?? 0];
      setHolder(by.i);
      setMsg(
        res.outcome === 'saved'
          ? `Tiro dei ${h.team === 'home' ? 'blu' : 'rossi'} parato dal portiere! ${d > field.length * 0.3 ? 'Da lontano è difficile: avvicinati alla porta prima di tirare.' : 'Prova a tirare da una posizione più centrale.'}`
          : `Tiro dei ${h.team === 'home' ? 'blu' : 'rossi'} respinto dal ${by.p.label} ${by.p.team === 'home' ? 'blu' : 'rosso'}: c’era un avversario sulla traiettoria. Cerca uno spazio libero per tirare.`,
      );
    }
    clear();
  };

  const play = () => {
    if (!players.some((p) => p.run)) {
      setMsg('Prima disegna qualche corsa con la modalità “Corsa”.');
      return;
    }
    touch();
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 1500);
      setAnim(t);
      if (t < 1) requestAnimationFrame(step);
      else {
        setPlayers((ps) => ps.map((p) => (p.run ? { ...p, pos: p.run, run: undefined } : p)));
        setAnim(null);
        setMsg('Movimenti eseguiti! Ora prova un passaggio.');
      }
    };
    requestAnimationFrame(step);
  };

  const onToken = (i: number) => (e: React.PointerEvent) => {
    if (anim !== null) return;
    if (mode === 'pass') {
      e.stopPropagation();
      pass(i);
      return;
    }
    const clampP = (p: Pt): Pt => [clamp(p[0], 0.5, field.length - 0.5), clamp(p[1], 0.5, field.width - 0.5)];
    if (mode === 'move') startDrag(e, (p) => setPlayers((ps) => ps.map((q, j) => (j === i ? { ...q, pos: clampP(p) } : q))));
    else
      startDrag(
        e,
        (p) => setPlayers((ps) => ps.map((q, j) => (j === i ? { ...q, run: clampP(p) } : q))),
        (p) => {
          if (dist(p, players[i].pos) < field.length * 0.03) setPlayers((ps) => ps.map((q, j) => (j === i ? { ...q, run: undefined } : q)));
        },
      );
  };

  const ballPos = flightPos ?? (() => {
    const h = players[holder];
    if (!h) return [field.length / 2, field.width / 2] as Pt;
    const p = cur(h, holder);
    return [p[0] + (h.team === 'home' ? 1 : -1) * field.length * 0.012, p[1] + field.width * 0.012] as Pt;
  })();

  return (
    <div className="pb-6">
      <TopBar title="🧠 Lavagna tattica" onBack={() => go({ name: 'home' })} right={<SpeakBtn text={msg} />} />
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
        {([5, 7, 9, 11] as FormatId[]).map((f) => (
          <Chip
            key={f}
            active={format === f}
            onClick={() => {
              setFormat(f);
              setFi(0);
              reset(f, 0);
            }}
          >
            Calcio a {f}
          </Chip>
        ))}
        {FORMATIONS[format].map((fm, i) => (
          <Chip
            key={fm.name}
            active={fi === i}
            onClick={() => {
              setFi(i);
              reset(format, i);
            }}
          >
            {fm.name}
          </Chip>
        ))}
      </div>
      <div className="rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-2xl mt-2">
        <Pitch format={format} svgRef={svgRef} showOffsideZone={showOffside}>
          {showOffside && attackRight && lineX !== null && field.offside !== 'none' && <OffsideLine x={lineX} />}
          {players.map((p, i) => (p.run && anim === null ? <Arrow key={`r${i}`} from={p.pos} to={p.run} kind="run" /> : null))}
          {players.map((p, i) => (
            <Token
              key={i}
              pos={cur(p, i)}
              team={p.team}
              label={p.label}
              gk={p.gk}
              state={i === holder ? 'selected' : showOffside && field.offside !== 'none' && attackRight && offsideOf(p) ? 'offside' : 'normal'}
              onPointerDown={onToken(i)}
            />
          ))}
          <Ball pos={ballPos} />
        </Pitch>
      </div>
      <Panel className="mt-3 p-3 flex items-center gap-3">
        <div className="shrink-0 rounded-xl bg-black/30 px-3 py-1 font-black tabular-nums text-lg" aria-label={`Punteggio: blu ${score.home}, rossi ${score.away}`}>
          <span className="text-sky-300">{score.home}</span> – <span className="text-rose-300">{score.away}</span>
        </div>
        <div className="flex-1 font-bold text-center">{msg}</div>
      </Panel>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {(
          [
            ['move', '✋ Sposta'],
            ['run', '➰ Corsa'],
            ['pass', '⚽ Passa'],
          ] as [Mode, string][]
        ).map(([m, l]) => (
          <Btn
            key={m}
            variant={mode === m ? 'green' : 'ghost'}
            onClick={() => {
              setMode(m);
              setMsg(HELP[m]);
            }}
          >
            {l}
          </Btn>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
        <Btn variant="orange" className="col-span-2 sm:col-span-1" onClick={shoot}>
          🥅 Tira!
        </Btn>
        <Btn variant="blue" onClick={play}>
          ▶ Gioca
        </Btn>
        <Btn variant={showOffside ? 'orange' : 'ghost'} onClick={() => setShowOffside(!showOffside)}>
          🚩 Fuorigioco
        </Btn>
        <Btn
          variant={withOpp ? 'red' : 'ghost'}
          onClick={() => {
            setWithOpp(!withOpp);
            reset(format, fi, !withOpp);
          }}
        >
          👥 Avversari
        </Btn>
        <Btn variant="ghost" onClick={() => reset()}>
          ↺ Reset
        </Btn>
      </div>
      {showOffside && field.offside !== 'none' && (
        <p className="text-sm text-white/70 font-semibold mt-3">
          {field.offside === 'area' ? 'Calcio a 9 giovanile: il fuorigioco vale solo nell’area di rigore (zona arancione).' : 'I giocatori blu cerchiati di arancione sono in posizione di fuorigioco rispetto al pallone.'}
        </p>
      )}
      {showOffside && field.offside === 'none' && <p className="text-sm text-white/70 font-semibold mt-3">Nel {field.label} giovanile il fuorigioco non si applica.</p>}
    </div>
  );
}
