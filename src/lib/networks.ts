import networksJson from '../../shared/networks.json';
import type { NetworkInfo, NetworkKey } from './types';

export const NETWORKS = networksJson as NetworkInfo[];
export const NETWORK_KEYS = NETWORKS.map((n) => n.key) as NetworkKey[];

export function getNetwork(key: NetworkKey): NetworkInfo {
  return NETWORKS.find((n) => n.key === key) ?? NETWORKS[0];
}

export function isNetworkKey(value: unknown): value is NetworkKey {
  return typeof value === 'string' && NETWORKS.some((n) => n.key === value);
}

export function networkFromChain(chain: string | null | undefined): NetworkKey | null {
  if (!chain) return null;
  return NETWORKS.find((n) => n.chain === chain)?.key ?? null;
}

export function explorerTxUrl(network: NetworkKey, hash: string): string {
  return `${getNetwork(network).explorer}/transactions/${hash}`;
}

export function explorerAccountUrl(network: NetworkKey, address: string): string {
  return `${getNetwork(network).explorer}/accounts/${address}`;
}
