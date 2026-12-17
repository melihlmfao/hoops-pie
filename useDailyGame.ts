import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DailyState, DailyStats, Puzzle } from '../types';
import { buildHints, compareGuess, dailyPuzzle, puzzleById, randomPuzzle } from '../data/puzzles';
import { localDateKey } from '../lib/rng';
import { load, save } from '../lib/storage';
import { dailyShareText } from '../lib/share';

export const MAX_GUESSES = 6;
const STATE_KEY = 'nbapie:daily:v1';
const STATS_KEY = 'nbapie:stats:v1';
const PRACTICE_KEY = 'nbapie:practice:v1';

const emptyStats: DailyStats = { played: 0, wins: 0, streak: 0, maxStreak: 0, lastWinDate: null, distribution: [0, 0, 0, 0, 0, 0] };

function prevDay(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return localDateKey(new Date(y, m - 1, d - 1));
}

export function useDailyGame() {
  const [dateKey, setDateKey] = useState(localDateKey());
  const daily = useMemo(() => dailyPuzzle(dateKey), [dateKey]);
  const [mode, setMode] = useState<'daily' | 'practice'>('daily');
  const [practicePuzzle, setPracticePuzzle] = useState<Puzzle>(() => {
    const saved = load<DailyState | null>(PRACTICE_KEY, null);
    return (saved && puzzleById(saved.puzzleId)) || randomPuzzle();
  });
  const [stats, setStats] = useState<DailyStats>(() => load(STATS_KEY, emptyStats));

  const fresh = (p: Puzzle, key: string): DailyState => ({ dateKey: key, puzzleId: p.id, guesses: [], status: 'playing' });

  const [dailyState, setDailyState] = useState<DailyState>(() => {
    const saved = load<DailyState | null>(STATE_KEY, null);
    return saved && saved.dateKey === dateKey && saved.puzzleId === daily.puzzle.id ? saved : fresh(daily.puzzle, dateKey);
  });
  const [practiceState, setPracticeState] = useState<DailyState>(() => {
    const saved = load<DailyState | null>(PRACTICE_KEY, null);
    return saved && saved.puzzleId === practicePuzzle.id ? saved : fresh(practicePuzzle, 'practice');
  });

  // roll over at local midnight if the tab stays open
  useEffect(() => {
    const t = setInterval(() => {
      const k = localDateKey();
      if (k !== dateKey) {
        setDateKey(k);
        setDailyState(fresh(dailyPuzzle(k).puzzle, k));
      }
    }, 30000);
    return () => clearInterval(t);
  }, [dateKey]);

  useEffect(() => save(STATE_KEY, dailyState), [dailyState]);
  useEffect(() => save(PRACTICE_KEY, practiceState), [practiceState]);
  useEffect(() => save(STATS_KEY, stats), [stats]);

  const puzzle = mode === 'daily' ? daily.puzzle : practicePuzzle;
  const state = mode === 'daily' ? dailyState : practiceState;
  const setState = mode === 'daily' ? setDailyState : setPracticeState;
  const hints = useMemo(() => buildHints(puzzle), [puzzle]);
  const wrong = state.guesses.filter((g) => !g.correct).length;

  const guess = useCallback(
    (playerId: string) => {
      if (state.status !== 'playing') return;
      if (state.guesses.some((g) => g.playerId === playerId)) return;
      const fb = compareGuess(playerId, puzzle);
      if (!fb) return;
      const guesses = [...state.guesses, fb];
      const status: DailyState['status'] = fb.correct ? 'won' : guesses.length >= MAX_GUESSES ? 'lost' : 'playing';
      setState({ ...state, guesses, status });
      if (status !== 'playing' && mode === 'daily') {
        setStats((s) => {
          const won = status === 'won';
          const continues = s.lastWinDate === prevDay(dateKey) || s.lastWinDate === dateKey;
          const streak = won ? (continues ? s.streak + 1 : 1) : 0;
          const distribution = [...s.distribution];
          if (won) distribution[guesses.length - 1]++;
          return {
            played: s.played + 1,
            wins: s.wins + (won ? 1 : 0),
            streak,
            maxStreak: Math.max(s.maxStreak, streak),
            lastWinDate: won ? dateKey : s.lastWinDate,
            distribution,
          };
        });
      }
    },
    [state, puzzle, setState, mode, dateKey],
  );

  const newPractice = useCallback(() => {
    const p = randomPuzzle();
    setPracticePuzzle(p);
    setPracticeState(fresh(p, 'practice'));
    setMode('practice');
  }, []);

  const shareText = dailyShareText(state, puzzle, mode === 'daily' ? daily.number : null);

  return {
    mode,
    setMode,
    puzzle,
    number: daily.number,
    state,
    hints,
    unlockedHints: state.status === 'playing' ? wrong : hints.length,
    guess,
    newPractice,
    stats,
    shareText,
    guessesLeft: MAX_GUESSES - state.guesses.length,
  };
}
