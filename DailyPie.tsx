import { useEffect, useState } from 'react';
import { useDailyGame, MAX_GUESSES } from '../hooks/useDailyGame';
import PieChart from '../components/PieChart';
import PlayerSearch from '../components/PlayerSearch';
import HintCards from '../components/HintCards';
import GuessHistory from '../components/GuessHistory';
import ResultModal from '../components/ResultModal';

const KIND_BADGE: Record<string, string> = { scoring: 'Scoring Diet', shotmix: 'Shot Mix', salary: 'Salary Cap Slice' };

export default function DailyPie() {
  const g = useDailyGame();
  const [showResult, setShowResult] = useState(false);
  const done = g.state.status !== 'playing';

  useEffect(() => {
    if (done) {
      const t = setTimeout(() => setShowResult(true), 650);
      return () => clearTimeout(t);
    }
    setShowResult(false);
  }, [done, g.puzzle.id]);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-16 pt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Chart column */}
      <section className="grid content-start gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-semibold text-orange-400">
              <span className="rounded-full bg-orange-500/15 px-2.5 py-1">{KIND_BADGE[g.puzzle.kind]}</span>
              <span className="text-slate-400">{g.mode === 'daily' ? `Daily #${g.number}` : 'Practice'}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">Who ate this pie?</h1>
            <p className="mt-1 max-w-md text-[15px] text-slate-400">{g.puzzle.subtitle}</p>
          </div>
          <div className="flex rounded-xl bg-white/5 p-1">
            <button
              type="button"
              onClick={() => g.setMode('daily')}
              className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${g.mode === 'daily' ? 'bg-white text-[#0b1220]' : 'text-slate-300'}`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => (g.mode === 'practice' ? g.newPractice() : g.setMode('practice'))}
              className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${g.mode === 'practice' ? 'bg-white text-[#0b1220]' : 'text-slate-300'}`}
              title="Random / Practice puzzle"
            >
              {g.mode === 'practice' ? '🎲 New random' : 'Random / Practice'}
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/[0.06] bg-gradient-to-b from-[#111d33] to-[#0c1528] p-5 sm:p-7">
          <PieChart slices={g.puzzle.slices} centerLabel={g.puzzle.centerLabel} revealKey={g.puzzle.id} />
        </div>
      </section>

      {/* Guess column */}
      <section className="grid content-start gap-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" aria-label={`${g.guessesLeft} guesses left`}>
            {Array.from({ length: MAX_GUESSES }, (_, i) => {
              const gu = g.state.guesses[i];
              return (
                <span
                  key={i}
                  className={`h-3 w-8 rounded-full ${gu ? (gu.correct ? 'bg-emerald-500' : 'bg-red-500/80') : 'bg-white/10'}`}
                />
              );
            })}
          </div>
          <span className="text-sm text-slate-400">{done ? (g.state.status === 'won' ? 'Solved' : 'Game over') : `${g.guessesLeft} guesses left`}</span>
        </div>

        {done ? (
          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-slate-300">
              {g.state.status === 'won' ? '✅' : '❌'} The answer was <b className="text-white">{g.puzzle.answer.name}</b> ({g.puzzle.answer.season}).
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => setShowResult(true)} className="min-h-12 rounded-xl bg-orange-500 font-display font-bold text-[#0b1220] hover:bg-orange-400">
                See result & share
              </button>
              <button type="button" onClick={g.newPractice} className="min-h-12 rounded-xl border border-white/15 font-display font-semibold text-white hover:bg-white/5">
                Practice puzzle
              </button>
            </div>
          </div>
        ) : (
          <PlayerSearch onGuess={g.guess} exclude={g.state.guesses.map((x) => x.playerId)} />
        )}

        <HintCards hints={g.hints} unlocked={g.unlockedHints} />
        <GuessHistory guesses={g.state.guesses} />
        <p className="text-xs leading-relaxed text-slate-500">
          Averages follow the published season lines (rounded). Point-source shares, shot mix and payroll slices are estimates for gameplay.
        </p>
      </section>

      <ResultModal
        open={showResult}
        onClose={() => setShowResult(false)}
        won={g.state.status === 'won'}
        guesses={g.state.guesses.length}
        puzzle={g.puzzle}
        shareText={g.shareText}
        stats={g.stats}
        practice={g.mode === 'practice'}
        onPractice={() => {
          setShowResult(false);
          g.newPractice();
        }}
      />
    </div>
  );
}
