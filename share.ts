import type { DailyState, Puzzle, RoundResult } from '../types';

const KIND_EMOJI: Record<string, string> = { scoring: '🥧', shotmix: '🎯', salary: '💰' };

export function dailyShareText(state: DailyState, puzzle: Puzzle, number: number | null): string {
  const n = state.guesses.length;
  const score = state.status === 'won' ? `${n}/6` : 'X/6';
  const row = state.guesses
    .map((g) => (g.correct ? '🟩' : g.team_ !== 'miss' || g.era.result === 'match' ? '🟨' : '🟥'))
    .join('');
  const pad = '⬛'.repeat(Math.max(0, 6 - n));
  const detail = state.guesses
    .filter((g) => !g.correct)
    .map((g) => [g.position, g.conference, g.era.result, g.ppg.result].map((r) => (r === 'match' ? '🟩' : r === 'close' ? '🟨' : '⬛')).join(''))
    .join('\n');
  const title = number ? `NBA Daily Pie #${number}` : 'NBA Pie (practice)';
  return `${KIND_EMOJI[puzzle.kind] ?? '🏀'} ${title} — ${puzzle.title} ${score}\n${row}${pad}${detail ? '\n' + detail : ''}\n🏀 Hints used: ${Math.max(0, n - (state.status === 'won' ? 1 : 0))}`;
}

export function duelShareText(me: { nick: string; score: number; results: RoundResult[] }, opp: { nick: string; score: number } | null): string {
  const grid = Array.from({ length: 5 }, (_, i) => {
    const r = me.results.find((x) => x.round === i);
    if (!r || !r.solved) return '🟥';
    if (r.points >= 170) return '🔥';
    if (r.points >= 135) return '🟩';
    return '🟨';
  }).join('');
  const head = opp ? `🏀 NBA 1v1 Duel — ${me.score} vs ${opp.score} ${me.score > opp.score ? '🏆 WIN' : me.score < opp.score ? 'L' : 'TIE'}` : `🏀 NBA Time Trial — ${me.score} pts`;
  return `${head}\n${grid}\n${me.results.filter((r) => r.solved).length}/5 solved`;
}
