import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DuelPeerState, RoomTransport, RoundResult, TransportKind } from '../types';
import { buildMatch, COOLDOWN_MS, ROUND_MS, ROUNDS, scoreRound } from '../data/duelRounds';
import { connectRoom } from '../services/realtime';
import { load, save } from '../lib/storage';

export type DuelMode = 'online' | 'bot' | 'solo';
export interface DuelSession {
  code: string;
  role: 'host' | 'guest';
  mode: DuelMode;
}
interface LocalRound {
  startedAt: number;
  hintsUsed: number;
  wrong: number;
  cooldownUntil: number;
  eliminated: string[];
}

const HOST_KEY = 'nbapie:hosting';
const NICK_KEY = 'nbapie:nick';
const ADVANCE_DELAY = 2600;

const randomId = () => Math.random().toString(36).slice(2, 10);
export const randomCode = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};
export const isValidCode = (c: string) => /^[a-z0-9]{4,8}$/.test(c);

export function inviteLink(code: string) {
  const base = (import.meta.env.VITE_PUBLIC_URL as string | undefined) || location.href.split('#')[0];
  return `${base}#room-${code}`;
}

const setHash = (h: string | null) => {
  try {
    if (h) location.hash = h;
    else history.replaceState(null, '', location.pathname + location.search);
  } catch {
    /* sandboxed frames may refuse */
  }
};

export function useDuel() {
  const clientId = useMemo(randomId, []);
  const [nick, setNickState] = useState<string>(() => load(NICK_KEY, `Hooper${Math.floor(Math.random() * 900 + 100)}`));
  const [session, setSession] = useState<DuelSession | null>(null);
  const blank = (role: 'host' | 'guest', phase: DuelPeerState['phase']): DuelPeerState => ({
    clientId,
    nick,
    role,
    phase,
    match: 0,
    round: 0,
    score: 0,
    results: [],
    guessing: false,
    lastWrongAt: 0,
    ts: Date.now(),
  });
  const [me, setMe] = useState<DuelPeerState>(() => blank('host', 'lobby'));
  const [peers, setPeers] = useState<DuelPeerState[]>([]);
  const [layers, setLayers] = useState<TransportKind[]>([]);
  const [bot, setBot] = useState<DuelPeerState | null>(null);
  const [local, setLocal] = useState<LocalRound>({ startedAt: 0, hintsUsed: 0, wrong: 0, cooldownUntil: 0, eliminated: [] });
  const [now, setNow] = useState(Date.now());
  const transport = useRef<RoomTransport | null>(null);
  const meRef = useRef(me);
  meRef.current = me;
  const advanceKey = useRef('');
  const botTimers = useRef<number[]>([]);

  const update = useCallback((patch: Partial<DuelPeerState>) => setMe((m) => ({ ...m, ...patch, ts: Date.now() })), []);

  const rounds = useMemo(() => (session ? buildMatch(session.code, me.match) : []), [session, me.match]);
  const round = rounds[me.round];

  // ── opponent selection ──
  const opponent: DuelPeerState | null = useMemo(() => {
    if (!session) return null;
    if (session.mode === 'bot') return bot;
    if (session.mode === 'solo') return null;
    const wanted = session.role === 'host' ? 'guest' : 'host';
    const list = peers.filter((p) => p.role === wanted).sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
    if (session.role === 'host') return list.sort((a, b) => a.clientId.localeCompare(b.clientId))[0] ?? null;
    return list[0] ?? null;
  }, [session, peers, bot]);

  // ── transport lifecycle ──
  useEffect(() => {
    if (!session || session.mode !== 'online') return;
    const t = connectRoom(session.code, clientId, setLayers);
    transport.current = t;
    const off = t.onPeers(setPeers);
    t.publish(meRef.current);
    return () => {
      off();
      t.close();
      transport.current = null;
      setPeers([]);
      setLayers([]);
    };
  }, [session, clientId]);

  useEffect(() => {
    transport.current?.publish(me);
  }, [me]);

  // ticking clock while a round is live
  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [session]);

  // ── round control ──
  const beginRound = useCallback(
    (r: number, extra: Partial<DuelPeerState> = {}) => {
      setLocal({ startedAt: Date.now(), hintsUsed: 0, wrong: 0, cooldownUntil: 0, eliminated: [] });
      update({ phase: 'playing', round: r, guessing: true, ...extra });
    },
    [update],
  );

  const finishRound = useCallback(
    (solved: boolean) => {
      const m = meRef.current;
      if (m.phase !== 'playing' || !round) return;
      if (m.results.some((x) => x.round === m.round)) return;
      const elapsed = Date.now() - local.startedAt;
      const points = solved ? scoreRound(round.kind, ROUND_MS - elapsed, local.hintsUsed, local.wrong) : 0;
      const res: RoundResult = { round: m.round, solved, points, timeMs: Math.min(elapsed, ROUND_MS), hintsUsed: local.hintsUsed, wrong: local.wrong };
      update({ phase: 'round-done', guessing: false, score: m.score + points, results: [...m.results, res] });
    },
    [round, local, update],
  );

  // timeout
  useEffect(() => {
    if (me.phase === 'playing' && local.startedAt && now - local.startedAt >= ROUND_MS) finishRound(false);
  }, [now, me.phase, local.startedAt, finishRound]);

  const startMatch = useCallback(
    (nextMatch?: number) => {
      advanceKey.current = '';
      beginRound(0, { match: nextMatch ?? meRef.current.match, score: 0, results: [], rematch: false });
    },
    [beginRound],
  );

  // host: advance once both players are done (or the opponent timed out / left)
  useEffect(() => {
    if (!session || session.role !== 'host' || me.phase !== 'round-done') return;
    const oppDone =
      session.mode === 'solo' ||
      !opponent ||
      (opponent.match === me.match && opponent.results.some((r) => r.round === me.round)) ||
      now - local.startedAt > ROUND_MS + 5000;
    const key = `${me.match}-${me.round}`;
    if (!oppDone || advanceKey.current === key) return;
    advanceKey.current = key;
    const r = me.round;
    setTimeout(() => {
      if (meRef.current.round !== r || meRef.current.phase !== 'round-done') return;
      if (r + 1 < ROUNDS) beginRound(r + 1);
      else update({ phase: 'finished', guessing: false });
    }, ADVANCE_DELAY);
  }, [session, me.phase, me.round, me.match, opponent, now, local.startedAt, beginRound, update]);

  // guest: follow the host's match / round / phase
  useEffect(() => {
    if (!session || session.role !== 'guest' || !opponent) return;
    const host = opponent;
    const m = meRef.current;
    if (host.match !== m.match) {
      update({ match: host.match, phase: 'ready', round: 0, score: 0, results: [], rematch: false, guessing: false });
      return;
    }
    if (host.phase === 'playing' || host.phase === 'round-done') {
      const already = m.results.some((r) => r.round === host.round);
      if ((m.phase === 'ready' || m.phase === 'lobby' || m.phase === 'finished') && !already) beginRound(host.round);
      else if (host.round > m.round) {
        // host moved on: record a miss for a round we never finished
        const results = m.results.some((r) => r.round === m.round)
          ? m.results
          : [...m.results, { round: m.round, solved: false, points: 0, timeMs: ROUND_MS, hintsUsed: 0, wrong: 0 }];
        setLocal({ startedAt: Date.now(), hintsUsed: 0, wrong: 0, cooldownUntil: 0, eliminated: [] });
        update({ results, phase: 'playing', round: host.round, guessing: true });
      }
    } else if (host.phase === 'finished' && m.phase !== 'finished') {
      update({ phase: 'finished', guessing: false });
    }
  }, [session, opponent, update, beginRound]);

  // ── bot opponent ──
  useEffect(() => {
    if (session?.mode !== 'bot' || !bot) return;
    if (me.phase !== 'playing' || bot.round === me.round && bot.match === me.match && bot.phase !== 'ready') return;
    botTimers.current.forEach(clearTimeout);
    botTimers.current = [];
    const r = me.round;
    const kind = rounds[r]?.kind ?? 'pie';
    const resetting = bot.match !== me.match;
    setBot((b) => b && { ...b, match: me.match, round: r, phase: 'playing', guessing: true, ...(resetting ? { score: 0, results: [] } : {}) });
    const willSolve = Math.random() < (kind === 'pie' ? 0.7 : 0.8);
    const solveAt = 5000 + Math.random() * 19000;
    const wrong = Math.random() < 0.45 ? 1 : 0;
    const hints = kind === 'pie' ? Math.floor(Math.random() * 3) : 0;
    if (wrong) botTimers.current.push(window.setTimeout(() => setBot((b) => b && { ...b, lastWrongAt: Date.now() }), solveAt * 0.5));
    const done = (solved: boolean, t: number) =>
      setBot((b) => {
        if (!b || b.results.some((x) => x.round === r && b.match === me.match)) return b;
        const points = solved ? scoreRound(kind, ROUND_MS - t, hints, wrong) : 0;
        return { ...b, phase: 'round-done', guessing: false, score: b.score + points, results: [...b.results, { round: r, solved, points, timeMs: t, hintsUsed: hints, wrong }] };
      });
    botTimers.current.push(window.setTimeout(() => done(willSolve, willSolve ? solveAt : ROUND_MS), willSolve ? solveAt : ROUND_MS));
  }, [session, me.phase, me.round, me.match, bot, rounds]);

  useEffect(() => () => botTimers.current.forEach(clearTimeout), []);

  // ── public actions ──
  const enter = useCallback(
    (s: DuelSession) => {
      advanceKey.current = '';
      setMe({ ...blank(s.role, s.role === 'guest' ? 'ready' : 'lobby'), nick: meRef.current.nick });
      setSession(s);
      if (s.mode === 'online') setHash(`room-${s.code}`);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clientId],
  );

  const createRoom = useCallback(() => {
    const code = randomCode();
    try {
      sessionStorage.setItem(HOST_KEY, code); // per-tab: a second tab of the same browser joins as guest
    } catch {
      /* ignore */
    }
    enter({ code, role: 'host', mode: 'online' });
  }, [enter]);

  const joinRoom = useCallback(
    (raw: string) => {
      const code = raw.trim().toLowerCase().replace(/^.*#room-/, '');
      if (!isValidCode(code)) return false;
      let hosting: string | null = null;
      try {
        hosting = sessionStorage.getItem(HOST_KEY);
      } catch {
        /* ignore */
      }
      enter({ code, role: hosting === code ? 'host' : 'guest', mode: 'online' });
      return true;
    },
    [enter],
  );

  const playOffline = useCallback(
    (mode: 'bot' | 'solo') => {
      const code = randomCode();
      setSession({ code, role: 'host', mode });
      setBot(
        mode === 'bot'
          ? { clientId: 'bot', nick: 'RoboHooper', role: 'guest', phase: 'ready', match: 0, round: -1, score: 0, results: [], guessing: false, lastWrongAt: 0, ts: Date.now(), bot: true }
          : null,
      );
      setMe({ ...blank('host', 'lobby'), nick: meRef.current.nick });
      advanceKey.current = '';
      setTimeout(() => startMatch(0), 50);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [startMatch, clientId],
  );

  const leave = useCallback(() => {
    botTimers.current.forEach(clearTimeout);
    setSession(null);
    setBot(null);
    setMe({ ...blank('host', 'lobby'), nick: meRef.current.nick });
    setHash(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  const guess = useCallback(
    (playerId: string) => {
      const m = meRef.current;
      if (!round || m.phase !== 'playing' || Date.now() < local.cooldownUntil) return 'blocked' as const;
      if (playerId === round.answerId) {
        finishRound(true);
        return 'correct' as const;
      }
      setLocal((l) => ({ ...l, wrong: l.wrong + 1, cooldownUntil: Date.now() + COOLDOWN_MS, eliminated: [...l.eliminated, playerId] }));
      update({ lastWrongAt: Date.now() });
      return 'wrong' as const;
    },
    [round, local.cooldownUntil, finishRound, update],
  );

  const useHint = useCallback(() => {
    if (meRef.current.phase !== 'playing') return;
    setLocal((l) => ({ ...l, hintsUsed: Math.min(3, l.hintsUsed + 1) }));
  }, []);

  const rematch = useCallback(() => {
    if (!session) return;
    if (session.role === 'host') startMatch(meRef.current.match + 1);
    else update({ rematch: true });
  }, [session, startMatch, update]);

  const setNick = useCallback(
    (n: string) => {
      const v = n.slice(0, 16);
      setNickState(v);
      save(NICK_KEY, v);
      update({ nick: v || 'Player' });
    },
    [update],
  );

  return {
    session,
    me,
    opponent,
    rounds,
    round,
    local,
    now,
    layers,
    nick,
    setNick,
    createRoom,
    joinRoom,
    playOffline,
    leave,
    startMatch: () => startMatch(meRef.current.match),
    guess,
    useHint,
    rematch,
    timeLeft: me.phase === 'playing' ? Math.max(0, ROUND_MS - (now - local.startedAt)) : 0,
    cooldownLeft: Math.max(0, local.cooldownUntil - now),
  };
}
