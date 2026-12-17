import type { DuelRound, PickOption, PlayerSeason } from '../types';
import { PLAYER_SEASONS } from './players';
import { scoringPuzzle, shotMixPuzzle } from './puzzles';
import { rngFrom, shuffle } from '../lib/rng';

export const ROUNDS = 5;
export const ROUND_MS = 30_000;
export const COOLDOWN_MS = 2_500;
const PATTERN: DuelRound['kind'][] = ['pie', 'pick', 'pie', 'pick', 'pie'];

type Metric = { key: string; label: string; get: (s: PlayerSeason) => number; fmt: (v: number) => string };
const METRICS: Metric[] = [
  { key: 'ppg', label: 'the most points per game', get: (s) => s.ppg, fmt: (v) => `${v.toFixed(1)} PPG` },
  { key: 'apg', label: 'the most assists per game', get: (s) => s.apg, fmt: (v) => `${v.toFixed(1)} APG` },
  { key: 'rpg', label: 'the most rebounds per game', get: (s) => s.rpg, fmt: (v) => `${v.toFixed(1)} RPG` },
  { key: '3pt', label: 'the highest share of points from 3PT', get: (s) => s.scoring.threePt, fmt: (v) => `${v.toFixed(1)}% from 3PT` },
  { key: 'ft', label: 'the highest share of points from Free Throws', get: (s) => s.scoring.freeThrow, fmt: (v) => `${v.toFixed(1)}% from FT` },
  { key: 'paint', label: 'the highest share of points in the Paint', get: (s) => s.scoring.paint, fmt: (v) => `${v.toFixed(1)}% in the paint` },
];

const opt = (s: PlayerSeason, sub?: string): PickOption => ({ playerId: s.playerId, name: s.name, sub: sub ?? `${s.team} · ${s.season}` });

/** Deterministic 5-round match from a room code + match number: both clients build the same rounds. */
export function buildMatch(code: string, match: number): DuelRound[] {
  const rnd = rngFrom(`${code}#${match}`);
  const used = new Set<string>();
  const pool = PLAYER_SEASONS.filter((s) => s.ppg >= 18);
  const fresh = (list: PlayerSeason[]) => {
    const c = shuffle(list.filter((s) => !used.has(s.playerId)), rnd)[0] ?? list[0];
    used.add(c.playerId);
    return c;
  };
  const distinct = (n: number, base: PlayerSeason[], exclude: string[]) => {
    const out: PlayerSeason[] = [];
    for (const s of shuffle(base, rnd)) {
      if (exclude.includes(s.playerId) || out.some((o) => o.playerId === s.playerId)) continue;
      out.push(s);
      if (out.length === n) break;
    }
    return out;
  };

  return PATTERN.map((kind, index): DuelRound => {
    if (kind === 'pie') {
      const s = fresh(pool);
      const puzzle = rnd() < 0.25 ? shotMixPuzzle(s) : scoringPuzzle(s);
      return { index, kind, prompt: `${puzzle.title}: whose season is this?`, puzzle, answerId: s.playerId, answerName: s.name, statLine: `${s.team} · ${s.season} · ${s.ppg} PPG` };
    }
    if (rnd() < 0.5) {
      // stat-line identification
      const s = fresh(pool);
      const others = distinct(3, PLAYER_SEASONS, [s.playerId]);
      return {
        index,
        kind,
        prompt: `Whose season? ${s.ppg.toFixed(1)} PPG · ${s.rpg.toFixed(1)} RPG · ${s.apg.toFixed(1)} APG · ${s.fgPct.toFixed(1)} FG% (${s.season})`,
        options: shuffle([s, ...others], rnd).map((x) => opt(x, x.position === 'G' ? 'Guard' : x.position === 'F' ? 'Forward' : 'Center')),
        answerId: s.playerId,
        answerName: s.name,
        statLine: `${s.team} · ${s.season}`,
      };
    }
    // higher-than: which of four seasons leads a metric (ties avoided)
    const m = METRICS[Math.floor(rnd() * METRICS.length)];
    let four = distinct(4, PLAYER_SEASONS, []);
    for (let tries = 0; tries < 10; tries++) {
      const vals = four.map(m.get).sort((a, b) => b - a);
      if (vals[0] - vals[1] >= 0.8) break;
      four = distinct(4, PLAYER_SEASONS, []);
    }
    const best = [...four].sort((a, b) => m.get(b) - m.get(a))[0];
    return {
      index,
      kind,
      prompt: `Which season had ${m.label}?`,
      options: four.map((x) => opt(x)),
      answerId: best.playerId,
      answerName: best.name,
      statLine: four
        .sort((a, b) => m.get(b) - m.get(a))
        .map((x) => `${x.name.split(' ').slice(-1)[0]} ${m.fmt(m.get(x))}`)
        .join(' · '),
    };
  });
}

/** Points for a solved round: 100 base + up to 60 speed bonus + up to 40 efficiency bonus. */
export function scoreRound(kind: DuelRound['kind'], timeLeftMs: number, hintsUsed: number, wrong: number): number {
  const speed = Math.round(60 * Math.max(0, timeLeftMs) / ROUND_MS);
  const eff = kind === 'pie' ? Math.max(0, 40 - 15 * hintsUsed - 5 * wrong) : Math.max(0, 40 - 20 * wrong);
  return 100 + speed + eff;
}
