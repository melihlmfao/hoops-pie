import type { DuelPeerState } from '../../types';
import { ROUNDS } from '../../data/duelRounds';

function Dots({ p, current }: { p: DuelPeerState | null; current: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: ROUNDS }, (_, i) => {
        const r = p?.results.find((x) => x.round === i);
        const cls = r ? (r.solved ? (r.points >= 170 ? 'bg-orange-400' : 'bg-emerald-500') : 'bg-red-500/80') : i === current ? 'bg-white/40' : 'bg-white/10';
        return <span key={i} className={`h-2 w-5 rounded-full ${cls}`} />;
      })}
    </div>
  );
}

export function opponentStatus(opp: DuelPeerState | null, me: DuelPeerState, now: number): { text: string; tone: string } {
  if (!opp) return { text: 'Solo time trial', tone: 'text-slate-400' };
  if (me.phase === 'finished') return { text: 'Match over', tone: 'text-slate-400' };
  if (opp.match !== me.match) return { text: 'Opponent is getting ready…', tone: 'text-slate-400' };
  const res = opp.results.find((r) => r.round === me.round);
  if (res) return res.solved ? { text: `Opponent scored! +${res.points}`, tone: 'text-emerald-400' } : { text: 'Opponent ran out of time', tone: 'text-red-400' };
  if (now - opp.lastWrongAt < 1600) return { text: 'Opponent missed a guess ❌', tone: 'text-amber-400' };
  if (opp.phase === 'playing') return { text: 'Opponent is guessing…', tone: 'text-sky-400' };
  if (opp.phase === 'finished') return { text: 'Opponent finished', tone: 'text-slate-400' };
  return { text: 'Opponent is waiting', tone: 'text-slate-400' };
}

export default function Scoreboard({ me, opp, round, now }: { me: DuelPeerState; opp: DuelPeerState | null; round: number; now: number }) {
  const st = opponentStatus(opp, me, now);
  const lead = opp ? me.score - opp.score : 0;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#0f1a2e] p-3 sm:p-4">
      <div className="min-w-0">
        <div className="truncate text-sm text-slate-400">{me.nick} <span className="text-orange-400">(you)</span></div>
        <div className={`font-display text-3xl font-extrabold tabular-nums ${lead > 0 ? 'text-orange-400' : 'text-white'}`}>{me.score}</div>
        <Dots p={me} current={round} />
      </div>
      <div className="text-center">
        <div className="text-[11px] font-semibold text-slate-500">ROUND</div>
        <div className="font-display text-xl font-bold text-white">{Math.min(round + 1, ROUNDS)}/{ROUNDS}</div>
      </div>
      <div className="min-w-0 text-right">
        <div className="truncate text-sm text-slate-400">{opp ? `${opp.nick}${opp.bot ? ' 🤖' : ''}` : '—'}</div>
        <div className={`font-display text-3xl font-extrabold tabular-nums ${lead < 0 ? 'text-orange-400' : 'text-white'}`}>{opp ? opp.score : '—'}</div>
        <div className="flex justify-end"><Dots p={opp} current={round} /></div>
      </div>
      <div className={`col-span-3 text-center text-sm font-medium ${st.tone}`} aria-live="polite">{st.text}</div>
    </div>
  );
}
