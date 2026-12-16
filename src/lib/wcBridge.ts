export interface WcSnapshot {
  ready: boolean;
  accounts: string[];
  chain: string;
  hasSession: boolean;
}

export interface WcCommands {
  connect: () => Promise<{ error?: unknown }>;
  disconnect: () => Promise<{ error?: unknown }>;
}

type SnapshotListener = (snapshot: WcSnapshot) => void;

let commands: WcCommands | null = null;
let snapshot: WcSnapshot = { ready: false, accounts: [], chain: 'xrpl:0', hasSession: false };
const snapshotListeners = new Set<SnapshotListener>();

export function registerWcCommands(next: WcCommands | null): void {
  commands = next;
}

export function publishWcSnapshot(next: WcSnapshot): void {
  snapshot = next;
  snapshotListeners.forEach((listener) => listener(snapshot));
}

export function getWcSnapshot(): WcSnapshot {
  return snapshot;
}

export function subscribeWcSnapshot(listener: SnapshotListener): () => void {
  snapshotListeners.add(listener);
  listener(snapshot);
  return () => {
    snapshotListeners.delete(listener);
  };
}

/** Waits until the lazily loaded WalletConnect provider is mounted and ready. */
export async function waitForWcCommands(timeoutMs = 10_000): Promise<WcCommands> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (commands && snapshot.ready) return commands;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  throw new Error('WalletConnect did not finish starting. Check your connection and try again.');
}
