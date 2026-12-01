import { AvatarView } from '../components/Avatar';
import { Bar, Btn, Bubble, Panel } from '../components/ui';
import { MODULES } from '../data/lessons';
import { dailyMissions, levelInfo, levelTitle, todayKey, type Profile } from '../lib/progress';
import { useStore } from '../lib/store';

export function Header({ profile }: { profile: Profile }) {
  const { go } = useStore();
  const lv = levelInfo(profile.xp);
  return (
    <div className="flex items-center gap-3 pt-[max(env(safe-area-inset-top),.75rem)]">
      <button onClick={() => go({ name: 'profile' })} className="w-16 h-16 rounded-2xl bg-white/10 overflow-hidden grid place-items-center shrink-0" aria-label="Il mio profilo">
        <AvatarView avatar={profile.avatar} size={52} />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-black text-xl truncate">{profile.nickname}</span>
          <span className="text-xs font-black text-lime-300 uppercase">{levelTitle(lv.level)}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs font-black bg-lime-400 text-lime-950 rounded-md px-1.5">LIV {lv.level}</span>
          <Bar value={lv.ratio} className="flex-1" />
          <span className="text-xs font-bold text-white/70 whitespace-nowrap">
            {lv.into}/{lv.need} XP
          </span>
        </div>
      </div>
      <div className="text-center shrink-0" title="Giorni di fila">
        <div className={`text-2xl ${profile.streak.count ? '' : 'grayscale opacity-40'}`}>🔥</div>
        <div className="text-sm font-black">{profile.streak.count}</div>
      </div>
    </div>
  );
}

function Missions({ profile }: { profile: Profile }) {
  const today = todayKey();
  const daily = profile.daily.date === today ? profile.daily : { progress: {} as Record<string, number>, claimed: [] as string[] };
  return (
    <Panel className="p-4">
      <div className="font-black text-lg mb-3">🎯 Missioni di oggi</div>
      <div className="space-y-3">
        {dailyMissions(today, profile.id).map((m) => {
          const v = Math.min(m.target, daily.progress[m.kind] ?? 0);
          const done = daily.claimed.includes(m.id);
          return (
            <div key={m.id} className="flex items-center gap-3">
              <span className="text-2xl w-9 text-center">{done ? '✅' : m.icon}</span>
              <div className="flex-1">
                <div className={`font-bold ${done ? 'line-through text-white/50' : ''}`}>{m.text}</div>
                <Bar value={v / m.target} color={done ? '#22c55e' : '#facc15'} className="mt-1 h-2" />
              </div>
              <span className="text-xs font-black text-amber-300">+{m.reward}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

export function HomeScreen() {
  const { profile, go } = useStore();
  if (!profile) return null;
  const nextLesson = MODULES.flatMap((m) => m.lessons).find((l) => !profile.lessons[l.id]);
  return (
    <div className="space-y-5 pb-6">
      <Header profile={profile} />
      <Bubble mood="happy" speakText={nextLesson ? `Ciao ${profile.nickname}! Oggi impariamo: ${nextLesson.title}.` : `Ciao ${profile.nickname}! Hai finito tutte le lezioni, sei un campione!`}>
        Ciao {profile.nickname}! {nextLesson ? <>Oggi impariamo: <b>{nextLesson.title}</b> {nextLesson.icon}</> : 'Hai completato tutto il percorso! 🏆'}
      </Bubble>
      <div className="grid sm:grid-cols-2 gap-4">
        <Missions profile={profile} />
        <div className="grid grid-cols-2 gap-3">
          <Btn variant="purple" className="h-full !rounded-3xl flex flex-col items-center justify-center gap-1" onClick={() => go({ name: 'quiz' })}>
            <span className="text-4xl">❓</span>Quiz
          </Btn>
          <Btn variant="blue" className="h-full !rounded-3xl flex flex-col items-center justify-center gap-1" onClick={() => go({ name: 'board' })}>
            <span className="text-4xl">🧠</span>Lavagna
          </Btn>
          <Btn variant="orange" className="h-full !rounded-3xl flex flex-col items-center justify-center gap-1" onClick={() => go({ name: 'games' })}>
            <span className="text-4xl">🎮</span>Giochi
          </Btn>
          <Btn variant="green" className="h-full !rounded-3xl flex flex-col items-center justify-center gap-1" onClick={() => go({ name: 'training' })}>
            <span className="text-4xl">⚽</span>Allenati
          </Btn>
        </div>
      </div>

      <h2 className="text-2xl font-black pt-2">🗺️ Il tuo percorso</h2>
      {MODULES.map((m) => {
        const done = m.lessons.filter((l) => profile.lessons[l.id]).length;
        return (
          <section key={m.id} className="rounded-3xl p-4 border border-white/10" style={{ background: `linear-gradient(135deg, ${m.color}33, transparent 70%)` }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl grid place-items-center text-2xl shadow-lg" style={{ background: m.color }}>
                {m.icon}
              </div>
              <div className="flex-1">
                <div className="font-black text-lg leading-tight">{m.title}</div>
                <div className="text-xs font-bold text-white/60">
                  {done}/{m.lessons.length} lezioni {m.minAge > profile.age ? `· consigliato dai ${m.minAge} anni` : ''}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-3 justify-center sm:justify-start">
              {m.lessons.map((l, idx) => {
                const stars = profile.lessons[l.id] ?? 0;
                const unlocked = idx === 0 || !!profile.lessons[m.lessons[idx - 1].id];
                const current = unlocked && !stars;
                return (
                  <button
                    key={l.id}
                    disabled={!unlocked}
                    onClick={() => go({ name: 'lesson', id: l.id })}
                    className={`group flex flex-col items-center w-24 ${idx % 2 ? 'sm:translate-y-3' : ''}`}
                    aria-label={`${l.title}${unlocked ? '' : ' (bloccata)'}`}
                  >
                    <span
                      className={`w-20 h-20 rounded-full grid place-items-center text-3xl transition group-active:translate-y-1 ${current ? 'pulse-node' : ''}`}
                      style={{
                        background: unlocked ? (stars ? m.color : '#ffffff') : 'rgba(255,255,255,.12)',
                        boxShadow: unlocked ? `0 6px 0 ${stars ? 'rgba(0,0,0,.35)' : '#94a3b8'}` : 'none',
                      }}
                    >
                      {unlocked ? l.icon : '🔒'}
                    </span>
                    <span className="text-xs mt-2">{[1, 2, 3].map((s) => (s <= stars ? '⭐' : '☆')).join('')}</span>
                    <span className="text-xs font-bold text-center leading-tight text-white/85">{l.title}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
