import type { DuelPeerState, RoomTransport, TransportKind } from '../../types';
import { createBroadcastTransport } from './broadcast';
import { createClaudeRoomTransport } from './claudeRoom';

/**
 * Composite transport: same-browser tabs are always reachable through
 * BroadcastChannel; when the page runs as a hosted artifact the `room`
 * capability is added for cross-device play. Peer states from both layers are
 * merged by clientId (newest wins).
 *
 * To swap in Supabase Realtime / Firebase / Socket.io, implement RoomTransport
 * (publish absolute state + onPeers) and add it to `layers` below.
 */
export function connectRoom(
  code: string,
  selfId: string,
  onKind: (k: TransportKind[]) => void,
): RoomTransport {
  const layers: RoomTransport[] = [createBroadcastTransport(code, selfId)];
  const byLayer = new Map<RoomTransport, DuelPeerState[]>();
  const listeners = new Set<(p: DuelPeerState[]) => void>();
  let mine: DuelPeerState | null = null;
  let closed = false;

  const merged = () => {
    const m = new Map<string, DuelPeerState>();
    for (const list of byLayer.values())
      for (const s of list) {
        const prev = m.get(s.clientId);
        if (!prev || (s.ts ?? 0) >= (prev.ts ?? 0)) m.set(s.clientId, s);
      }
    return [...m.values()];
  };
  const attach = (t: RoomTransport) => {
    t.onPeers((p) => {
      byLayer.set(t, p);
      const all = merged();
      listeners.forEach((l) => l(all));
    });
    if (mine) t.publish(mine);
    onKind(layers.map((l) => l.kind));
  };
  attach(layers[0]);

  createClaudeRoomTransport(code, selfId).then((t) => {
    if (!t) return;
    if (closed) return t.close();
    layers.push(t);
    attach(t);
  });

  return {
    kind: 'broadcast',
    publish(state) {
      mine = state;
      layers.forEach((l) => l.publish(state));
    },
    onPeers(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    close() {
      closed = true;
      layers.forEach((l) => l.close());
      listeners.clear();
    },
  };
}
