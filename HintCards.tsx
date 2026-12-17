import type { Hint } from '../types';

interface Props {
  hints: Hint[];
  unlocked: number;
  revealAll?: boolean;
  onReveal?: () => void; // duel mode: pay for a hint
  revealCost?: string;
}

export default function HintCards({ hints, unlocked, revealAll, onReveal, revealCost }: Props) {
  return (
    <div className="grid gap-2">
      {hints.map((h, i) => {
        const open = revealAll || i < unlocked;
        return (
          <div
            key={i}
            className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 transition ${
              open ? 'border-orange-500/30 bg-orange-500/[0.07]' : 'border-white/5 bg-white/[0.02]'
            }`}
          >
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${open ? 'bg-orange-500 text-[#0b1220]' : 'bg-white/5 text-slate-500'}`}>
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] text-slate-400">{h.label}</div>
              {open ? (
                <div className="font-medium text-white">{h.value}</div>
              ) : onReveal && i === unlocked ? (
                <button type="button" onClick={onReveal} className="text-sm font-semibold text-orange-400 hover:text-orange-300">
                  Reveal hint {revealCost && <span className="font-normal text-slate-500">({revealCost})</span>}
                </button>
              ) : (
                <div className="text-sm text-slate-600">{onReveal ? 'Locked' : `Unlocks after miss #${i + 1}`}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
