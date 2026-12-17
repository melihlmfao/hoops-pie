import { useState } from 'react';
import { isValidCode } from '../../hooks/useDuel';

interface Props {
  nick: string;
  setNick: (n: string) => void;
  onCreate: () => void;
  onJoin: (code: string) => boolean;
  onBot: () => void;
  onSolo: () => void;
}

export default function Lobby({ nick, setNick, onCreate, onJoin, onBot, onSolo }: Props) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 pb-16 pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section className="grid content-start gap-4">
        <h1 className="font-display text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl">
          1v1. Five rounds.
          <br />
          <span className="text-orange-500">Thirty seconds each.</span>
        </h1>
        <p className="max-w-md text-[16px] text-slate-400">
          Read the pie, name the player, beat your friend to it. Faster answers and fewer hints earn bonus points. Wrong guesses cost a 2.5-second cooldown.
        </p>
        <div className="grid gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-slate-300">
          <div className="flex justify-between"><span>Correct answer</span><b className="text-white">100</b></div>
          <div className="flex justify-between"><span>Speed bonus</span><b className="text-white">up to +60</b></div>
          <div className="flex justify-between"><span>Efficiency bonus (no hints, no misses)</span><b className="text-white">up to +40</b></div>
        </div>
        <label className="grid gap-1.5 text-sm text-slate-400" htmlFor="nick">
          Your nickname
          <input
            id="nick"
            value={nick}
            maxLength={16}
            onChange={(e) => setNick(e.target.value)}
            className="h-12 rounded-xl border border-white/10 bg-[#0f1a2e] px-4 text-base text-white outline-none focus:border-orange-500"
          />
        </label>
      </section>

      <section className="grid content-start gap-3">
        <button type="button" onClick={onCreate} className="min-h-16 rounded-2xl bg-orange-500 px-5 text-left font-display text-xl font-extrabold text-[#0b1220] transition hover:bg-orange-400 active:scale-[0.99]">
          Create 1v1 Room
          <span className="block font-sans text-sm font-medium text-[#3a1a00]">Get a code and an invite link for a friend</span>
        </button>

        <form
          className="grid gap-2 rounded-2xl border border-white/[0.08] bg-[#0f1a2e] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = onJoin(code);
            setErr(ok ? '' : 'Codes are 4–8 letters or digits, e.g. k7p2x');
          }}
        >
          <label htmlFor="join-code" className="text-sm font-semibold text-slate-300">Join with a code or link</label>
          <div className="flex gap-2">
            <input
              id="join-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toLowerCase())}
              placeholder="k7p2x"
              className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 font-mono text-base tracking-widest text-white outline-none focus:border-orange-500"
            />
            <button type="submit" disabled={!isValidCode(code.replace(/^.*#room-/, ''))} className="h-12 rounded-xl bg-white px-5 font-display font-bold text-[#0b1220] disabled:opacity-40">
              Join
            </button>
          </div>
          {err && <div className="text-sm text-red-400">{err}</div>}
        </form>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onBot} className="min-h-20 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left hover:bg-white/[0.06]">
            <div className="font-display text-lg font-bold text-white">Play vs Bot</div>
            <div className="text-sm text-slate-400">RoboHooper is quick, not perfect</div>
          </button>
          <button type="button" onClick={onSolo} className="min-h-20 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left hover:bg-white/[0.06]">
            <div className="font-display text-lg font-bold text-white">Solo Time Trial</div>
            <div className="text-sm text-slate-400">Five rounds, chase your best score</div>
          </button>
        </div>
      </section>
    </div>
  );
}
