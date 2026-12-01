import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { speak, speechSupported, stopSpeaking } from '../lib/speech';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

type Variant = 'green' | 'blue' | 'orange' | 'red' | 'white' | 'ghost' | 'purple';

const VARIANTS: Record<Variant, string> = {
  green: 'bg-lime-400 text-lime-950 shadow-[0_5px_0_#4d7c0f] hover:bg-lime-300',
  blue: 'bg-sky-500 text-white shadow-[0_5px_0_#0369a1] hover:bg-sky-400',
  orange: 'bg-amber-400 text-amber-950 shadow-[0_5px_0_#b45309] hover:bg-amber-300',
  red: 'bg-rose-500 text-white shadow-[0_5px_0_#9f1239] hover:bg-rose-400',
  purple: 'bg-violet-500 text-white shadow-[0_5px_0_#5b21b6] hover:bg-violet-400',
  white: 'bg-white text-slate-900 shadow-[0_5px_0_#94a3b8] hover:bg-slate-50',
  ghost: 'bg-white/10 text-white shadow-[0_5px_0_rgba(0,0,0,.35)] hover:bg-white/15',
};

export function Btn({ variant = 'green', size = 'md', className = '', children, onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'px-6 py-4 text-xl' : size === 'sm' ? 'px-3 py-2 text-sm' : 'px-5 py-3 text-lg';
  return (
    <button
      {...rest}
      onClick={(e) => {
        sfx('tap');
        onClick?.(e);
      }}
      className={`btn3d rounded-2xl font-extrabold tracking-wide transition active:translate-y-[4px] active:shadow-none disabled:opacity-40 disabled:pointer-events-none ${VARIANTS[variant]} ${sz} ${className}`}
    >
      {children}
    </button>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white/[.07] border border-white/10 backdrop-blur-sm ${className}`}>{children}</div>;
}

export function Bar({ value, color = '#a3e635', className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-3 rounded-full bg-black/30 overflow-hidden ${className}`}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, background: color }} />
    </div>
  );
}

export function Stars({ n, size = 'text-2xl' }: { n: number; size?: string }) {
  return (
    <span className={size} aria-label={`${n} stelle su 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? '' : 'grayscale opacity-30'}>
          ⭐
        </span>
      ))}
    </span>
  );
}

/** Pulsante che legge il testo ad alta voce in italiano. */
export function SpeakBtn({ text, className = '', label }: { text: string; className?: string; label?: string }) {
  const { data } = useStore();
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!speechSupported() || !data.settings.voice) return null;
  return (
    <button
      className={`shrink-0 inline-flex items-center gap-2 rounded-full bg-sky-500/90 hover:bg-sky-400 text-white font-bold px-3 py-2 shadow-[0_3px_0_#075985] active:translate-y-[2px] active:shadow-none ${on ? 'speaking' : ''} ${className}`}
      onClick={() => {
        if (on) {
          stopSpeaking();
          setOn(false);
          return;
        }
        setOn(true);
        speak(text, () => setOn(false));
      }}
      aria-label={label ?? 'Ascolta'}
    >
      <span className="text-xl">{on ? '⏹️' : '🔊'}</span>
      {label && <span className="text-sm">{label}</span>}
    </button>
  );
}

/** Parla automaticamente quando cambia il testo, se l'opzione è attiva. */
export function useAutoSpeak(text: string | null | undefined) {
  const { data } = useStore();
  useEffect(() => {
    if (!text || !data.settings.voice || !data.settings.autoVoice) return;
    const id = setTimeout(() => speak(text), 250);
    return () => {
      clearTimeout(id);
      stopSpeaking();
    };
  }, [text, data.settings.voice, data.settings.autoVoice]);
}

/** Mascotte originale: “Pallino”, un pallone allenatore. */
export function Mascot({ size = 72, mood = 'happy', className = '' }: { size?: number; mood?: 'happy' | 'wow' | 'sad' | 'think'; className?: string }) {
  const mouth = {
    happy: 'M38 62 Q50 74 62 62',
    wow: 'M45 64 a5 6 0 1 0 10 0 a5 6 0 1 0 -10 0',
    sad: 'M38 70 Q50 60 62 70',
    think: 'M40 66 L60 64',
  }[mood];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`mascot ${className}`} aria-hidden>
      <ellipse cx="50" cy="94" rx="28" ry="5" fill="rgba(0,0,0,.25)" />
      <circle cx="50" cy="50" r="40" fill="#fff" stroke="#0f172a" strokeWidth="3" />
      <path d="M50 22 l13 9 -5 15 h-16 l-5 -15z" fill="#0f172a" opacity=".9" />
      <path d="M14 46 l10 -6 8 9 -4 12 -11 1z M86 46 l-10 -6 -8 9 4 12 11 1z" fill="#0f172a" opacity=".85" />
      <path d="M22 26 Q50 2 78 26 L74 30 Q50 14 26 30z" fill="#ef4444" />
      <rect x="44" y="6" width="12" height="8" rx="4" fill="#ef4444" />
      <ellipse cx="38" cy="50" rx="6" ry="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
      <ellipse cx="62" cy="50" rx="6" ry="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
      <circle cx={mood === 'think' ? 40 : 39} cy={mood === 'think' ? 47 : 51} r="3" fill="#0f172a" />
      <circle cx={mood === 'think' ? 64 : 63} cy={mood === 'think' ? 47 : 51} r="3" fill="#0f172a" />
      <path d={mouth} stroke="#0f172a" strokeWidth="3.5" fill={mood === 'wow' ? '#0f172a' : 'none'} strokeLinecap="round" />
      <circle cx="28" cy="62" r="4" fill="#fb7185" opacity=".5" />
      <circle cx="72" cy="62" r="4" fill="#fb7185" opacity=".5" />
    </svg>
  );
}

export function Bubble({ children, mood = 'happy', speakText }: { children: ReactNode; mood?: 'happy' | 'wow' | 'sad' | 'think'; speakText?: string }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot size={64} mood={mood} className="shrink-0 bounce-soft" />
      <div className="relative flex-1 rounded-3xl rounded-bl-md bg-white text-slate-900 px-4 py-3 font-bold text-lg leading-snug shadow-lg">
        <div className="flex items-start gap-2">
          <div className="flex-1">{children}</div>
          {speakText && <SpeakBtn text={speakText} />}
        </div>
      </div>
    </div>
  );
}

export function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="sticky top-0 z-20 -mx-4 px-4 pt-[max(env(safe-area-inset-top),.5rem)] pb-2 bg-[#0b1a33]/85 backdrop-blur-md flex items-center gap-3">
      {onBack && (
        <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 text-2xl font-black grid place-items-center" aria-label="Indietro">
          ‹
        </button>
      )}
      <h1 className="flex-1 text-xl sm:text-2xl font-black truncate">{title}</h1>
      {right}
    </div>
  );
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={`px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap transition ${active ? 'bg-lime-400 text-lime-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>
      {children}
    </button>
  );
}
