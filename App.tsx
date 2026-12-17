import { useCallback, useEffect, useState } from 'react';
import DailyPie from './modes/DailyPie';
import Duel from './modes/Duel';

type Tab = 'pie' | 'duel';

const roomFromHash = () => {
  const m = location.hash.match(/^#room-([a-z0-9]{4,8})$/);
  return m ? m[1] : null;
};

function Ball() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
      <circle cx="16" cy="16" r="14" fill="#f97316" />
      <path d="M2 16h28M16 2v28M6 6c5 4 5 16 0 20M26 6c-5 4-5 16 0 20" stroke="#0b1220" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export default function App() {
  const [joinCode, setJoinCode] = useState<string | null>(roomFromHash);
  const [tab, setTab] = useState<Tab>(joinCode ? 'duel' : 'pie');

  useEffect(() => {
    const onHash = () => {
      const c = roomFromHash();
      if (c) {
        setJoinCode(c);
        setTab('duel');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const onJoined = useCallback(() => setJoinCode(null), []);

  return (
    <div className="min-h-dvh bg-[#0b1220] text-slate-200">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0b1220]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5">
            <Ball />
            <div className="leading-tight">
              <div className="font-display text-lg font-extrabold text-white">Hoop Pie</div>
              <div className="hidden text-[11px] text-slate-500 sm:block">NBA daily puzzle · 1v1</div>
            </div>
          </div>
          <nav className="flex rounded-xl bg-white/5 p-1" aria-label="Game mode">
            {(
              [
                ['pie', 'Daily Pie'],
                ['duel', '1v1 Duel'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                aria-pressed={tab === k}
                className={`min-h-10 rounded-lg px-3.5 font-display text-sm font-bold transition sm:px-5 ${tab === k ? 'bg-orange-500 text-[#0b1220]' : 'text-slate-300 hover:text-white'}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      {/* both stay mounted so a running duel survives a peek at the daily pie */}
      <main className={tab === 'pie' ? '' : 'hidden'}>
        <DailyPie />
      </main>
      <main className={tab === 'duel' ? '' : 'hidden'}>
        <Duel joinCode={joinCode} onJoined={onJoined} />
      </main>
    </div>
  );
}
