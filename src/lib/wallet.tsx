import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getJoey, isUserRejection, waitForJoey, type Joey } from '@joeywallet/wallet-sdk';
import type { Config } from '@joey-wallet/wc-client';
import { WARLORD_THRESHOLD, XRPL_MAINNET } from './constants';
import { fetchAriesBalance } from './xrpl';
import {
  getWcSnapshot,
  subscribeWcSnapshot,
  waitForWcCommands,
  type WcSnapshot,
} from './wcBridge';

const WalletConnectRoot = lazy(() => import('./WalletConnectBridge'));

const WC_USED_KEY = 'armory-wc-used';

export type ConnectionMethod = 'joey' | 'walletconnect';
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';
export type BalanceStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ActiveConnection {
  method: ConnectionMethod;
  address: string;
  chain: string;
}

interface BalanceState {
  status: BalanceStatus;
  value: number | null;
  error: string | null;
}

interface WalletContextValue {
  status: ConnectionStatus;
  method: ConnectionMethod | null;
  address: string | null;
  chain: string | null;
  networkName: string;
  onMainnet: boolean;
  balance: number | null;
  balanceStatus: BalanceStatus;
  balanceError: string | null;
  joeyAvailable: boolean;
  wcEnabled: boolean;
  wcConnecting: boolean;
  modalOpen: boolean;
  error: string | null;
  isVerifiedWarlord: boolean;
  isDemoWarlord: boolean;
  isWarlord: boolean;
  progress: number;
  openModal: () => void;
  closeModal: () => void;
  connectExtension: () => Promise<void>;
  connectWalletConnect: () => Promise<void>;
  disconnect: () => Promise<void>;
  refreshBalance: () => void;
  setDemoWarlord: (on: boolean) => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function networkNameForChain(chain: string | null): string {
  if (chain === 'xrpl:0') return 'Mainnet';
  if (chain === 'xrpl:1') return 'Testnet';
  if (chain === 'xrpl:2') return 'Devnet';
  return chain || 'Unknown network';
}

function parseWcAccount(account: string | undefined): string | null {
  if (!account) return null;
  const parts = account.split(':');
  const address = parts[parts.length - 1]?.trim();
  return address ? address : null;
}

function describeError(error: unknown, fallback: string): string {
  if (error === null || error === undefined) return fallback;
  if (typeof error === 'string') return error;
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object') {
    const record = error as { message?: unknown; data?: { message?: unknown }; code?: unknown };
    if (typeof record.message === 'string' && record.message) return record.message;
    if (typeof record.data?.message === 'string' && record.data.message) return record.data.message;
    if (record.code !== undefined) return `${fallback} (code ${String(record.code)})`;
  }
  return fallback;
}

function joeyErrorMessage(error: unknown): string {
  if (isUserRejection(error)) return 'The connection request was declined in Joey. Try again when you are ready.';
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  if (code === 4900) {
    return 'Joey Wallet extension was not found. Install Joey for desktop, or pair with WalletConnect.';
  }
  if (code === 4901) return 'Joey is on a different XRPL network. Switch Joey to Mainnet and try again.';
  if (code === -32005) return 'Joey is rate limiting requests. Wait a moment and try again.';
  return describeError(error, 'Joey could not complete the connection. Open Joey and try again.');
}

function wcErrorMessage(error: unknown): string {
  const raw = describeError(error, 'WalletConnect could not complete the pairing. Try again.').toLowerCase();
  if (raw.includes('reject') || raw.includes('declin') || raw.includes('denied') || raw.includes('cancel')) {
    return 'The WalletConnect request was declined or closed. Try again when you are ready.';
  }
  if (raw.includes('project id') || raw.includes('projectid')) {
    return 'WalletConnect needs a valid Reown Project ID in VITE_WALLETCONNECT_PROJECT_ID.';
  }
  return describeError(error, 'WalletConnect could not complete the pairing. Try again.');
}

async function resolveJoeyChain(joey: Joey, fallback: string | null): Promise<string | null> {
  try {
    const network = await joey.getNetwork();
    return network.chain;
  } catch {
    return joey.chain ?? fallback;
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const projectId = String(import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? '').trim();
  const wcEnabled = projectId.length > 0;

  const [joeyAvailable, setJoeyAvailable] = useState(false);
  const [joeyConn, setJoeyConn] = useState<ActiveConnection | null>(null);
  const joeyRef = useRef<Joey | null>(null);
  const [connectingMethod, setConnectingMethod] = useState<ConnectionMethod | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [demoWarlord, setDemoWarlordState] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [balanceState, setBalanceState] = useState<BalanceState>({
    status: 'idle',
    value: null,
    error: null,
  });

  const [wcMounted, setWcMounted] = useState<boolean>(() => {
    if (!wcEnabled || typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(WC_USED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [wcSnap, setWcSnap] = useState<WcSnapshot>(() => getWcSnapshot());

  useEffect(() => subscribeWcSnapshot(setWcSnap), []);

  const wcAccount = wcSnap.ready ? parseWcAccount(wcSnap.accounts[0]) : null;
  const wcConn: ActiveConnection | null = wcAccount
    ? {
        method: 'walletconnect',
        address: wcAccount,
        chain: wcSnap.chain || 'xrpl:0',
      }
    : null;

  const active: ActiveConnection | null = joeyConn ?? wcConn;
  const activeKey = active ? `${active.method}:${active.address}:${active.chain}` : '';

  const status: ConnectionStatus = active ? 'connected' : connectingMethod ? 'connecting' : 'disconnected';
  const method = active?.method ?? null;
  const address = active?.address ?? null;
  const chain = active?.chain ?? null;
  const onMainnet = chain === XRPL_MAINNET;
  const wcConnecting = connectingMethod === 'walletconnect';

  // Detect the Joey extension, attach listeners, and silently restore an earlier grant.
  useEffect(() => {
    let cancelled = false;
    const unsubscribers: (() => void)[] = [];

    const boot = async () => {
      let joey = getJoey();
      if (!joey) {
        joey = await waitForJoey({ timeoutMs: 900 }).catch(() => null);
      }
      if (!joey || cancelled) return;

      joeyRef.current = joey;
      setJoeyAvailable(true);

      const applyAccounts = async (accounts: string[]) => {
        if (cancelled) return;
        const first = accounts[0];
        if (!first) {
          setJoeyConn(null);
          return;
        }
        const nextChain = await resolveJoeyChain(joey, null);
        if (cancelled) return;
        setJoeyConn({ method: 'joey', address: first, chain: nextChain ?? 'xrpl:0' });
      };

      unsubscribers.push(
        joey.on('accountsChanged', (accounts) => {
          void applyAccounts(accounts.map((account) => account.address));
        }),
      );
      unsubscribers.push(
        joey.on('disconnect', () => {
          if (!cancelled) setJoeyConn(null);
        }),
      );
      unsubscribers.push(
        joey.on('networkChanged', (network) => {
          if (cancelled) return;
          setJoeyConn((current) => {
            if (!current || current.method !== 'joey') return current;
            const nextChain = network?.chain ?? current.chain;
            return nextChain === current.chain ? current : { ...current, chain: nextChain };
          });
        }),
      );

      try {
        const result = await joey.connect({ silent: true });
        await applyAccounts(result.accounts.map((account) => account.address));
      } catch {
        // A silent restore is optional. The user can still connect from the button.
      }
    };

    void boot();
    return () => {
      cancelled = true;
      unsubscribers.forEach((off) => off());
    };
  }, []);

  // Close the connect dialog once any wallet becomes active.
  useEffect(() => {
    if (!activeKey) return;
    setModalOpen(false);
    setConnectingMethod(null);
    setError(null);
  }, [activeKey]);

  // Remember that WalletConnect was used so its session can restore on the next visit.
  useEffect(() => {
    if (!wcEnabled || typeof window === 'undefined') return;
    try {
      if (wcConn) window.localStorage.setItem(WC_USED_KEY, '1');
      else if (wcSnap.ready && !wcSnap.hasSession) window.localStorage.removeItem(WC_USED_KEY);
    } catch {
      // Storage can be blocked in private modes. Session persistence is optional.
    }
  }, [wcConn, wcEnabled, wcSnap.ready, wcSnap.hasSession]);

  // Read the public $ARIES trustline balance for mainnet accounts.
  useEffect(() => {
    let cancelled = false;
    if (!active || active.chain !== XRPL_MAINNET) {
      setBalanceState({ status: 'idle', value: null, error: null });
      return;
    }
    setBalanceState({ status: 'loading', value: null, error: null });
    fetchAriesBalance(active.address)
      .then((result) => {
        if (cancelled) return;
        setBalanceState({ status: 'ready', value: result.balance, error: null });
      })
      .catch((lookupError) => {
        if (cancelled) return;
        setBalanceState({
          status: 'error',
          value: null,
          error: describeError(lookupError, 'The $ARIES balance lookup failed.'),
        });
      });
    return () => {
      cancelled = true;
    };
    // activeKey captures the account, method, and network in one stable string.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, refreshTick]);

  const openModal = useCallback(() => {
    setError(null);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setError(null);
  }, []);

  const connectExtension = useCallback(async () => {
    if (connectingMethod) return;
    setError(null);
    setConnectingMethod('joey');
    try {
      let joey = joeyRef.current ?? getJoey();
      if (!joey) {
        joey = await waitForJoey({ timeoutMs: 1500 });
      }
      if (!joey) {
        throw new Error('Joey Wallet extension was not found. Install Joey for desktop, or pair with WalletConnect.');
      }
      joeyRef.current = joey;
      setJoeyAvailable(true);
      const result = await joey.connect({ name: 'The Warlord Armory' });
      const firstAddress = result.accounts[0]?.address;
      if (!firstAddress) {
        throw new Error('Joey did not share an account. Unlock Joey and try again.');
      }
      const nextChain = (await resolveJoeyChain(joey, result.chain)) ?? 'xrpl:0';
      setJoeyConn({ method: 'joey', address: firstAddress, chain: nextChain });
    } catch (connectError) {
      setError(joeyErrorMessage(connectError));
    } finally {
      setConnectingMethod(null);
    }
  }, [connectingMethod]);

  const connectWalletConnect = useCallback(async () => {
    if (connectingMethod) return;
    setError(null);
    if (!wcEnabled) {
      setError('WalletConnect is not configured. Add VITE_WALLETCONNECT_PROJECT_ID to enable mobile pairing.');
      return;
    }
    setConnectingMethod('walletconnect');
    setWcMounted(true);
    try {
      const commands = await waitForWcCommands();
      const result = await commands.connect();
      if (result?.error) throw result.error;
      // The provider publishes the approved accounts; the context updates from that snapshot.
    } catch (connectError) {
      setError(wcErrorMessage(connectError));
    } finally {
      setConnectingMethod(null);
    }
  }, [connectingMethod, wcEnabled]);

  const disconnect = useCallback(async () => {
    setError(null);
    if (active?.method === 'joey') {
      try {
        if (joeyRef.current) await joeyRef.current.disconnect();
      } catch (disconnectError) {
        setError(describeError(disconnectError, 'Joey could not disconnect. Close the Joey popup and try again.'));
      }
      setJoeyConn(null);
      return;
    }
    if (active?.method === 'walletconnect') {
      try {
        const commands = await waitForWcCommands(4000);
        const result = await commands.disconnect();
        if (result?.error) throw result.error;
      } catch (disconnectError) {
        setError(describeError(disconnectError, 'WalletConnect could not disconnect the session.'));
      }
    }
  }, [active?.method]);

  const refreshBalance = useCallback(() => setRefreshTick((tick) => tick + 1), []);
  const setDemoWarlord = useCallback((on: boolean) => setDemoWarlordState(on), []);

  const balance = balanceState.value;
  const isVerifiedWarlord = Boolean(
    active && onMainnet && balanceState.status === 'ready' && (balance ?? 0) >= WARLORD_THRESHOLD,
  );
  const isWarlord = isVerifiedWarlord || demoWarlord;
  const progress =
    balanceState.status === 'ready' && balance !== null
      ? Math.max(0, Math.min(1, balance / WARLORD_THRESHOLD))
      : 0;

  const wcConfig = useMemo<Config | null>(() => {
    if (!wcEnabled) return null;
    const origin =
      String(import.meta.env.VITE_APP_URL ?? '').trim() ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://warlord-armory.local');
    return {
      projectId,
      verbose: false,
      metadata: {
        name: 'The Warlord Armory',
        description: 'PFP, X banner, and meme generator for $ARIES on the XRP Ledger.',
        url: origin,
        icons: [`${origin}/assets/aries-warlord-icon.png`],
        redirect: { universal: origin },
      },
    };
  }, [projectId, wcEnabled]);

  const value = useMemo<WalletContextValue>(
    () => ({
      status,
      method,
      address,
      chain,
      networkName: networkNameForChain(chain),
      onMainnet,
      balance,
      balanceStatus: balanceState.status,
      balanceError: balanceState.error,
      joeyAvailable,
      wcEnabled,
      wcConnecting,
      modalOpen,
      error,
      isVerifiedWarlord,
      isDemoWarlord: demoWarlord,
      isWarlord,
      progress,
      openModal,
      closeModal,
      connectExtension,
      connectWalletConnect,
      disconnect,
      refreshBalance,
      setDemoWarlord,
    }),
    [
      status,
      method,
      address,
      chain,
      onMainnet,
      balance,
      balanceState.status,
      balanceState.error,
      joeyAvailable,
      wcEnabled,
      wcConnecting,
      modalOpen,
      error,
      isVerifiedWarlord,
      demoWarlord,
      isWarlord,
      progress,
      openModal,
      closeModal,
      connectExtension,
      connectWalletConnect,
      disconnect,
      refreshBalance,
      setDemoWarlord,
    ],
  );

  return (
    <WalletContext.Provider value={value}>
      {children}
      {wcEnabled && wcMounted && wcConfig ? (
        <Suspense fallback={null}>
          <WalletConnectRoot config={wcConfig} />
        </Suspense>
      ) : null}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside WalletProvider.');
  return context;
}
