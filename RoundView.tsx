import { useEffect, useMemo, useState } from 'react';
import type { DuelRound, RoundResult } from '../../types';
import { ROUND_MS, COOLDOWN_MS } from '../../data/duelRounds';
import { buildHints } from '../../data/puzzles';
import PieChart from '../PieChart';
import PlayerSearch from '../PlayerSearch';
import HintCards from '../HintCards';

interface Props {
  round: DuelRound;
  playing: boolean;
  timeLeft: number;
  cooldownLeft: number;
  hintsUsed: number;
  eliminated: string[];
  result?: RoundResult;
  onGuess: (id: string) => 'correct' | 'wrong' | 'blocked';
  onHint: () => void;
}

export default function RoundView({ round, playing, timeLeft, cooldownLeft, hintsUsed, eliminated, result, onGuess, onHint }: Props) {
  const hints = useMemo(() => (round.puzzle ? buildHints(round.puzzle).slice(0, 3) : []), [round]);
  const [flash, setFlash] = useState<'wrong' | null>(null);
  useEffect(() => setFlash(null), [round.index]);

  const pct = (timeLeft / ROUND_MS) * 100;
  const secs = Math.ceil(timeLeft / 1000);
  const guess = (id: string) => {
    const r = onGuess(id);
    if (r === 'wrong') {
      setFlash('wrong');
      setTimeout(() => setFlash(null), 500);
    }
  };

  return (
    <div className={`grid gap-4 ${flash ? 'animate-[shake_0.35s]' : ''}`}>
      {/* timer */}
      <div className="flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-[width] duration-200 ease-linear ${secs <= 8 ? 'bg-red-500' : 'bg-orange-500'}`} style={{ width: `${playing ? pct : 0}%` }} />
        </div>
        <span className={`w-10 text-right font-display text-xl font-bold tabular-nums ${secs <= 8 && playing ? 'text-red-400' : 'text-white'}`}>{playing ? secs : '–'}</span>
      </div>

      <h2 className="font-display text-xl font-bold leading-snug text-white sm:text-2xl">{round.prompt}</h2>

      {round.kind === 'pie' && round.puzzle && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="rounded-3xl border border-white/[0.06] bg-[#0f1a2e] p-4">
            <PieChart slices={round.puzzle.slices} centerLabel={round.puzzle.centerLabel} revealKey={`${round.puzzle.id}-${round.index}`} />
          </div>
          <div className="grid content-start gap-3">
            {playing && <PlayerSearch onGuess={guess} disabled={cooldownLeft > 0} cooldownMs={cooldownLeft > 0 ? COOLDOWN_MS : 0} exclude={eliminated} />}
            <HintCards hints={hints} unlocked={hintsUsed} revealAll={!playing} onReveal={playing ? onHint : undefined} revealCost="−15 bonus" />
          </div>
        </div>
      )}

      {round.kind === 'pick' && round.options && (
        <div className="grid gap-2 sm:grid-cols-2">
          {round.options.map((o) => {
            const out = eliminated.includes(o.playerId);
            const isAns = !playing && o.playerId === round.answerId;
            return (
              <button
                key={o.playerId}
                type="button"
                disabled={!playing || out || cooldownLeft > 0}
                onClick={() => guess(o.playerId)}
                className={`min-h-16 rounded-2xl border px-4 py-3 text-left transition ${
                  isAns ? 'border-emerald-500 bg-emerald-500/15' : out ? 'border-red-500/30 bg-red-500/10 opacity-60 line-through' : 'border-white/10 bg-white/[0.03] hover:border-orange-500/60 hover:bg-orange-500/10'
                } disabled:cursor-not-allowed`}
              >
                <div className="font-display text-lg font-bold text-white">{o.name}</div>
                <div className="text-sm text-slate-400">{o.sub}</div>
              </button>
            );
          })}
          {cooldownLeft > 0 && playing && <div className="text-sm text-red-400 sm:col-span-2">Wrong — cooldown {Math.ceil(cooldownLeft / 100) / 10}s</div>}
        </div>
      )}

      {!playing && (
        <div className={`rounded-2xl border p-4 ${result?.solved ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
          <div className="font-display text-lg font-bold text-white">
            {result?.solved ? `+${result.points} · ${(result.timeMs / 1000).toFixed(1)}s` : result ? 'No points this round' : 'Waiting…'}
          </div>
          <div className="text-sm text-slate-300">
            Answer: <b className="text-white">{round.answerName}</b> {round.statLine && <span className="text-slate-400">· {round.statLine}</span>}
          </div>
          <div className="mt-1 text-xs text-slate-500">Next round starts when both players are done.</div>
        </div>
      )}
    </div>
  );
}
