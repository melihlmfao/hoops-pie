import type { DuelPeerState, RoomTransport } from '../../types';

/**
 * Cross-device transport for the hosted artifact: the platform's `room`
 * capability. Every player keeps its absolute DuelPeerState in its presence
 * inside a named room (`duel-<code>`), so late joiners get it immediately.
 * Resolves null when the page is not running inside a Claude artifact.
 */

interface Peer {
  sameTab: boolean;
  presence: Readonly<Record<string, unknown>>;
}
interface NamedRoom {
  presence(patch: Record<string, unknown>): Promise<void>;
  onPeers(fn: (c: { peers: readonly Peer[] }) => void, onError?: (e: { code: string }) => void): () => void;
  peers(): readonly Peer[];
  leave(): Promise<void>;
}
interface RoomApi {
  join(name: string): Promise<NamedRoom>;
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

export async function createClaudeRoomTransport(code: string, selfId: string, timeoutMs = 8000): Promise<RoomTransport | null> {
  const claude = (globalThis as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!claude?.use) return null;
  try {
    const room = (await withTimeout(claude.use('room') as Promise<RoomApi | null>, timeoutMs)) as RoomApi | null;
    if (!room) return null;
    const named = await withTimeout(room.join(`duel-${code}`), timeoutMs);
    if (!named) return null;

    const listeners = new Set<(p: DuelPeerState[]) => void>();
    let last: DuelPeerState[] = [];
    const read = (peers: readonly Peer[]) =>
      peers
        .filter((p) => !p.sameTab)
        .map((p) => p.presence?.s as DuelPeerState | undefined)
        .filter((s): s is DuelPeerState => !!s && typeof s === 'object' && typeof s.clientId === 'string' && s.clientId !== selfId);

    const unsub = named.onPeers(
      (c) => {
        last = read(c.peers);
        listeners.forEach((l) => l(last));
      },
      () => {
        last = [];
        listeners.forEach((l) => l(last));
      },
    );

    return {
      kind: 'claude-room',
      publish(state) {
        named.presence({ s: state as unknown as Record<string, unknown> }).catch(() => {});
      },
      onPeers(cb) {
        listeners.add(cb);
        cb(last);
        return () => listeners.delete(cb);
      },
      close() {
        unsub();
        named.leave().catch(() => {});
        listeners.clear();
      },
    };
  } catch {
    return null;
  }
}
