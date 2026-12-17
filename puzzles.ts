import type { GuessFeedback, Hint, PieSlice, PlayerSeason, Puzzle, PuzzleKind, SalarySheet } from '../types';
import { PLAYER_BY_ID, PLAYER_SEASONS, seasonStartYear } from './players';
import { SALARY_SHEETS } from './salaries';
import { TEAMS, teamName } from './teams';
import { dayIndex, hashString, mulberry32, rngFrom, shuffle } from '../lib/rng';

export const SLICE_COLORS = {
  threePt: '#f97316', // basketball orange
  midRange: '#facc15',
  paint: '#38bdf8',
  freeThrow: '#a78bfa',
};

// ───────────── Puzzle builders ─────────────

export function scoringPuzzle(s: PlayerSeason): Puzzle {
  const { threePt, midRange, paint, freeThrow } = s.scoring;
  const slices: PieSlice[] = [
    { label: '3PT', value: threePt, color: SLICE_COLORS.threePt, detail: `${((threePt / 100) * s.ppg).toFixed(1)} PPG from threes` },
    { label: 'Mid-Range', value: midRange, color: SLICE_COLORS.midRange, detail: `${((midRange / 100) * s.ppg).toFixed(1)} PPG from mid-range` },
    { label: 'Paint / Rim', value: paint, color: SLICE_COLORS.paint, detail: `${((paint / 100) * s.ppg).toFixed(1)} PPG in the paint` },
    { label: 'Free Throws', value: freeThrow, color: SLICE_COLORS.freeThrow, detail: `${((freeThrow / 100) * s.ppg).toFixed(1)} PPG at the line` },
  ];
  return {
    id: `scoring:${s.id}`,
    kind: 'scoring',
    title: 'Scoring Diet',
    subtitle: 'Share of total points by source for one regular season',
    slices,
    answer: s,
    centerLabel: 'of points',
  };
}

/** Estimated shot mix (share of field-goal attempts by zone), derived from the scoring breakdown. */
export function shotMixPuzzle(s: PlayerSeason): Puzzle {
  const pts = (share: number) => (share / 100) * s.ppg;
  const threeAtt = pts(s.scoring.threePt) / 3 / Math.max(0.28, (s.threePct || 30) / 100);
  const midAtt = pts(s.scoring.midRange) / 2 / 0.42;
  const paintAtt = pts(s.scoring.paint) / 2 / 0.6;
  const total = threeAtt + midAtt + paintAtt || 1;
  const r = (v: number) => Math.round((v / total) * 1000) / 10;
  const a = r(paintAtt), b = r(midAtt);
  const c = Math.round((100 - a - b) * 10) / 10;
  const fga = (threeAtt + midAtt + paintAtt).toFixed(1);
  return {
    id: `shotmix:${s.id}`,
    kind: 'shotmix',
    title: 'Shot Mix',
    subtitle: `Estimated share of field-goal attempts by zone (~${fga} FGA per game)`,
    slices: [
      { label: 'At the Rim / Paint', value: a, color: SLICE_COLORS.paint, detail: `~${paintAtt.toFixed(1)} attempts per game` },
      { label: 'Mid-Range', value: b, color: SLICE_COLORS.midRange, detail: `~${midAtt.toFixed(1)} attempts per game` },
      { label: '3PT', value: c, color: SLICE_COLORS.threePt, detail: `~${threeAtt.toFixed(1)} attempts per game · ${s.threePct.toFixed(1)} 3P%` },
    ],
    answer: s,
    centerLabel: 'of FGA',
  };
}

const SALARY_PALETTE = ['#64748b', '#475569', '#94a3b8', '#334155', '#cbd5e1', '#1e293b', '#57606f'];

export function salaryPuzzle(sheet: SalarySheet): Puzzle | null {
  const answer =
    PLAYER_SEASONS.find((s) => s.playerId === sheet.mysteryPlayerId && s.season === sheet.season) ??
    PLAYER_SEASONS.find((s) => s.playerId === sheet.mysteryPlayerId);
  if (!answer) return null;
  const total = sheet.players.reduce((a, p) => a + p.salary, 0);
  let gi = 0;
  const slices: PieSlice[] = sheet.players.map((p) => {
    const mystery = p.playerId === sheet.mysteryPlayerId;
    return {
      label: mystery ? '???' : p.name,
      value: Math.round((p.salary / total) * 1000) / 10,
      color: mystery ? '#f97316' : SALARY_PALETTE[gi++ % SALARY_PALETTE.length],
      detail: `$${p.salary.toFixed(1)}M · ${((p.salary / sheet.cap) * 100).toFixed(0)}% of the cap`,
      mystery,
    };
  });
  return {
    id: `salary:${sheet.id}`,
    kind: 'salary',
    title: 'Salary Cap Slice',
    subtitle: `A ${sheet.season} payroll (~$${total.toFixed(0)}M, cap $${sheet.cap}M). Who is the orange slice?`,
    slices,
    answer,
    centerLabel: 'of payroll',
  };
}

// ───────────── Pools & daily selection ─────────────

const scoringPool = PLAYER_SEASONS.filter((s) => s.ppg >= 18).map(scoringPuzzle);
const shotPool = PLAYER_SEASONS.filter((s) => s.ppg >= 20).map(shotMixPuzzle);
const salaryPool = SALARY_SHEETS.map(salaryPuzzle).filter((p): p is Puzzle => !!p);

export const ALL_PUZZLES: Puzzle[] = [...scoringPool, ...shotPool, ...salaryPool];

// Fixed-seed shuffles: the daily order is identical for every visitor.
const scoringOrder = shuffle(scoringPool, mulberry32(hashString('daily-scoring-v1')));
const shotOrder = shuffle(shotPool, mulberry32(hashString('daily-shot-v1')));
const salaryOrder = shuffle(salaryPool, mulberry32(hashString('daily-salary-v1')));

/** Weekly rotation: 5 Scoring Diet days, 1 Shot Mix day, 1 Salary Cap Slice day. */
export function dailyKindFor(idx: number): PuzzleKind {
  const d = idx % 7;
  if (d === 3) return 'shotmix';
  if (d === 6) return 'salary';
  return 'scoring';
}

export function dailyPuzzle(dateKey: string): { puzzle: Puzzle; number: number } {
  const idx = dayIndex(dateKey);
  const kind = dailyKindFor(idx);
  const week = Math.floor(idx / 7);
  let puzzle: Puzzle;
  if (kind === 'shotmix') puzzle = shotOrder[week % shotOrder.length];
  else if (kind === 'salary') puzzle = salaryOrder[week % salaryOrder.length];
  else {
    const n = week * 5 + [0, 1, 2, -1, 3, 4, -1][idx % 7];
    puzzle = scoringOrder[n % scoringOrder.length];
  }
  return { puzzle, number: idx + 1 };
}

export function randomPuzzle(seed = String(Math.random())): Puzzle {
  const rnd = rngFrom(seed);
  const r = rnd();
  const pool = r < 0.7 ? scoringPool : r < 0.88 ? shotPool : salaryPool;
  return pool[Math.floor(rnd() * pool.length)];
}

export const puzzleById = (id: string) => ALL_PUZZLES.find((p) => p.id === id);

// ───────────── Hints ─────────────

/** Hint ladder: hint[i] unlocks after the (i+1)-th wrong guess. */
export function buildHints(p: Puzzle): Hint[] {
  const s = p.answer;
  const y = seasonStartYear(s.season);
  const rnd = rngFrom(p.id);
  const lo = y - Math.floor(rnd() * 4);
  const ppgLo = Math.floor(s.ppg / 3) * 3;
  const draft =
    s.draft.round === 0 ? 'Undrafted' : `${s.draft.year} · Round ${s.draft.round}, Pick ${s.draft.pick}`;
  const initials = s.name.split(' ').map((w) => w[0]).join('.') + '.';
  const hints: Hint[] = [
    { label: 'Conference · Position', value: `${s.conference} · ${s.position === 'G' ? 'Guard' : s.position === 'F' ? 'Forward' : 'Center'} (${s.detailedPos})` },
    { label: 'Season window', value: `Between ${lo}–${String(lo + 4)}` },
    { label: 'Draft · Jersey', value: `${draft} · #${s.jersey}` },
    { label: 'Season averages', value: `${ppgLo}–${ppgLo + 3} PPG · ${s.rpg.toFixed(1)} RPG · ${s.apg.toFixed(1)} APG` },
    { label: 'Team · Initials', value: `${teamName(s.team)} (${s.season}) · ${initials}` },
  ];
  if (p.kind === 'salary') {
    hints[1] = { label: 'Season averages (that year)', value: `${ppgLo}–${ppgLo + 3} PPG · ${s.apg.toFixed(1)} APG` };
    hints[3] = { label: 'Shooting line', value: `${s.fgPct.toFixed(1)} FG% · ${s.threePct.toFixed(1)} 3P% · ${s.ftPct.toFixed(1)} FT%` };
  }
  return hints;
}

// ───────────── Guess comparison ─────────────

export function compareGuess(playerId: string, p: Puzzle): GuessFeedback | null {
  const g = PLAYER_BY_ID.get(playerId);
  if (!g) return null;
  const ans = p.answer;
  const correct = playerId === ans.playerId;
  // compare against the guessed player's season closest in time to the answer
  const ay = seasonStartYear(ans.season);
  const gs = correct
    ? ans
    : [...g.seasons].sort((a, b) => Math.abs(seasonStartYear(a.season) - ay) - Math.abs(seasonStartYear(b.season) - ay))[0];
  const gy = seasonStartYear(gs.season);
  const dy = ay - gy;
  const dp = ans.ppg - gs.ppg;
  const conf = TEAMS[gs.team]?.conference ?? gs.conference;
  return {
    playerId,
    name: g.name,
    team: gs.team,
    correct,
    position: gs.position === ans.position ? 'match' : 'miss',
    conference: conf === ans.conference ? 'match' : 'miss',
    team_: g.teams.includes(ans.team) ? (gs.team === ans.team ? 'match' : 'close') : 'miss',
    era: { result: dy === 0 ? 'match' : Math.abs(dy) <= 3 ? 'close' : 'miss', dir: dy > 0 ? 'up' : dy < 0 ? 'down' : null, season: gs.season },
    ppg: { result: Math.abs(dp) < 0.5 ? 'match' : Math.abs(dp) <= 3 ? 'close' : 'miss', dir: dp > 0.4 ? 'up' : dp < -0.4 ? 'down' : null, value: gs.ppg },
  };
}
