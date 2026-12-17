import { useMemo, useRef, useState } from 'react';
import { PLAYERS, seasonStartYear, type PlayerEntry } from '../data/players';

interface Props {
  onGuess: (playerId: string) => void;
  disabled?: boolean;
  exclude?: string[];
  placeholder?: string;
  cooldownMs?: number; // shows a cooldown bar when > 0
}

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function yearsLabel(p: PlayerEntry) {
  const ys = p.seasons.map((s) => seasonStartYear(s.season));
  const lo = Math.min(...ys), hi = Math.max(...ys);
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}

/** Autocomplete player search. Arrow keys + Enter, or tap a row. */
export default function PlayerSearch({ onGuess, disabled, exclude = [], placeholder = 'Type a player name…', cooldownMs = 0 }: Props) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const f = fold(q.trim());
    if (!f) return [];
    return PLAYERS.filter((p) => !exclude.includes(p.playerId))
      .map((p) => {
        const n = fold(p.name);
        const score = n.startsWith(f) ? 0 : n.split(' ').some((w) => w.startsWith(f)) ? 1 : n.includes(f) ? 2 : 9;
        return { p, score };
      })
      .filter((x) => x.score < 9)
      .sort((a, b) => a.score - b.score || a.p.name.localeCompare(b.p.name))
      .slice(0, 7)
      .map((x) => x.p);
  }, [q, exclude]);

  const choose = (p: PlayerEntry) => {
    if (disabled) return;
    onGuess(p.playerId);
    setQ('');
    setOpen(false);
    setHi(0);
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        id="player-search"
        value={q}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        placeholder={disabled && cooldownMs > 0 ? 'Cooldown…' : placeholder}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setHi(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHi((h) => Math.min(h + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHi((h) => Math.max(h - 1, 0));
          } else if (e.key === 'Enter' && results[hi]) {
            e.preventDefault();
            choose(results[hi]);
          } else if (e.key === 'Escape') setOpen(false);
        }}
        className="h-13 w-full rounded-xl border border-white/10 bg-[#0f1a2e] px-4 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30 disabled:opacity-50"
        aria-autocomplete="list"
        aria-expanded={open && results.length > 0}
      />
      {cooldownMs > 0 && (
        <div className="absolute inset-x-2 bottom-1 h-1 overflow-hidden rounded-full bg-white/5">
          <div key={cooldownMs} className="h-full origin-left animate-[shrink_linear_forwards] bg-red-500" style={{ animationDuration: `${cooldownMs}ms` }} />
        </div>
      )}
      {open && results.length > 0 && !disabled && (
        <ul role="listbox" className="absolute z-30 mt-2 max-h-80 w-full overflow-auto rounded-xl border border-white/10 bg-[#101b30] p-1 shadow-2xl shadow-black/50">
          {results.map((p, i) => (
            <li key={p.playerId} role="option" aria-selected={i === hi}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(p)}
                onMouseEnter={() => setHi(i)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left ${i === hi ? 'bg-orange-500/15' : ''}`}
              >
                <span className="font-medium text-white">{p.name}</span>
                <span className="text-xs text-slate-400">
                  {p.teams.join(' / ')} · {yearsLabel(p)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
