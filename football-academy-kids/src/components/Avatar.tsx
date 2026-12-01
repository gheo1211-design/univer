import type { Avatar } from '../lib/progress';

export const SKINS = ['#fde2c8', '#f1c27d', '#d89f6e', '#a86b42', '#6b4226'];
export const HAIR_COLORS = ['#2b1b0f', '#6b3e1f', '#d6a54a', '#b93a1c', '#111827', '#8b5cf6'];
export const HAIRS = ['Corti', 'Ricci', 'Coda', 'Cresta', 'Lunghi', 'Rasati'];
export const SHIRTS: { name: string; a: string; b: string; minLevel: number }[] = [
  { name: 'Blu', a: '#2563eb', b: '#1e40af', minLevel: 1 },
  { name: 'Rossa', a: '#dc2626', b: '#991b1b', minLevel: 1 },
  { name: 'Verde', a: '#16a34a', b: '#14532d', minLevel: 1 },
  { name: 'Bianca', a: '#f8fafc', b: '#cbd5e1', minLevel: 1 },
  { name: 'Gialla', a: '#facc15', b: '#a16207', minLevel: 2 },
  { name: 'Viola', a: '#8b5cf6', b: '#5b21b6', minLevel: 3 },
  { name: 'Righe', a: '#0f172a', b: '#38bdf8', minLevel: 4 },
  { name: 'Oro', a: '#fbbf24', b: '#b45309', minLevel: 6 },
];
export const SHORTS = ['#0f172a', '#f8fafc', '#1d4ed8', '#b91c1c', '#15803d'];
export const BOOTS: { name: string; c: string; minLevel: number }[] = [
  { name: 'Nere', c: '#111827', minLevel: 1 },
  { name: 'Bianche', c: '#f1f5f9', minLevel: 1 },
  { name: 'Lime', c: '#a3e635', minLevel: 2 },
  { name: 'Arancio', c: '#fb923c', minLevel: 3 },
  { name: 'Rosa', c: '#f472b6', minLevel: 4 },
  { name: 'Oro', c: '#fbbf24', minLevel: 5 },
];

function hairPath(style: number) {
  switch (style) {
    case 1:
      return 'M30 36 q-4 -18 20 -20 q24 2 20 20 q4 -6 -2 -14 q2 -8 -10 -10 q-8 -6 -16 0 q-12 0 -12 10 q-4 6 0 14z';
    case 2:
      return 'M30 38 q0 -22 20 -22 q20 0 20 22 q-6 -12 -20 -12 q-14 0 -20 12z M70 30 q14 8 8 28 q-4 -12 -10 -18z';
    case 3:
      return 'M42 30 q2 -22 8 -24 q6 2 8 24 q-8 -4 -16 0z M32 36 q2 -8 10 -8 h16 q8 0 10 8 q-8 -4 -18 -4 q-10 0 -18 4z';
    case 4:
      return 'M28 52 q-4 -36 22 -36 q26 0 22 36 q-2 -14 -6 -20 q-16 -6 -32 0 q-4 6 -6 20z';
    case 5:
      return 'M31 34 q4 -16 19 -16 q15 0 19 16 q-19 -6 -38 0z';
    default:
      return 'M30 36 q0 -20 20 -20 q20 0 20 20 q-4 -8 -10 -9 q-10 4 -20 0 q-6 1 -10 9z';
  }
}

export function AvatarView({ avatar, size = 120, className = '' }: { avatar: Avatar; size?: number; className?: string }) {
  const skin = SKINS[avatar.skin] ?? SKINS[0];
  const hair = HAIR_COLORS[avatar.hairColor] ?? HAIR_COLORS[0];
  const shirt = SHIRTS[avatar.shirt] ?? SHIRTS[0];
  const shorts = SHORTS[avatar.shorts] ?? SHORTS[0];
  const boots = BOOTS[avatar.boots] ?? BOOTS[0];
  const numColor = shirt.name === 'Bianca' || shirt.name === 'Gialla' || shirt.name === 'Oro' ? '#0f172a' : '#fff';
  return (
    <svg viewBox="0 0 100 130" width={size} height={size * 1.3} className={className} aria-label="Avatar">
      <ellipse cx="50" cy="126" rx="26" ry="4" fill="rgba(0,0,0,.3)" />
      {/* gambe */}
      <rect x="38" y="92" width="9" height="26" rx="4" fill={skin} />
      <rect x="53" y="92" width="9" height="26" rx="4" fill={skin} />
      <rect x="37" y="104" width="11" height="12" rx="3" fill={shirt.a} />
      <rect x="52" y="104" width="11" height="12" rx="3" fill={shirt.a} />
      <path d="M34 120 h15 v6 h-17 q-2 -6 2 -6z" fill={boots.c} stroke="#0f172a" strokeWidth="1" />
      <path d="M51 120 h15 q4 0 2 6 h-17z" fill={boots.c} stroke="#0f172a" strokeWidth="1" />
      {/* pantaloncini */}
      <path d="M34 82 h32 l2 16 h-15 l-3 -6 -3 6 h-15z" fill={shorts} />
      {/* braccia */}
      <rect x="20" y="58" width="9" height="28" rx="4.5" fill={skin} transform="rotate(12 24 58)" />
      <rect x="71" y="58" width="9" height="28" rx="4.5" fill={skin} transform="rotate(-12 76 58)" />
      {/* maglia */}
      <path d="M32 54 q18 -8 36 0 l10 8 -6 10 -5 -3 v16 h-34 v-16 l-5 3 -6 -10z" fill={shirt.a} />
      {shirt.name === 'Righe' && (
        <g fill={shirt.b}>
          <rect x="38" y="52" width="5" height="34" />
          <rect x="48" y="51" width="5" height="35" />
          <rect x="58" y="52" width="5" height="34" />
        </g>
      )}
      <path d="M43 52 q7 6 14 0" stroke={shirt.b} strokeWidth="3" fill="none" />
      <text x="50" y="78" textAnchor="middle" fontSize="15" fontWeight="900" fill={numColor}>
        {avatar.number}
      </text>
      {avatar.armband && <rect x="22" y="62" width="9" height="5" fill="#facc15" transform="rotate(12 24 58)" />}
      {/* testa */}
      <rect x="45" y="44" width="10" height="9" fill={skin} />
      <circle cx="50" cy="36" r="17" fill={skin} />
      <circle cx="33" cy="38" r="3.5" fill={skin} />
      <circle cx="67" cy="38" r="3.5" fill={skin} />
      <path d={hairPath(avatar.hair)} fill={hair} />
      <circle cx="44" cy="38" r="2.4" fill="#0f172a" />
      <circle cx="56" cy="38" r="2.4" fill="#0f172a" />
      <circle cx="44.8" cy="37.2" r=".8" fill="#fff" />
      <circle cx="56.8" cy="37.2" r=".8" fill="#fff" />
      <path d="M44 45 q6 5 12 0" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="39" cy="43" r="2.5" fill="#fb7185" opacity=".35" />
      <circle cx="61" cy="43" r="2.5" fill="#fb7185" opacity=".35" />
    </svg>
  );
}

/** Card giocatore in stile “collezione”, design originale. */
export function PlayerCard({ avatar, name, level, title, ratings }: { avatar: Avatar; name: string; level: number; title: string; ratings: Record<string, number> }) {
  const overall = Math.round(Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length);
  const tier = overall >= 85 ? 'from-amber-200 via-yellow-400 to-amber-600' : overall >= 65 ? 'from-slate-100 via-slate-300 to-slate-500' : 'from-orange-200 via-orange-400 to-amber-800';
  const labels: Record<string, string> = { regole: 'REG', tecnica: 'TEC', tattica: 'TAT', fairplay: 'FPL', allenamento: 'ALL' };
  return (
    <div className={`relative w-64 mx-auto rounded-[28px] p-[3px] bg-gradient-to-br ${tier} shadow-2xl card-shine`}>
      <div className={`rounded-[25px] bg-gradient-to-br ${tier} px-4 pt-4 pb-5 text-slate-900`}>
        <div className="flex items-start">
          <div className="leading-none">
            <div className="text-5xl font-black">{overall}</div>
            <div className="text-xs font-black mt-1">LIV {level}</div>
          </div>
          <div className="flex-1 flex justify-center -mt-1">
            <AvatarView avatar={avatar} size={96} />
          </div>
        </div>
        <div className="text-center font-black text-xl uppercase tracking-wide truncate border-b-2 border-slate-900/20 pb-1">{name}</div>
        <div className="text-center text-xs font-bold opacity-75 mb-2">{title}</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-sm font-black">
          {Object.entries(ratings).map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span>{v}</span>
              <span className="opacity-70">{labels[k] ?? k}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
