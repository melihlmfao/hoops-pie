import type { DuelPeerState, DuelRound } from '../../types';
import { duelShareText } from '../../lib/share';
import ShareButton from '../ShareButton';

interface Props {
  me: DuelPeerState;
  opp: DuelPeerState | null;
  rounds: DuelRound[];
  isHost: boolean;
  onRematch: () => void;
  onLeave: () => void;
}

export default function Summary({ me, opp, rounds, isHost, onRematch, onLeave }: Props) {
  const outcome = !opp ? 'solo' : me.score > opp.score ? 'win' : me.score < opp.score ? 'loss' : 'tie';
  const head = { solo: 'Time trial complete', win: 'You win! 🏆', loss: `${opp?.nick ?? 'Opponent'} wins`, tie: 'Dead heat' }[outcome];
  const share = duelShareText(me, opp);
  const waitingOnHost = !isHost && me.rematch;
  return (
    <div className="grid gap-4">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a2742] to-[#0c1528] p-6 text-center">
        <div className={`font-display text-4xl font-extrabold ${outcome === 'win' ? 'text-orange-400' : outcome === 'loss' ? 'text-slate-300' : 'text-white'}`}>{head}</div>
        <div className="mt-2 font-display text-5xl font-extrabold tabular-nums text-white">
          {me.score}
          {opp && <span className="text-slate-500"> – {opp.score}</span>}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/[0.06]">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.03] text-left text-slate-400">
            <tr>
              <th className="px-3 py-2 font-medium">Round</th>
              <th className="px-3 py-2 font-medium">Answer</th>
              <th className="px-3 py-2 text-right font-medium">You</th>
              {opp && <th className="px-3 py-2 text-right font-medium">{opp.nick}</th>}
            </tr>
          </thead>
          <tbody>
            {rounds.map((r) => {
              const a = me.results.find((x) => x.round === r.index);
              const b = opp?.results.find((x) => x.round === r.index);
              const cell = (x?: typeof a) => (x ? (x.solved ? `+${x.points} (${(x.timeMs / 1000).toFixed(1)}s)` : '—') : '…');
              return (
                <tr key={r.index} className="border-t border-white/[0.05]">
                  <td className="px-3 py-2 text-slate-400">{r.index + 1} · {r.kind === 'pie' ? 'Pie' : 'Quick pick'}</td>
                  <td className="px-3 py-2 text-white">{r.answerName}</td>
                  <td className={`px-3 py-2 text-right tabular-nums ${a?.solved ? 'text-emerald-400' : 'text-slate-500'}`}>{cell(a)}</td>
                  {opp && <td className={`px-3 py-2 text-right tabular-nums ${b?.solved ? 'text-emerald-400' : 'text-slate-500'}`}>{cell(b)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <ShareButton text={share} label="Copy score" />
        <button
          type="button"
          onClick={onRematch}
          disabled={waitingOnHost}
          className="min-h-12 rounded-xl bg-white font-display font-bold text-[#0b1220] hover:bg-slate-200 disabled:opacity-60"
        >
          {isHost ? (opp?.rematch ? 'Rematch (opponent is in!)' : 'Rematch') : waitingOnHost ? 'Waiting for host…' : 'Ask for rematch'}
        </button>
        <button type="button" onClick={onLeave} className="min-h-12 rounded-xl border border-white/15 font-display font-semibold text-white hover:bg-white/5">
          Leave room
        </button>
      </div>
    </div>
  );
}
