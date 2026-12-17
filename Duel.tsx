import { useEffect, useRef } from 'react';
import { useDuel, inviteLink } from '../hooks/useDuel';
import Lobby from '../components/duel/Lobby';
import Scoreboard from '../components/duel/Scoreboard';
import RoundView from '../components/duel/RoundView';
import Summary from '../components/duel/Summary';
import ShareButton from '../components/ShareButton';

export default function Duel({ joinCode, onJoined }: { joinCode: string | null; onJoined: () => void }) {
  const d = useDuel();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (joinCode && handled.current !== joinCode) {
      handled.current = joinCode;
      d.joinRoom(joinCode);
      onJoined();
    }
  }, [joinCode, d, onJoined]);

  if (!d.session) {
    return <Lobby nick={d.nick} setNick={d.setNick} onCreate={d.createRoom} onJoin={d.joinRoom} onBot={() => d.playOffline('bot')} onSolo={() => d.playOffline('solo')} />;
  }

  const { session, me, opponent } = d;
  const waiting = me.phase === 'lobby' || me.phase === 'ready';
  const link = inviteLink(session.code);
  const crossDevice = d.layers.includes('claude-room');

  if (session.mode === 'online' && waiting) {
    const isHost = session.role === 'host';
    return (
      <div className="mx-auto grid w-full max-w-3xl gap-5 px-4 pb-16 pt-8">
        <div className="flex items-center justify-between gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${opponent ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>
            {opponent ? '● Ready / In Match' : '○ Waiting for opponent'}
          </span>
          <button type="button" onClick={d.leave} className="min-h-11 rounded-lg px-3 text-sm text-slate-400 hover:bg-white/5">Leave</button>
        </div>
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a2742] to-[#0c1528] p-6 text-center">
          <div className="text-sm text-slate-400">Room code</div>
          <div className="font-display text-6xl font-extrabold tracking-[0.15em] text-orange-500">{session.code}</div>
          <div className="mx-auto mt-4 max-w-md break-all rounded-lg bg-black/30 px-3 py-2 font-mono text-xs text-slate-300">{link}</div>
          <div className="mx-auto mt-3 max-w-xs">
            <ShareButton text={link} label="Copy Invite Link" />
          </div>
        </div>

        <div className="grid gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">{me.nick} <span className="text-orange-400">(you, {isHost ? 'host' : 'guest'})</span></span>
            <span className="text-emerald-400">ready</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-300">{opponent ? opponent.nick : 'Opponent'}</span>
            <span className={opponent ? 'text-emerald-400' : 'text-slate-500'}>{opponent ? 'connected' : 'not here yet'}</span>
          </div>
        </div>

        {isHost ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={!opponent}
              onClick={d.startMatch}
              className="min-h-14 rounded-2xl bg-orange-500 font-display text-lg font-extrabold text-[#0b1220] hover:bg-orange-400 disabled:opacity-40"
            >
              {opponent ? 'Start match' : 'Waiting for a friend…'}
            </button>
            <button type="button" onClick={() => d.playOffline('bot')} className="min-h-14 rounded-2xl border border-white/15 font-display font-semibold text-white hover:bg-white/5">
              Nobody coming? Play vs Bot
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/[0.03] p-4 text-center text-slate-300">{opponent ? 'Waiting for the host to start…' : 'Looking for the host… make sure the room is open.'}</div>
        )}

        <p className="text-xs leading-relaxed text-slate-500">
          Connection: {crossDevice ? 'live room (works across devices for people who can open this page)' : 'same-browser tabs'}
          {!crossDevice && ' — open the invite link in a second tab to test locally. Cross-device play turns on when the page runs as a hosted artifact, or plug in Supabase/Firebase via the RoomTransport interface.'}
        </p>
      </div>
    );
  }

  const round = d.round;
  const myResult = me.results.find((r) => r.round === me.round);
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 px-4 pb-16 pt-5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">
          {session.mode === 'online' ? `Room ${session.code}` : session.mode === 'bot' ? 'vs Bot' : 'Solo Time Trial'}
        </span>
        <button type="button" onClick={d.leave} className="min-h-11 rounded-lg px-3 text-slate-400 hover:bg-white/5">Leave</button>
      </div>
      <Scoreboard me={me} opp={opponent} round={me.round} now={d.now} />
      {me.phase === 'finished' ? (
        <Summary me={me} opp={opponent} rounds={d.rounds} isHost={session.role === 'host'} onRematch={d.rematch} onLeave={d.leave} />
      ) : round ? (
        <RoundView
          round={round}
          playing={me.phase === 'playing'}
          timeLeft={d.timeLeft}
          cooldownLeft={d.cooldownLeft}
          hintsUsed={d.local.hintsUsed}
          eliminated={d.local.eliminated}
          result={myResult}
          onGuess={d.guess}
          onHint={d.useHint}
        />
      ) : null}
    </div>
  );
}
