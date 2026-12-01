import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { FIELDS, type FieldSpec, type FormatId, type Pt } from '../lib/field';
import { samplePath, type Scene, type SceneArrow, type SceneHighlight, type Team } from '../lib/scene';

interface PitchCtx {
  field: FieldSpec;
  unit: number; // raggio base dei giocatori in metri, proporzionale alla vista
}
const Ctx = createContext<PitchCtx>({ field: FIELDS[11], unit: 2 });
export const usePitch = () => useContext(Ctx);

export type Zoom = 'full' | 'right' | 'left';

function viewBox(f: FieldSpec, zoom: Zoom) {
  const m = Math.max(2, f.length * 0.035);
  if (zoom === 'right') return { x: f.length / 2 - 2, y: -m, w: f.length / 2 + m + 2, h: f.width + 2 * m };
  if (zoom === 'left') return { x: -m, y: -m, w: f.length / 2 + m + 2, h: f.width + 2 * m };
  return { x: -m, y: -m, w: f.length + 2 * m, h: f.width + 2 * m };
}

interface PitchProps {
  format?: FormatId;
  zoom?: Zoom;
  children?: ReactNode;
  svgRef?: Ref<SVGSVGElement>;
  className?: string;
  onPointerDown?: (e: React.PointerEvent<SVGSVGElement>) => void;
  showOffsideZone?: boolean;
  label?: string;
}

/** Campo da calcio in SVG, in metri reali (x = lunghezza, y = larghezza). */
export function Pitch({ format = 11, zoom = 'full', children, svgRef, className = '', onPointerDown, showOffsideZone, label }: PitchProps) {
  const f = FIELDS[format];
  const vb = viewBox(f, zoom);
  const unit = vb.w * (zoom === "full" ? 0.025 : 0.021);
  const L = f.length;
  const W = f.width;
  const cy = W / 2;
  const lw = Math.max(0.12, L * 0.0035);
  const stripes = 12;
  const line = { stroke: 'rgba(255,255,255,.85)', strokeWidth: lw, fill: 'none' } as const;
  const goalDepth = Math.max(1, L * 0.018);

  const box = (depth: number, width: number, right: boolean) => <rect x={right ? L - depth : 0} y={cy - width / 2} width={depth} height={width} {...line} />;
  const arc = (right: boolean) => {
    const spot = right ? L - f.penaltySpot : f.penaltySpot;
    const edge = right ? L - f.areaDepth : f.areaDepth;
    const r = Math.min(f.circle, f.areaDepth);
    const dx = Math.abs(edge - spot);
    if (dx >= r) return null;
    const dy = Math.sqrt(r * r - dx * dx);
    return <path d={`M ${edge} ${cy - dy} A ${r} ${r} 0 0 ${right ? 0 : 1} ${edge} ${cy + dy}`} {...line} />;
  };

  return (
    <Ctx.Provider value={{ field: f, unit }}>
      <svg
        ref={svgRef}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className={`pitch block w-full select-none touch-none ${className}`}
        onPointerDown={onPointerDown}
        role="img"
        aria-label={label ?? `Campo di ${f.label}`}
      >
        <defs>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f9d4c" />
            <stop offset="1" stopColor="#137a3a" />
          </linearGradient>
          <radialGradient id="vignette" cx=".5" cy=".5" r=".75">
            <stop offset=".6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".35" />
          </radialGradient>
          <marker id="ah-pass" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#facc15" />
          </marker>
          <marker id="ah-run" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#ffffff" />
          </marker>
          <marker id="ah-shot" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#f97316" />
          </marker>
          <marker id="ah-dribble" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#38bdf8" />
          </marker>
        </defs>
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#0f6b33" />
        <rect x={-goalDepth} y={-1} width={L + 2 * goalDepth} height={W + 2} fill="url(#grass)" />
        {Array.from({ length: stripes }, (_, i) =>
          i % 2 ? <rect key={i} x={(L / stripes) * i} y={0} width={L / stripes} height={W} fill="rgba(255,255,255,.045)" /> : null,
        )}
        {showOffsideZone && f.offside !== 'none' && (
          <rect x={f.offside === 'area' ? L - f.areaDepth : L / 2} y={f.offside === 'area' ? cy - f.areaWidth / 2 : 0} width={f.offside === 'area' ? f.areaDepth : L / 2} height={f.offside === 'area' ? f.areaWidth : W} fill="rgba(249,115,22,.12)" />
        )}
        <rect x={0} y={0} width={L} height={W} {...line} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={W} {...line} />
        <circle cx={L / 2} cy={cy} r={f.circle} {...line} />
        <circle cx={L / 2} cy={cy} r={lw * 1.6} fill="white" />
        {[false, true].map((right) => (
          <g key={String(right)}>
            {box(f.areaDepth, f.areaWidth, right)}
            {f.smallDepth > 0 && box(f.smallDepth, f.smallWidth, right)}
            <circle cx={right ? L - f.penaltySpot : f.penaltySpot} cy={cy} r={lw * 1.6} fill="white" />
            {arc(right)}
            <rect x={right ? L : -goalDepth} y={cy - f.goalWidth / 2} width={goalDepth} height={f.goalWidth} fill="rgba(255,255,255,.25)" stroke="white" strokeWidth={lw * 1.5} />
          </g>
        ))}
        {[[0, 0, 1, 1], [L, 0, -1, 1], [L, W, -1, -1], [0, W, 1, -1]].map(([x, y, sx, sy]) => {
          const r = Math.max(0.6, W * 0.015);
          return <path key={`c${x}-${y}`} d={`M ${x + sx * r} ${y} A ${r} ${r} 0 0 ${sx * sy > 0 ? 1 : 0} ${x} ${y + sy * r}`} {...line} />;
        })}
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#vignette)" pointerEvents="none" />
        {children}
      </svg>
    </Ctx.Provider>
  );
}

const TEAM_COLORS: Record<Team, { fill: string; stroke: string; text: string }> = {
  home: { fill: '#2563eb', stroke: '#bfdbfe', text: '#fff' },
  away: { fill: '#dc2626', stroke: '#fecaca', text: '#fff' },
  ref: { fill: '#111827', stroke: '#facc15', text: '#facc15' },
  cone: { fill: '#f97316', stroke: '#fff7ed', text: '#fff' },
  kid: { fill: '#a3e635', stroke: '#1a2e05', text: '#1a2e05' },
};

export type TokenState = 'normal' | 'selected' | 'ok' | 'ko' | 'offside' | 'dim' | 'hint';

interface TokenProps {
  pos: Pt;
  team: Team;
  label?: string;
  gk?: boolean;
  state?: TokenState;
  scale?: number;
  smooth?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
  onClick?: () => void;
  title?: string;
}

export function Token({ pos, team, label, gk, state = 'normal', scale = 1, smooth, onPointerDown, onClick, title }: TokenProps) {
  const { unit } = usePitch();
  const r = unit * scale;
  const c = TEAM_COLORS[team];
  const fill = gk ? (team === 'home' ? '#facc15' : team === 'away' ? '#a855f7' : c.fill) : c.fill;
  const textColor = gk && team === 'home' ? '#1e293b' : c.text;
  const interactive = !!(onPointerDown || onClick);
  const ring = { selected: '#facc15', ok: '#22c55e', ko: '#ef4444', offside: '#f97316', hint: '#facc15', normal: '', dim: '' }[state];
  return (
    <g
      transform={`translate(${pos[0]} ${pos[1]})`}
      style={{ transition: smooth ? 'transform .6s cubic-bezier(.4,1.4,.5,1)' : undefined, cursor: interactive ? 'pointer' : undefined, opacity: state === 'dim' ? 0.45 : 1 }}
      onPointerDown={onPointerDown}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      aria-label={title ?? (label ? `Giocatore ${label}` : undefined)}
    >
      {interactive && <circle r={r * 2.1} fill="transparent" />}
      {team === 'cone' ? (
        <path d={`M ${-r * 0.7} ${r * 0.6} L 0 ${-r * 0.9} L ${r * 0.7} ${r * 0.6} Z`} fill={c.fill} stroke={c.stroke} strokeWidth={r * 0.12} />
      ) : (
        <>
          <ellipse cx={r * 0.15} cy={r * 0.35} rx={r * 1.05} ry={r * 0.8} fill="rgba(0,0,0,.28)" />
          {ring && <circle r={r * 1.55} fill="none" stroke={ring} strokeWidth={r * 0.28} className={state === 'hint' || state === 'selected' ? 'pulse-ring' : ''} />}
          <circle r={r} fill={fill} stroke={c.stroke} strokeWidth={r * 0.16} />
          <circle r={r * 0.78} cx={-r * 0.1} cy={-r * 0.15} fill="rgba(255,255,255,.15)" />
          {label && (
            <text y={r * 0.38} textAnchor="middle" fontSize={r * (label.length > 2 ? 0.75 : 1.05)} fontWeight={900} fill={textColor} style={{ pointerEvents: 'none' }}>
              {label}
            </text>
          )}
          {team === 'ref' && <rect x={-r * 0.35} y={-r * 0.35} width={r * 0.7} height={r * 0.7} fill="#facc15" />}
        </>
      )}
    </g>
  );
}

export function Ball({ pos, smooth }: { pos: Pt; smooth?: boolean }) {
  const { unit } = usePitch();
  const r = unit * 0.55;
  return (
    <g transform={`translate(${pos[0]} ${pos[1]})`} style={{ transition: smooth ? 'transform .55s ease-out' : undefined, pointerEvents: 'none' }}>
      <ellipse cx={r * 0.3} cy={r * 0.5} rx={r} ry={r * 0.7} fill="rgba(0,0,0,.35)" />
      <circle r={r} fill="#fff" stroke="#0f172a" strokeWidth={r * 0.14} />
      <path d={`M0 ${-r * 0.45} L${r * 0.43} ${-r * 0.14} L${r * 0.27} ${r * 0.36} L${-r * 0.27} ${r * 0.36} L${-r * 0.43} ${-r * 0.14}Z`} fill="#0f172a" />
    </g>
  );
}

export function Arrow({ from, to, kind, opacity = 1 }: SceneArrow & { opacity?: number }) {
  const { unit } = usePitch();
  const color = { pass: '#facc15', run: '#ffffff', shot: '#f97316', dribble: '#38bdf8' }[kind];
  const w = unit * (kind === 'shot' ? 0.32 : 0.24);
  const dash = kind === 'run' ? `${unit * 0.7} ${unit * 0.45}` : kind === 'dribble' ? `${unit * 0.25} ${unit * 0.3}` : undefined;
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      strokeLinecap="round"
      markerEnd={`url(#ah-${kind})`}
      opacity={opacity}
      className={kind === 'run' ? 'dash-move' : undefined}
      style={{ pointerEvents: 'none' }}
    />
  );
}

export function Highlight({ h }: { h: SceneHighlight }) {
  const { unit } = usePitch();
  const color = h.color ?? '#facc15';
  const fs = unit * 0.95;
  const text = (x: number, y: number) =>
    h.label ? (
      <text x={x} y={y} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#fff" stroke="rgba(0,0,0,.6)" strokeWidth={fs * 0.18} paintOrder="stroke" style={{ pointerEvents: 'none' }}>
        {h.label}
      </text>
    ) : null;
  if (h.kind === 'rect')
    return (
      <g className="fade-in" style={{ pointerEvents: 'none' }}>
        <rect x={h.x} y={h.y} width={h.w} height={h.h} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={unit * 0.15} strokeDasharray={`${unit * 0.5} ${unit * 0.3}`} />
        {text(h.x + h.w / 2, h.y + h.h / 2 + fs * 0.35)}
      </g>
    );
  if (h.kind === 'line')
    return (
      <g className="fade-in" style={{ pointerEvents: 'none' }}>
        <line x1={h.x1} y1={h.y1} x2={h.x2} y2={h.y2} stroke={color} strokeWidth={unit * 0.35} strokeLinecap="round" />
        {text((h.x1 + h.x2) / 2 - (h.x1 === h.x2 ? fs * 2.5 : 0), (h.y1 + h.y2) / 2 - fs * 0.6)}
      </g>
    );
  return (
    <g className="fade-in" style={{ pointerEvents: 'none' }}>
      <circle cx={h.cx} cy={h.cy} r={h.r} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={unit * 0.15} />
      {text(h.cx, h.cy - h.r - fs * 0.4)}
    </g>
  );
}

export function OffsideLine({ x, color = '#f97316' }: { x: number; color?: string }) {
  const { field, unit } = usePitch();
  return (
    <g style={{ pointerEvents: 'none' }} className="fade-in">
      <line x1={x} y1={0} x2={x} y2={field.width} stroke={color} strokeWidth={unit * 0.22} strokeDasharray={`${unit * 0.8} ${unit * 0.4}`} />
      <text x={x} y={-unit * 0.4} textAnchor="middle" fontSize={unit * 0.9} fontWeight={800} fill={color}>
        linea fuorigioco
      </text>
    </g>
  );
}

/** Riproduce una scena animata in loop (requestAnimationFrame). */
export function ScenePlayer({ scene, loop = true, playing = true, onEnd, className }: { scene: Scene; loop?: boolean; playing?: boolean; onEnd?: () => void; className?: string }) {
  const [t, setT] = useState(0);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const duration = (scene.duration ?? 3.2) * 1000;
  useEffect(() => {
    setT(0);
    if (!playing) return;
    let raf = 0;
    let start = 0;
    let done = false;
    const hold = 900;
    const step = (now: number) => {
      if (!start) start = now;
      const el = now - start;
      if (el >= duration + hold) {
        if (loop) start = now;
        else if (!done) {
          done = true;
          setT(1);
          endRef.current?.();
          return;
        }
      }
      setT(Math.min(1, el / duration));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [scene, playing, loop, duration]);

  return (
    <Pitch format={scene.format ?? 11} zoom={scene.zoom ?? 'full'} className={className}>
      <SceneLayer scene={scene} t={t} />
    </Pitch>
  );
}

export function SceneLayer({ scene, t }: { scene: Scene; t: number }) {
  return (
    <>
      {scene.highlights?.map((h, i) => <Highlight key={i} h={h} />)}
      {scene.offsideLine !== undefined && <OffsideLine x={scene.offsideLine} />}
      {scene.arrows?.map((a, i) => <Arrow key={i} {...a} opacity={t >= (a.at ?? 0) ? 1 : 0.25} />)}
      {scene.actors?.map((a, i) => <Token key={i} pos={samplePath(a.path, t)} team={a.team} label={a.label} gk={a.gk} />)}
      {scene.ball && <Ball pos={samplePath(scene.ball, t)} />}
    </>
  );
}

/** Converte coordinate dello schermo in metri del campo e gestisce il trascinamento. */
export function useFieldDrag(svgRef: React.RefObject<SVGSVGElement | null>) {
  const toField = useCallback(
    (clientX: number, clientY: number): Pt => {
      const svg = svgRef.current;
      if (!svg) return [0, 0];
      const m = svg.getScreenCTM();
      if (!m) return [0, 0];
      const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
      return [p.x, p.y];
    },
    [svgRef],
  );

  const startDrag = useCallback(
    (e: React.PointerEvent, onMove: (p: Pt) => void, onEnd?: (p: Pt) => void) => {
      e.preventDefault();
      e.stopPropagation();
      const move = (ev: PointerEvent) => onMove(toField(ev.clientX, ev.clientY));
      const up = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        onEnd?.(toField(ev.clientX, ev.clientY));
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    },
    [toField],
  );

  return { toField, startDrag };
}

/** Animazione del pallone lungo un percorso (per passaggi e tiri interattivi). */
export function useBallFlight() {
  const [flight, setFlight] = useState<{ path: Pt[]; t: number } | null>(null);
  const fly = useCallback((path: Pt[], ms = 700) => {
    return new Promise<void>((resolve) => {
      let start = 0;
      const step = (now: number) => {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / ms);
        setFlight({ path, t });
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }, []);
  const pos = flight ? samplePath(flight.path, flight.t) : null;
  return { fly, flightPos: pos, clear: () => setFlight(null) };
}
