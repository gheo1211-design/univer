import { useState } from 'react';
import { AvatarView, BOOTS, HAIR_COLORS, HAIRS, PlayerCard, SHIRTS, SHORTS, SKINS } from '../components/Avatar';
import { Btn, Mascot, Panel, TopBar } from '../components/ui';
import { GAME_SKILL } from '../data/games';
import { LESSON_SKILL } from '../data/lessons';
import { defaultAvatar, levelInfo, levelTitle, MEDALS, skillRatings, type Avatar } from '../lib/progress';
import { useStore } from '../lib/store';

function Swatches({ label, items, value, onChange, locked }: { label: string; items: { key: string; color?: string; text?: string }[]; value: number; onChange: (i: number) => void; locked?: (i: number) => number | null }) {
  return (
    <div>
      <div className="font-black mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {items.map((it, i) => {
          const lock = locked?.(i) ?? null;
          return (
            <button
              key={it.key}
              disabled={lock !== null}
              onClick={() => onChange(i)}
              className={`relative min-w-11 h-11 px-2 rounded-xl font-bold text-sm border-[3px] transition ${value === i ? 'border-lime-400 scale-110' : 'border-white/15'} ${lock !== null ? 'opacity-40' : ''}`}
              style={{ background: it.color ?? 'rgba(255,255,255,.1)' }}
              aria-label={`${label} ${it.text ?? i + 1}${lock !== null ? `, si sblocca al livello ${lock}` : ''}`}
            >
              {it.text}
              {lock !== null && <span className="absolute -top-2 -right-2 text-[10px] bg-slate-900 rounded-full px-1">🔒{lock}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AvatarEditor({ value, onChange, level = 1 }: { value: Avatar; onChange: (a: Avatar) => void; level?: number }) {
  const set = (patch: Partial<Avatar>) => onChange({ ...value, ...patch });
  return (
    <div className="grid sm:grid-cols-[auto_1fr] gap-6 items-start">
      <div className="mx-auto bg-gradient-to-b from-sky-400/30 to-transparent rounded-3xl p-4">
        <AvatarView avatar={value} size={150} />
      </div>
      <div className="space-y-4">
        <Swatches label="Pelle" items={SKINS.map((c) => ({ key: c, color: c }))} value={value.skin} onChange={(i) => set({ skin: i })} />
        <Swatches label="Capelli" items={HAIRS.map((h) => ({ key: h, text: h }))} value={value.hair} onChange={(i) => set({ hair: i })} />
        <Swatches label="Colore capelli" items={HAIR_COLORS.map((c) => ({ key: c, color: c }))} value={value.hairColor} onChange={(i) => set({ hairColor: i })} />
        <Swatches label="Maglia" items={SHIRTS.map((s) => ({ key: s.name, color: s.a }))} value={value.shirt} onChange={(i) => set({ shirt: i })} locked={(i) => (SHIRTS[i].minLevel > level ? SHIRTS[i].minLevel : null)} />
        <Swatches label="Pantaloncini" items={SHORTS.map((c) => ({ key: c, color: c }))} value={value.shorts} onChange={(i) => set({ shorts: i })} />
        <Swatches label="Scarpe" items={BOOTS.map((b) => ({ key: b.name, color: b.c }))} value={value.boots} onChange={(i) => set({ boots: i })} locked={(i) => (BOOTS[i].minLevel > level ? BOOTS[i].minLevel : null)} />
        <div>
          <div className="font-black mb-2">Numero di maglia</div>
          <div className="flex items-center gap-3">
            <Btn variant="ghost" size="sm" onClick={() => set({ number: value.number <= 1 ? 99 : value.number - 1 })}>
              −
            </Btn>
            <span className="text-3xl font-black w-12 text-center">{value.number}</span>
            <Btn variant="ghost" size="sm" onClick={() => set({ number: value.number >= 99 ? 1 : value.number + 1 })}>
              +
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileScreen() {
  const { profile, updateProfile, go, data, switchProfile } = useStore();
  const [editing, setEditing] = useState(false);
  if (!profile) return null;
  const lv = levelInfo(profile.xp);
  const ratings = skillRatings(profile, LESSON_SKILL, GAME_SKILL);
  return (
    <div className="pb-8 space-y-5">
      <TopBar title="👤 Il mio profilo" right={<Btn variant="ghost" size="sm" onClick={() => go({ name: 'parent' })}>👪 Genitori</Btn>} />
      {editing ? (
        <Panel className="p-5">
          <AvatarEditor value={profile.avatar} onChange={(a) => updateProfile({ avatar: a })} level={lv.level} />
          <Btn className="w-full mt-5" onClick={() => setEditing(false)}>
            ✔ Fatto
          </Btn>
        </Panel>
      ) : (
        <div className="grid md:grid-cols-2 gap-5 items-start">
          <div className="space-y-3">
            <PlayerCard avatar={profile.avatar} name={profile.nickname} level={lv.level} title={levelTitle(lv.level)} ratings={ratings} />
            <Btn variant="blue" className="w-full" onClick={() => setEditing(true)}>
              🎨 Personalizza avatar
            </Btn>
            <p className="text-center text-xs text-white/60 font-semibold">Le valutazioni crescono con lezioni, minigiochi ed esercizi. Nuove maglie e scarpe si sbloccano salendo di livello!</p>
          </div>
          <Panel className="p-4">
            <div className="font-black text-lg mb-3">
              🏅 Medaglie {profile.medals.length}/{MEDALS.length}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {MEDALS.map((m) => {
                const has = profile.medals.includes(m.id);
                return (
                  <div key={m.id} className={`text-center rounded-2xl p-2 ${has ? 'bg-amber-400/20 ring-2 ring-amber-300' : 'bg-white/5'}`} title={m.desc}>
                    <div className={`text-3xl ${has ? 'medal-shine' : 'grayscale opacity-30'}`}>{m.icon}</div>
                    <div className="text-[11px] font-black leading-tight mt-1">{m.name}</div>
                    <div className="text-[10px] text-white/60 leading-tight">{m.desc}</div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      )}
      {data.profiles.length > 1 && (
        <Panel className="p-4">
          <div className="font-black mb-2">Cambia giocatore</div>
          <div className="flex flex-wrap gap-2">
            {data.profiles.map((p) => (
              <button key={p.id} onClick={() => switchProfile(p.id)} className={`flex items-center gap-2 rounded-2xl px-3 py-1 ${p.id === profile.id ? 'bg-lime-400 text-lime-950' : 'bg-white/10'}`}>
                <AvatarView avatar={p.avatar} size={28} />
                <span className="font-bold">{p.nickname}</span>
              </button>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

export function Onboarding() {
  const { addProfile, data, switchProfile } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState(8);
  const [avatar, setAvatar] = useState<Avatar>(defaultAvatar());
  return (
    <div className="min-h-dvh max-w-2xl mx-auto px-4 py-10 flex flex-col justify-center gap-6">
      {step === 0 && (
        <div className="text-center space-y-6 pop-in">
          <Mascot size={150} mood="wow" className="mx-auto bounce-soft" />
          <h1 className="text-4xl sm:text-5xl font-black leading-none">
            Football <span className="text-lime-400">Academy</span> Kids
          </h1>
          <p className="text-xl font-bold text-white/85">Ciao! Sono Pallino, il tuo allenatore. Impariamo il calcio giocando!</p>
          <Btn size="lg" className="w-full" onClick={() => setStep(1)}>
            Iniziamo! ⚽
          </Btn>
          {data.profiles.length > 0 && (
            <div className="space-y-2">
              <div className="font-bold text-white/70">Oppure continua come:</div>
              <div className="flex flex-wrap justify-center gap-2">
                {data.profiles.map((p) => (
                  <button key={p.id} onClick={() => switchProfile(p.id)} className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
                    <AvatarView avatar={p.avatar} size={32} />
                    <span className="font-black">{p.nickname}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {step === 1 && (
        <div className="space-y-6 slide-in">
          <h2 className="text-3xl font-black">Come ti chiamano in squadra?</h2>
          <input
            autoFocus
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            placeholder="Soprannome"
            className="w-full rounded-2xl bg-white text-slate-900 text-2xl font-black px-5 py-4 outline-none ring-4 ring-transparent focus:ring-lime-400"
          />
          <p className="text-sm text-white/60 font-semibold">Usa un soprannome: non serve il nome vero. Tutto resta solo su questo dispositivo.</p>
          <h2 className="text-3xl font-black">Quanti anni hai?</h2>
          <div className="grid grid-cols-7 gap-2">
            {[6, 7, 8, 9, 10, 11, 12].map((a) => (
              <button key={a} onClick={() => setAge(a)} className={`h-14 rounded-2xl text-2xl font-black ${age === a ? 'bg-lime-400 text-lime-950 shadow-[0_4px_0_#4d7c0f]' : 'bg-white/10'}`}>
                {a}
              </button>
            ))}
          </div>
          <Btn size="lg" className="w-full" disabled={!name.trim()} onClick={() => setStep(2)}>
            Avanti ➜
          </Btn>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-6 slide-in">
          <h2 className="text-3xl font-black">Crea il tuo campione!</h2>
          <AvatarEditor value={avatar} onChange={setAvatar} />
          <Btn size="lg" className="w-full" onClick={() => addProfile(name, age, avatar)}>
            Scendi in campo! 🏟️
          </Btn>
        </div>
      )}
    </div>
  );
}
