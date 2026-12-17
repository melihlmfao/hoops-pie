import { useState } from 'react';
import { copyText } from '../lib/storage';

export default function ShareButton({ text, label = 'Share Result', className = '' }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  return (
    <div className={`grid gap-2 ${className}`}>
      <button
        type="button"
        onClick={async () => {
          const ok = await copyText(text);
          setState(ok ? 'ok' : 'fail');
          setTimeout(() => setState('idle'), 2200);
        }}
        className="min-h-12 rounded-xl bg-orange-500 px-5 font-display font-bold text-[#0b1220] transition hover:bg-orange-400 active:scale-[0.98]"
      >
        {state === 'ok' ? 'Copied to clipboard ✓' : label}
      </button>
      {state === 'fail' && (
        <textarea readOnly value={text} rows={5} className="w-full rounded-lg bg-black/30 p-2 font-mono text-xs text-slate-200" onFocus={(e) => e.target.select()} />
      )}
    </div>
  );
}
