import { useEffect } from 'react';
import type { DailyStats, PlayerSeason, Puzzle } from '../types';
import { teamName } from '../data/teams';
import ShareButton from './ShareButton';

interface Props {
  open: boolean;
  onClose: () => void;
  won: boolean;
  guesses: number;
  puzzle: Puzzle;
  shareText: string;
  stats?: DailyStats;
  practice: boolean;
  onPractice: () => void;
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-white/[0.04] px-2 py-2 text-center">
      <div className="font-display text-xl font-bold text-white">{value}</div>
      <div className="text-[11px] text-slate-400">{label}</div>
    </div>
  );
}

export function SeasonCard({ s }: { s: PlayerSeason }) {
  const { threePt, midRange, paint, freeThrow } = s.scoring;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1a2e] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-display text-2xl font-bold text-white">{s.name}</div>
        <div className="text-sm text-slate-400">#{s.jersey}</div>
      </div>
      <div className="text-sm text-slate-300">
        {teamName(s.team)} · {s.season} · {s.detailedPos} · {s.conference}
      </div>
      {s.note && <div className="mt-1 text-sm font-medium text-orange-400">{s.note}</div>}
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        <StatBox label="PPG" value={s.ppg.toFixed(1)} />
        <StatBox label="RPG" value={s.rpg.toFixed(1)} />
        <StatBox label="APG" value={s.apg.toFixed(1)} />
        <StatBox label="FG%" value={s.fgPct.toFixed(1)} />
        <StatBox label="3P%" value={s.threePct ? s.threePct.toFixed(1) : '—'} />
        <StatBox label="FT%" value={s.ftPct.toFixed(1)} />
      </div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full">
        <div style={{ width: `${threePt}%` }} className="bg-orange-500" title={`3PT ${threePt}%`} />
        <div style={{ width: `${midRange}%` }} className="bg-yellow-400" title={`Mid ${midRange}%`} />
        <div style={{ width: `${paint}%` }} className="bg-sky-400" title={`Paint ${paint}%`} />
        <div style={{ width: `${freeThrow}%` }} className="bg-violet-400" title={`FT ${freeThrow}%`} />
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-[11px] text-slate-400">
        <span>3PT {threePt}%</span>
        <span>Mid {midRange}%</span>
        <span>Paint {paint}%</span>
        <span>FT {freeThrow}%</span>
      </div>
      <div className="mt-2 text-[11px] text-slate-500">
        Draft: {s.draft.round ? `${s.draft.year} R${s.draft.round} #${s.draft.pick}` : 'Undrafted'} {s.allStar ? '· All-Star season' : ''}
      </div>
    </div>
  );
}

export default function ResultModal({ open, onClose, won, guesses, puzzle, shareText, stats, practice, onPractice }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  const maxDist = stats ? Math.max(1, ...stats.distribution) : 1;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-auto rounded-t-3xl border border-white/10 bg-[#0b1426] p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className={`font-display text-3xl font-extrabold ${won ? 'text-emerald-400' : 'text-red-400'}`}>
              {won ? (guesses === 1 ? 'Swish! 1/6' : `Bucket! ${guesses}/6`) : 'Brick. X/6'}
            </div>
            <div className="text-sm text-slate-400">
              {puzzle.title} · {won ? `solved in ${guesses} ${guesses === 1 ? 'guess' : 'guesses'}` : 'out of guesses'}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-full bg-white/5 text-xl text-slate-300 hover:bg-white/10">
            ×
          </button>
        </div>

        <div className="mt-4">
          <SeasonCard s={puzzle.answer} />
        </div>

        {stats && !practice && (
          <div className="mt-4">
            <div className="grid grid-cols-4 gap-2">
              <StatBox label="Played" value={stats.played} />
              <StatBox label="Win %" value={stats.played ? Math.round((stats.wins / stats.played) * 100) : 0} />
              <StatBox label="Streak" value={stats.streak} />
              <StatBox label="Best" value={stats.maxStreak} />
            </div>
            <div className="mt-3 grid gap-1">
              {stats.distribution.map((n, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-slate-400">{i + 1}</span>
                  <div className="h-5 flex-1 rounded bg-white/[0.03]">
                    <div
                      className={`flex h-full min-w-6 items-center justify-end rounded px-1.5 font-semibold ${won && guesses === i + 1 ? 'bg-orange-500 text-[#0b1220]' : 'bg-slate-600 text-white'}`}
                      style={{ width: `${(n / maxDist) * 100}%` }}
                    >
                      {n}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-black/30 p-3 text-sm leading-snug text-slate-200">{shareText}</pre>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <ShareButton text={shareText} />
          <button type="button" onClick={onPractice} className="min-h-12 rounded-xl border border-white/15 px-5 font-display font-semibold text-white hover:bg-white/5">
            {practice ? 'Another practice puzzle' : 'Play practice puzzle'}
          </button>
        </div>
        {!practice && <p className="mt-3 text-center text-xs text-slate-500">A new Daily Pie unlocks at local midnight.</p>}
      </div>
    </div>
  );
}
