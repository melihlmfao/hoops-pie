# Hoop Pie — NBA Daily Pie + 1v1 Duel

React + TypeScript + Tailwind (v4) + Vite. No login: open and play.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static files in dist/
```

## Architecture

```
src/
  types/index.ts              PlayerSeason, Puzzle, Hint, GuessFeedback, DuelRound, DuelPeerState, RoomTransport
  data/
    players.ts                ~90 player-seasons (PPG/RPG/APG, shooting %, scoring breakdown)
    teams.ts                  team table + conference
    salaries.ts               "Salary Cap Slice" payroll sheets
    puzzles.ts                puzzle builders (Scoring Diet / Shot Mix / Salary), daily seed selector, hints, guess comparison
    duelRounds.ts             deterministic 5-round match builder + scoring formula
  lib/                        seeded RNG + local date key, localStorage/clipboard helpers, share-text builders
  services/realtime/
    index.ts                  composite transport (merges layers by clientId)
    broadcast.ts              BroadcastChannel / storage-event layer (two tabs, same browser)
    claudeRoom.ts             hosted-artifact `room` capability layer (cross-device)
  hooks/
    useDailyGame.ts           daily/practice state, 6 guesses, hint unlocks, stats & streak in localStorage
    useDuel.ts                room lifecycle, host-driven round sync, timer, cooldown, bot, rematch
  components/                 PieChart (SVG donut), PlayerSearch (autocomplete), HintCards, GuessHistory,
                              ResultModal, ShareButton, duel/{Lobby, Scoreboard, RoundView, Summary}
  modes/                      DailyPie.tsx, Duel.tsx
```

### Daily selection
`dailyPuzzle(dateKey)` uses days since 2026-01-01 and fixed-seed shuffles, so everyone gets the same puzzle on the same local date. Weekly rotation: 5× Scoring Diet, 1× Shot Mix, 1× Salary Cap Slice.

### 1v1 sync model
Every player broadcasts its **absolute** state (`DuelPeerState`: phase, match, round, score, results).
Rounds are built deterministically from `roomCode + matchNumber`, so no puzzle data travels over the wire.
The host advances rounds when both players have a result (or the timer + 5 s grace passes); the guest follows the host's `match/round/phase`.

To use Supabase Realtime / Firebase / Socket.io, implement `RoomTransport` (`publish(state)` + `onPeers(cb)`) and add it to the `layers` array in `services/realtime/index.ts`.

### Scoring (duel)
Correct = 100 + speed bonus (up to 60, linear on time left of 30 s) + efficiency bonus (up to 40; −15 per hint, −5/−20 per miss). Wrong guess = 2.5 s cooldown.

### Data accuracy
Season averages follow published lines (rounded). Point-source shares, the derived shot mix and payroll slices are estimates — replace the `sc` arrays in `players.ts` and the sheets in `salaries.ts` with official tracking/payroll data.

Set `VITE_PUBLIC_URL` (see `.env.production`) to the deployed URL so invite links point to it.
