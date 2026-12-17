import { useEffect, useMemo, useState } from 'react';
import type { PieSlice } from '../types';

interface Props {
  slices: PieSlice[];
  centerLabel: string;
  size?: number;
  revealKey?: string; // changing it replays the intro animation
}

const TAU = Math.PI * 2;

function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p = (r: number, a: number) => [cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2)];
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z`;
}

/** Interactive donut chart: hover or tap a slice to read its share. */
export default function PieChart({ slices, centerLabel, size = 300, revealKey }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setActive(null);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setProgress(1);
      return;
    }
    setProgress(0);
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      setProgress(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [revealKey]);

  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const arcs = useMemo(() => {
    let a = 0;
    return slices.map((s) => {
      const span = (s.value / total) * TAU;
      const out = { a0: a, a1: a + span, mid: a + span / 2 };
      a += span;
      return out;
    });
  }, [slices, total]);

  const c = size / 2;
  const r1 = size * 0.46;
  const r0 = size * 0.29;
  const shown = active ?? slices.findIndex((s) => s.mystery);
  const focus = shown >= 0 ? slices[shown] : null;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-8">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[300px] select-none drop-shadow-[0_10px_30px_rgba(249,115,22,0.15)]"
        role="img"
        aria-label={slices.map((s) => `${s.label} ${s.value}%`).join(', ')}
        onMouseLeave={() => setActive(null)}
      >
        <circle cx={c} cy={c} r={(r0 + r1) / 2} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth={r1 - r0} />
        {arcs.map((arc, i) => {
          const a1 = arc.a0 + (arc.a1 - arc.a0) * progress;
          if (a1 - arc.a0 < 0.001) return null;
          const isActive = active === i;
          const off = isActive ? 7 : 0;
          const dx = off * Math.cos(arc.mid - Math.PI / 2);
          const dy = off * Math.sin(arc.mid - Math.PI / 2);
          return (
            <path
              key={i}
              d={arcPath(c, c, r0, r1, arc.a0, Math.min(a1, arc.a0 + TAU - 0.0001))}
              fill={slices[i].color}
              stroke="#0b1220"
              strokeWidth={2}
              transform={`translate(${dx},${dy})`}
              opacity={active === null || isActive ? 1 : 0.45}
              className="cursor-pointer transition-[opacity,transform] duration-150"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(active === i ? null : i)}
            >
              <title>{`${slices[i].label}: ${slices[i].value}%`}</title>
            </path>
          );
        })}
        {/* percentage labels on big slices */}
        {progress > 0.95 &&
          arcs.map((arc, i) =>
            slices[i].value >= 8 ? (
              <text
                key={`t${i}`}
                x={c + ((r0 + r1) / 2) * Math.cos(arc.mid - Math.PI / 2)}
                y={c + ((r0 + r1) / 2) * Math.sin(arc.mid - Math.PI / 2)}
                textAnchor="middle"
                dominantBaseline="central"
                className="pointer-events-none fill-[#0b1220] text-[13px] font-bold"
              >
                {Math.round(slices[i].value)}%
              </text>
            ) : null,
          )}
        <text x={c} y={c - 12} textAnchor="middle" className="fill-white font-display text-[30px] font-bold">
          {focus ? `${focus.value.toFixed(1)}%` : '?'}
        </text>
        <text x={c} y={c + 14} textAnchor="middle" className="fill-slate-400 text-[12px]">
          {focus ? focus.label : 'tap a slice'}
        </text>
        <text x={c} y={c + 30} textAnchor="middle" className="fill-slate-500 text-[10px]">
          {centerLabel}
        </text>
      </svg>

      <ul className="grid w-full max-w-xs gap-1.5">
        {slices.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onClick={() => setActive(active === i ? null : i)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition ${
                active === i ? 'bg-white/10' : 'bg-white/[0.03] hover:bg-white/[0.07]'
              } ${s.mystery ? 'ring-1 ring-orange-500/70' : ''}`}
            >
              <span className="h-3.5 w-3.5 shrink-0 rounded-sm" style={{ background: s.color }} />
              <span className="flex-1">
                <span className="block text-sm font-medium text-slate-100">{s.label}</span>
                {active === i && s.detail && <span className="block text-xs text-slate-400">{s.detail}</span>}
              </span>
              <span className="font-display text-sm font-semibold tabular-nums text-white">{s.value.toFixed(1)}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
