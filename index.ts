// ───────────────────────── Core data ─────────────────────────

export type Position = 'G' | 'F' | 'C';
export type Conference = 'East' | 'West';

/** Share of a player's total points by source. Values are percentages and sum to ~100. */
export interface ScoringBreakdown {
  threePt: number;
  midRange: number;
  paint: number; // rim + short paint
  freeThrow: number;
}

export interface Draft {
  year: number;
  round: 1 | 2 | 0; // 0 = undrafted
  pick: number; // 0 when undrafted
}

/** One player-season. A player may have several seasons in the data set. */
export interface PlayerSeason {
  id: string; // e.g. "curry-2015-16"
  playerId: string; // e.g. "curry"
  name: string;
  team: string; // abbreviation, e.g. "GSW"
  season: string; // "2015-16"
  position: Position;
  detailedPos: string; // "PG", "SF/PF" …
  conference: Conference;
  jersey: number;
  draft: Draft;
  ppg: number;
  rpg: number;
  apg: number;
  fgPct: number; // 0-100
  threePct: number; // 0-100
  ftPct: number; // 0-100
  scoring: ScoringBreakdown;
  allStar: boolean;
  note?: string; // award / context line shown in the result card
}

export interface TeamInfo {
  abbr: string;
  name: string;
  conference: Conference;
  color: string;
}

/** Team payroll slice. Salaries are in millions USD (approximate). */
export interface SalarySheet {
  id: string;
  team: string;
  season: string;
  cap: number;
  players: { name: string; playerId?: string; salary: number }[];
  /** playerId of the slice the user must identify */
  mysteryPlayerId: string;
}

// ───────────────────────── Puzzles ─────────────────────────

export type PuzzleKind = 'scoring' | 'shotmix' | 'salary';

export interface PieSlice {
  label: string;
  value: number; // percentage
  color: string;
  detail?: string;
  mystery?: boolean;
}

export interface Puzzle {
  id: string;
  kind: PuzzleKind;
  title: string; // "Scoring Diet"
  subtitle: string;
  slices: PieSlice[];
  answer: PlayerSeason; // hidden season (the season shown in the chart)
  centerLabel: string;
}

export interface Hint {
  label: string;
  value: string;
}

export type CompareResult = 'match' | 'close' | 'miss';

export interface GuessFeedback {
  playerId: string;
  name: string;
  team: string;
  correct: boolean;
  position: CompareResult;
  conference: CompareResult;
  team_: CompareResult;
  era: { result: CompareResult; dir: 'up' | 'down' | null; season: string };
  ppg: { result: CompareResult; dir: 'up' | 'down' | null; value: number };
}

export interface DailyState {
  dateKey: string;
  puzzleId: string;
  guesses: GuessFeedback[];
  status: 'playing' | 'won' | 'lost';
}

export interface DailyStats {
  played: number;
  wins: number;
  streak: number;
  maxStreak: number;
  lastWinDate: string | null;
  distribution: number[]; // index 0..5 = solved in 1..6
}

// ───────────────────────── Duel ─────────────────────────

export type DuelRoundKind = 'pie' | 'pick';

export interface PickOption {
  playerId: string;
  name: string;
  sub: string;
}

export interface DuelRound {
  index: number;
  kind: DuelRoundKind;
  prompt: string;
  puzzle?: Puzzle; // for kind = 'pie'
  options?: PickOption[]; // for kind = 'pick'
  answerId: string; // playerId
  answerName: string;
  statLine?: string;
}

export type PeerPhase = 'lobby' | 'ready' | 'playing' | 'round-done' | 'finished';

export interface RoundResult {
  round: number;
  solved: boolean;
  points: number;
  timeMs: number;
  hintsUsed: number;
  wrong: number;
}

/** Absolute state every peer broadcasts about itself (presence-style). */
export interface DuelPeerState {
  clientId: string;
  nick: string;
  role: 'host' | 'guest';
  phase: PeerPhase;
  match: number; // increments on rematch
  round: number; // 0-based round in play
  score: number;
  results: RoundResult[];
  guessing: boolean; // typing / actively guessing
  lastWrongAt: number;
  rematch?: boolean; // guest asks the host for a rematch
  ts: number;
  bot?: boolean;
}

export type TransportKind = 'claude-room' | 'broadcast' | 'local';

export interface RoomTransport {
  kind: TransportKind;
  /** Replace own published state (absolute state, not deltas). */
  publish(state: DuelPeerState): void;
  /** Called with every other peer's latest state. */
  onPeers(cb: (peers: DuelPeerState[]) => void): () => void;
  close(): void;
}
