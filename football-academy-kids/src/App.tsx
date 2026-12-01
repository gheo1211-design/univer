import { useEffect } from 'react';
import { Btn, Mascot } from './components/ui';
import { GameScreen, QuizScreen } from './games/GameScreen';
import { levelTitle } from './lib/progress';
import { speak } from './lib/speech';
import { sfx } from './lib/sound';
import { StoreProvider, useStore, type Screen } from './lib/store';
import { DrillScreen, GamesScreen, TrainingScreen } from './screens/Activities';
import { BoardScreen } from './screens/Board';
import { HomeScreen } from './screens/Home';
import { LessonScreen } from './screens/Lesson';
import { ParentScreen } from './screens/Parent';
import { Onboarding, ProfileScreen } from './screens/Profile';

const TABS: { name: Screen['name']; icon: string; label: string }[] = [
  { name: 'home', icon: '🗺️', label: 'Percorso' },
  { name: 'games', icon: '🎮', label: 'Giochi' },
  { name: 'board', icon: '🧠', label: 'Lavagna' },
  { name: 'training', icon: '⚽', label: 'Allenati' },
  { name: 'profile', icon: '👤', label: 'Profilo' },
];

/** Schermate a tutto schermo (senza barra in basso). */
const FOCUS: Screen['name'][] = ['lesson', 'game', 'quiz'];

function RewardOverlay() {
  const { reward, dismissReward } = useStore();
  useEffect(() => {
    if (!reward) return;
    if (reward.levelUp || reward.newMedals.length) {
      sfx('win');
      speak(reward.levelUp ? `Livello ${reward.levelUp}! Sei diventato ${levelTitle(reward.levelUp)}!` : `Nuova medaglia: ${reward.newMedals[0].name}!`);
    } else {
      const id = setTimeout(dismissReward, 2200);
      return () => clearTimeout(id);
    }
  }, [reward, dismissReward]);
  if (!reward) return null;
  const big = !!(reward.levelUp || reward.newMedals.length);
  if (!big)
    return (
      <div className="fixed top-[calc(env(safe-area-inset-top)+4.5rem)] inset-x-0 z-50 flex justify-center pointer-events-none">
        <div className="pop-in bg-amber-400 text-amber-950 font-black rounded-full px-5 py-2 shadow-xl">
          ⚡ +{reward.xpGained} XP {reward.completedMissions.length ? `· 🎯 Missione completata!` : ''}
        </div>
      </div>
    );
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center p-6" onClick={dismissReward}>
      <div className="pop-in max-w-sm w-full rounded-[2rem] bg-gradient-to-b from-indigo-500 to-[#0b1a33] border-4 border-amber-300 p-6 text-center space-y-4 shadow-2xl confetti">
        <Mascot size={100} mood="wow" className="mx-auto bounce-soft" />
        {reward.levelUp && (
          <div>
            <div className="text-sm font-black text-amber-300 uppercase tracking-widest">Livello superiore!</div>
            <div className="text-6xl font-black">{reward.levelUp}</div>
            <div className="text-xl font-black">{levelTitle(reward.levelUp)}</div>
          </div>
        )}
        {reward.newMedals.map((m) => (
          <div key={m.id} className="flex items-center gap-3 bg-white/10 rounded-2xl p-3 text-left">
            <span className="text-4xl medal-shine">{m.icon}</span>
            <span>
              <span className="block font-black">{m.name}</span>
              <span className="text-sm text-white/75">{m.desc}</span>
            </span>
          </div>
        ))}
        <div className="font-black text-amber-300">+{reward.xpGained} XP</div>
        <Btn className="w-full" onClick={dismissReward}>
          Evviva! 🎉
        </Btn>
      </div>
    </div>
  );
}

function Router() {
  const { profile, screen, go } = useStore();
  if (!profile && screen.name !== 'parent') return <Onboarding />;
  const focus = FOCUS.includes(screen.name);
  let view;
  switch (screen.name) {
    case 'lesson': view = <LessonScreen id={screen.id} />; break;
    case 'games': view = <GamesScreen />; break;
    case 'game': view = <GameScreen id={screen.id} />; break;
    case 'quiz': view = <QuizScreen />; break;
    case 'training': view = <TrainingScreen />; break;
    case 'drill': view = <DrillScreen id={screen.id} />; break;
    case 'board': view = <BoardScreen />; break;
    case 'profile': view = <ProfileScreen />; break;
    case 'parent': view = <ParentScreen />; break;
    default: view = <HomeScreen />;
  }
  const active = screen.name === 'drill' ? 'training' : screen.name === 'parent' ? 'profile' : screen.name;
  return (
    <>
      <main className={`max-w-5xl mx-auto px-4 ${focus ? 'pb-8' : 'pb-28'}`}>{view}</main>
      {!focus && (
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#081327]/95 backdrop-blur border-t border-white/10 pb-[env(safe-area-inset-bottom)]" aria-label="Navigazione principale">
          <div className="max-w-xl mx-auto grid grid-cols-5">
            {TABS.map((t) => (
              <button key={t.name} onClick={() => go({ name: t.name } as Screen)} className={`py-2 flex flex-col items-center gap-0.5 font-black text-[11px] transition ${active === t.name ? 'text-lime-300' : 'text-white/55'}`} aria-current={active === t.name ? 'page' : undefined}>
                <span className={`text-2xl transition ${active === t.name ? 'scale-125 -translate-y-0.5' : ''}`}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      )}
      <RewardOverlay />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Router />
    </StoreProvider>
  );
}
