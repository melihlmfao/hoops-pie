import type { DuelPeerState, RoomTransport } from '../../types';

/**
 * Same-browser transport (two tabs / windows). Uses BroadcastChannel, falls
 * back to the `storage` event. Each peer re-announces its absolute state on a
 * heartbeat; peers silent for 8 s are dropped.
 */
export function createBroadcastTransport(code: string, selfId: string): RoomTransport {
  const name = `nbapie-duel-${code}`;
  const peers = new Map<string, { state: DuelPeerState; seen: number }>();
  const listeners = new Set<(p: DuelPeerState[]) => void>();
  let mine: DuelPeerState | null = null;
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(name);
  } catch {
    channel = null;
  }

  const emit = () => {
    const list = [...peers.values()].map((p) => p.state);
    listeners.forEach((l) => l(list));
  };

  const receive = (msg: unknown) => {
    const m = msg as { t?: string; s?: DuelPeerState; id?: string };
    if (!m || typeof m !== 'object') return;
    if (m.t === 'state' && m.s && m.s.clientId && m.s.clientId !== selfId) {
      peers.set(m.s.clientId, { state: m.s, seen: Date.now() });
      emit();
    } else if (m.t === 'bye' && m.id) {
      peers.delete(m.id);
      emit();
    } else if (m.t === 'hello' && mine) {
      post({ t: 'state', s: mine });
    }
  };

  const storageKey = `${name}-bus`;
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey && e.newValue) {
      try {
        receive(JSON.parse(e.newValue));
      } catch {
        /* ignore */
      }
    }
  };

  const post = (msg: object) => {
    if (channel) channel.postMessage(msg);
    else {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ ...msg, n: Math.random() }));
      } catch {
        /* no transport available */
      }
    }
  };

  if (channel) channel.onmessage = (e) => receive(e.data);
  else window.addEventListener('storage', onStorage);

  const beat = setInterval(() => {
    if (mine) post({ t: 'state', s: { ...mine, ts: Date.now() } });
    const now = Date.now();
    let changed = false;
    for (const [id, p] of peers) if (now - p.seen > 8000) (peers.delete(id), (changed = true));
    if (changed) emit();
  }, 2000);

  const onUnload = () => post({ t: 'bye', id: selfId });
  window.addEventListener('pagehide', onUnload);

  post({ t: 'hello' });

  return {
    kind: 'broadcast',
    publish(state) {
      mine = state;
      post({ t: 'state', s: state });
    },
    onPeers(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    close() {
      post({ t: 'bye', id: selfId });
      clearInterval(beat);
      window.removeEventListener('pagehide', onUnload);
      window.removeEventListener('storage', onStorage);
      channel?.close();
      listeners.clear();
    },
  };
}
