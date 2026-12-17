import type { CompareResult, GuessFeedback } from '../types';

const tone: Record<CompareResult, string> = {
  match: 'bg-emerald-500/90 text-[#05210f]',
  close: 'bg-amber-400/90 text-[#2a1b00]',
  miss: 'bg-white/[0.06] text-slate-300',
};

function Chip({ r, children, title }: { r: CompareResult; children: React.ReactNode; title: string }) {
  return (
    <span title={title} className={`inline-flex min-w-12 flex-col items-center rounded-md px-1.5 py-1 text-center text-[11px] leading-tight font-semibold ${tone[r]}`}>
      {children}
    </span>
  );
}

const arrow = (d: 'up' | 'down' | null) => (d === 'up' ? '↑' : d === 'down' ? '↓' : '');

export default function GuessHistory({ guesses }: { guesses: GuessFeedback[] }) {
  if (!guesses.length) return null;
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between text-[13px] text-slate-400">
        <span>Your guesses</span>
        <span className="flex gap-3">
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-500" />match</span>
          <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-400" />close</span>
          <span>↑↓ answer is higher/lower</span>
        </span>
      </div>
      {guesses.map((g, i) => (
        <div
          key={i}
          className={`flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 ${g.correct ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-white/5 bg-white/[0.03]'}`}
        >
          <span className="w-5 text-xs text-slate-500">{i + 1}</span>
          <span className="min-w-32 flex-1 font-medium text-white">
            {g.correct ? '✅ ' : ''}
            {g.name}
          </span>
          {!g.correct && (
            <span className="flex flex-wrap gap-1">
              <Chip r={g.position} title="Position">POS</Chip>
              <Chip r={g.conference} title="Conference">CONF</Chip>
              <Chip r={g.team_} title="Team (yellow = played for that team in another season)">{g.team}</Chip>
              <Chip r={g.era.result} title="Season">
                <span>{g.era.season.slice(2)}</span>
                <span>{arrow(g.era.dir)}</span>
              </Chip>
              <Chip r={g.ppg.result} title="PPG">
                <span>{g.ppg.value.toFixed(1)}</span>
                <span>{arrow(g.ppg.dir)}</span>
              </Chip>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
