import { useMemo, useState } from 'react';
import { Bar, Btn, Panel, TopBar } from '../components/ui';
import { DRILLS } from '../data/drills';
import { GAMES } from '../data/games';
import { MODULES, SOURCES } from '../data/lessons';
import { adaptiveDifficulty, levelInfo, todayKey, type Profile } from '../lib/progress';
import { speak, speechSupported } from '../lib/speech';
import { useStore } from '../lib/store';

function Gate({ onPass }: { onPass: () => void }) {
  const { data } = useStore();
  const [a] = useState(() => 6 + Math.floor(Math.random() * 7));
  const [b] = useState(() => 6 + Math.floor(Math.random() * 7));
  const [v, setV] = useState('');
  const pin = data.settings.parentPin;
  const ok = pin ? v === pin : Number(v) === a * b;
  return (
    <Panel className="max-w-sm mx-auto p-6 mt-8 space-y-4 text-center">
      <div className="text-5xl">👪</div>
      <div className="text-xl font-black">Area riservata ai genitori</div>
      <div className="font-bold text-white/80">{pin ? 'Inserisci il PIN' : `Quanto fa ${a} × ${b}?`}</div>
      <input
        inputMode="numeric"
        type={pin ? 'password' : 'text'}
        value={v}
        onChange={(e) => setV(e.target.value.replace(/\D/g, '').slice(0, 6))}
        onKeyDown={(e) => e.key === 'Enter' && ok && onPass()}
        className="w-full rounded-2xl bg-white text-slate-900 text-3xl font-black text-center py-3 outline-none"
        aria-label="Risposta"
      />
      <Btn className="w-full" disabled={!ok} onClick={onPass}>
        Entra
      </Btn>
    </Panel>
  );
}

function lastDays(n: number) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(todayKey(d));
  }
  return out;
}

function DayChart({ values, labels, color, unit }: { values: number[]; labels: string[]; color: string; unit: string }) {
  const max = Math.max(1, ...values);
  return (
    <div>
      <div className="flex items-end gap-1 h-28" role="img" aria-label={`Grafico ${unit} per giorno`}>
        {values.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
            <span className="text-[9px] font-bold text-white/70 opacity-0 group-hover:opacity-100">{v}</span>
            <div className="w-full rounded-t-md" style={{ height: `${(v / max) * 100}%`, minHeight: v ? 3 : 1, background: v ? color : 'rgba(255,255,255,.1)' }} title={`${labels[i]}: ${v} ${unit}`} />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] font-bold text-white/50 mt-1">
        <span>{labels[0].slice(5)}</span>
        <span>oggi</span>
      </div>
    </div>
  );
}

function ChildReport({ p }: { p: Profile }) {
  const days = lastDays(14);
  const lv = levelInfo(p.xp);
  const totalLessons = MODULES.reduce((a, m) => a + m.lessons.length, 0);
  const minutesWeek = Math.round(days.slice(-7).reduce((a, d) => a + (p.secondsByDay[d] ?? 0), 0) / 60);
  const drillsDone = Object.values(p.drills).reduce((a, b) => a + b, 0);
  const stats = [
    ['Livello', `${lv.level}`],
    ['XP totali', `${p.xp}`],
    ['Giorni di fila', `${p.streak.count}`],
    ['Lezioni', `${Object.keys(p.lessons).length}/${totalLessons}`],
    ['Esercizi fatti', `${drillsDone}`],
    ['Minuti (7 giorni)', `${minutesWeek}`],
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {stats.map(([k, v]) => (
          <Panel key={k} className="p-3 text-center">
            <div className="text-2xl font-black">{v}</div>
            <div className="text-[11px] font-bold text-white/60">{k}</div>
          </Panel>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Panel className="p-4">
          <div className="font-black mb-2">XP guadagnati (14 giorni)</div>
          <DayChart values={days.map((d) => p.xpByDay[d] ?? 0)} labels={days} color="#a3e635" unit="XP" />
        </Panel>
        <Panel className="p-4">
          <div className="font-black mb-2">Minuti di utilizzo (14 giorni)</div>
          <DayChart values={days.map((d) => Math.round((p.secondsByDay[d] ?? 0) / 60))} labels={days} color="#38bdf8" unit="min" />
        </Panel>
      </div>
      <Panel className="p-4">
        <div className="font-black mb-3">Percorso formativo</div>
        <div className="space-y-2">
          {MODULES.map((m) => {
            const done = m.lessons.filter((l) => p.lessons[l.id]).length;
            return (
              <div key={m.id} className="flex items-center gap-3">
                <span className="w-7 text-center">{m.icon}</span>
                <span className="w-48 sm:w-64 text-sm font-bold truncate">{m.title}</span>
                <Bar value={done / m.lessons.length} color={m.color} className="flex-1" />
                <span className="text-xs font-bold w-10 text-right">
                  {done}/{m.lessons.length}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel className="p-4 overflow-x-auto">
        <div className="font-black mb-3">Minigiochi e quiz</div>
        <table className="w-full text-sm">
          <thead className="text-white/60 text-left">
            <tr>
              <th className="py-1">Gioco</th>
              <th>Partite</th>
              <th>Precisione</th>
              <th>Migliore</th>
              <th>Difficoltà</th>
            </tr>
          </thead>
          <tbody className="font-bold">
            {[...GAMES, { id: 'quiz', title: 'Quiz', icon: '❓' }].map((g) => {
              const s = p.games[g.id];
              return (
                <tr key={g.id} className="border-t border-white/10">
                  <td className="py-1.5">
                    {g.icon} {g.title}
                  </td>
                  <td>{s?.played ?? 0}</td>
                  <td>{s?.total ? `${Math.round((s.correct / s.total) * 100)}%` : '—'}</td>
                  <td>{s ? '⭐'.repeat(s.best) || '—' : '—'}</td>
                  <td>{['', 'Facile', 'Media', 'Difficile'][adaptiveDifficulty(p.age, s)]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
      {drillsDone > 0 && (
        <Panel className="p-4">
          <div className="font-black mb-2">Esercizi col pallone completati</div>
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            {DRILLS.filter((d) => p.drills[d.id]).map((d) => (
              <span key={d.id} className="bg-white/10 rounded-full px-3 py-1">
                {d.icon} {d.title} ×{p.drills[d.id]}
              </span>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

export function ParentScreen() {
  const { data, profile, go, setSettings, switchProfile, deleteProfile, resetAll, updateProfile } = useStore();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(profile?.id ?? data.profiles[0]?.id);
  const child = useMemo(() => data.profiles.find((p) => p.id === selected) ?? data.profiles[0], [data.profiles, selected]);
  const s = data.settings;
  const back = () => go({ name: profile ? 'profile' : 'home' });
  if (!open)
    return (
      <div>
        <TopBar title="Area genitori" onBack={back} />
        <Gate onPass={() => setOpen(true)} />
      </div>
    );

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `football-academy-kids-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="pb-10 space-y-5">
      <TopBar title="👪 Area genitori" onBack={back} />
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {data.profiles.map((p) => (
          <Btn key={p.id} size="sm" variant={child?.id === p.id ? 'green' : 'ghost'} onClick={() => setSelected(p.id)}>
            {p.nickname} ({p.age})
          </Btn>
        ))}
        <Btn size="sm" variant="blue" onClick={() => switchProfile(null)}>
          ＋ Aggiungi bambino
        </Btn>
      </div>
      {child && <ChildReport p={child} />}

      <Panel className="p-4 space-y-4">
        <div className="font-black text-lg">⚙️ Impostazioni</div>
        {[
          ['voice', '🔊 Voce in italiano', 'Legge testi, domande e spiegazioni.'],
          ['autoVoice', '🗣️ Lettura automatica', 'Utile per chi non legge ancora bene.'],
          ['sound', '🎵 Effetti sonori', 'Suoni di risposta e fischietto.'],
        ].map(([k, label, desc]) => (
          <label key={k} className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-6 h-6 accent-lime-400" checked={s[k as 'voice']} onChange={(e) => setSettings({ [k]: e.target.checked })} />
            <span className="flex-1">
              <span className="font-bold block">{label}</span>
              <span className="text-xs text-white/60">{desc}</span>
            </span>
          </label>
        ))}
        {!speechSupported() && <p className="text-amber-300 text-sm font-bold">Questo browser non supporta la sintesi vocale.</p>}
        <div>
          <div className="font-bold mb-1">Velocità della voce: {s.rate.toFixed(2)}</div>
          <input type="range" min={0.6} max={1.3} step={0.05} value={s.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} className="w-full accent-lime-400" />
          <Btn size="sm" variant="ghost" onClick={() => speak('Ciao! Sono Pallino, il tuo allenatore di calcio.')}>
            Prova voce
          </Btn>
        </div>
        {child && (
          <div>
            <div className="font-bold mb-1">Età di {child.nickname} (adatta contenuti e difficoltà)</div>
            <div className="flex gap-2 flex-wrap">
              {[6, 7, 8, 9, 10, 11, 12].map((a) => (
                <button
                  key={a}
                  onClick={() => updateProfile({ age: a }, child.id)}
                  className={`w-11 h-11 rounded-xl font-black ${child.age === a ? 'bg-lime-400 text-lime-950' : 'bg-white/10'}`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <div className="font-bold mb-1">PIN area genitori (facoltativo, 4-6 cifre)</div>
          <input
            inputMode="numeric"
            value={s.parentPin}
            onChange={(e) => setSettings({ parentPin: e.target.value.replace(/\D/g, '').slice(0, 6) })}
            placeholder="Nessun PIN: domanda di moltiplicazione"
            className="w-full rounded-xl bg-white/10 px-3 py-2 font-bold outline-none"
          />
        </div>
      </Panel>

      <Panel className="p-4 space-y-3">
        <div className="font-black text-lg">🔒 Privacy e dati</div>
        <p className="text-sm text-white/80 font-semibold leading-relaxed">
          L’app funziona offline e non usa server, account, pubblicità, abbonamenti o tracciamenti. Vengono salvati solo soprannome, età, avatar e progressi, nella memoria locale di questo dispositivo. Cancellare i dati del
          browser li rimuove.
        </p>
        <div className="flex flex-wrap gap-2">
          <Btn size="sm" variant="blue" onClick={exportData}>
            ⬇ Esporta progressi (JSON)
          </Btn>
          {child && (
            <Btn size="sm" variant="red" onClick={() => confirm(`Eliminare il profilo di ${child.nickname}?`) && deleteProfile(child.id)}>
              🗑 Elimina profilo
            </Btn>
          )}
          <Btn size="sm" variant="red" onClick={() => confirm('Cancellare TUTTI i dati dell’app su questo dispositivo?') && resetAll()}>
            ⚠ Cancella tutto
          </Btn>
        </div>
      </Panel>

      <Panel className="p-4 space-y-2">
        <div className="font-black text-lg">📚 Fonti dei contenuti</div>
        <p className="text-sm text-white/70 font-semibold">
          Le regole seguono il Regolamento del Giuoco del Calcio IFAB (stagioni 2025/26 e 2026/27). Le regole delle categorie giovanili seguono le indicazioni FIGC – Settore Giovanile e Scolastico, che possono cambiare a ogni
          stagione: per misure del campo, durata e regole speciali fate sempre riferimento al Comunicato Ufficiale della stagione in corso e all’allenatore della società.
        </p>
        <ul className="text-sm font-bold space-y-1">
          {SOURCES.map((src) => (
            <li key={src.url}>
              <a href={src.url} target="_blank" rel="noreferrer" className="text-sky-300 underline">
                {src.name}
              </a>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
