import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useWallet } from '../lib/wallet';
import { getNetwork } from '../lib/networks';
import { formatXrp, gradientFor } from '../lib/tokens';
import { useToast } from './Toast';

type View = 'choose' | 'import' | 'connected';

interface WalletModalProps {
  open: boolean;
  onClose: () => void;
  initialView?: 'choose' | 'import';
}

export function WalletModal({ open, onClose, initialView = 'choose' }: WalletModalProps) {
  const {
    connection,
    network,
    balanceXrp,
    balanceLoading,
    importWallet,
    disconnect,
    refreshAccount,
  } = useWallet();
  const toast = useToast();
  const [view, setView] = useState<View>('choose');
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setImportError(null);
    setSecret('');
    setShowSecret(false);
    setView(connection ? 'connected' : initialView);
  }, [open, initialView, connection]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !importing) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, importing]);

  useEffect(() => {
    if (open && view === 'import') {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, view]);

  if (!open) return null;

  const backdropClose = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !importing) onClose();
  };

  const handleCopy = async () => {
    if (!connection) return;
    try {
      await navigator.clipboard.writeText(connection.address);
      toast.success('Address copied.');
    } catch {
      toast.error('Could not copy the address.');
    }
  };

  const handleImport = async (event: FormEvent) => {
    event.preventDefault();
    if (importing) return;
    setImportError(null);
    setImporting(true);
    try {
      await importWallet(secret);
      setSecret('');
      setShowSecret(false);
      onClose();
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Could not import that wallet.');
    } finally {
      setImporting(false);
    }
  };

  const sourceLabel = () => {
    if (!connection) return '';
    return `Imported ${connection.source}`;
  };

  return (
    <div className="modal-backdrop" onMouseDown={backdropClose}>
      <div
        className="modal wallet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close wallet dialog"
          onClick={onClose}
          disabled={importing}
        >
          <X size={18} aria-hidden="true" />
        </button>

        {view === 'choose' && (
          <>
            <div className="modal-head">
              <span className="modal-kicker">Connect wallet</span>
              <h2 id="wallet-modal-title" className="modal-title">
                Choose how to launch.
              </h2>
              <p className="modal-sub">
                Imported keys stay in this tab only.
              </p>
            </div>

            <div className="wallet-options">
              <div className="wallet-option">
                <span className="wallet-option-icon">
                  <KeyRound size={22} aria-hidden="true" />
                </span>
                <div className="wallet-option-body">
                  <div className="wallet-option-top">
                    <h3>Import a wallet</h3>
                    <span className="tag">Seed phrase or key</span>
                  </div>
                  <p>
                    Paste a 12–24 word seed phrase, a family seed starting with <code>s</code>, or
                    a hex private key.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setView('import')}
                  >
                    Import wallet
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {view === 'import' && (
          <form onSubmit={handleImport}>
            <button type="button" className="text-back" onClick={() => setView('choose')}>
              <ArrowLeft size={15} aria-hidden="true" />
              Back
            </button>
            <div className="modal-head">
              <span className="modal-kicker">Import wallet</span>
              <h2 id="wallet-modal-title" className="modal-title">
                Use a seed phrase or key.
              </h2>
              <p className="modal-sub">
                This works for the current network: <strong>{getNetwork(network).label}</strong>.
              </p>
            </div>

            <div className="warning-box">
              <ShieldAlert size={18} aria-hidden="true" />
              <div>
                <strong>Keep this secret private.</strong>
                <p>
                  It stays in this tab, is never sent to Ember, and is cleared on refresh or
                  disconnect. For best safety, use a dedicated launch wallet.
                </p>
              </div>
            </div>

            <label className="field-label" htmlFor="wallet-secret">
              Seed phrase or key
            </label>
            <div className="secret-input-wrap">
              <input
                ref={inputRef}
                id="wallet-secret"
                className="input secret-input"
                type={showSecret ? 'text' : 'password'}
                value={secret}
                onChange={(event) => {
                  setSecret(event.target.value);
                  setImportError(null);
                }}
                placeholder="twelve words, s… family seed, or hex key"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                data-1p-ignore="true"
                data-lpignore="true"
                disabled={importing}
              />
              <button
                type="button"
                className="secret-toggle"
                onClick={() => setShowSecret((value) => !value)}
                aria-label={showSecret ? 'Hide seed phrase or key' : 'Show seed phrase or key'}
              >
                {showSecret ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
            <p className="field-hint">
              BIP39 seed phrase, XRPL family seed, or 64-character hex private key (66 with an{' '}
              <code>ED</code> prefix for ed25519).
            </p>

            {importError && (
              <div className="inline-error" role="alert">
                {importError}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={importing || !secret.trim()}>
              {importing ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <KeyRound size={16} aria-hidden="true" />}
              {importing ? 'Importing…' : 'Import wallet'}
            </button>
          </form>
        )}

        {view === 'connected' && connection && (
          <>
            <div className="modal-head">
              <span className="modal-kicker">Wallet connected</span>
              <h2 id="wallet-modal-title" className="modal-title">
                {sourceLabel()}
              </h2>
            </div>

            <div className="account-card">
              <span
                className="account-avatar"
                style={{
                  background: `linear-gradient(135deg, ${gradientFor(connection.address)[0]}, ${gradientFor(connection.address)[1]})`,
                }}
              >
                <Check size={18} aria-hidden="true" />
              </span>
              <div className="account-main">
                <span className="account-label">Address</span>
                <code className="account-address">{connection.address}</code>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Copy address"
                onClick={handleCopy}
              >
                <Copy size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="account-stats">
              <div>
                <span>Network</span>
                <strong>{getNetwork(connection.network).label}</strong>
              </div>
              <div>
                <span>Balance</span>
                <strong>
                  {balanceLoading ? 'Loading…' : balanceXrp !== null ? `${formatXrp(balanceXrp)} XRP` : 'Unavailable'}
                </strong>
              </div>
            </div>

            {connection.kind === 'local' && (
              <div className="warning-box warning-box-soft">
                <ShieldAlert size={18} aria-hidden="true" />
                <div>
                  <strong>This wallet lives in this tab.</strong>
                  <p>Refresh, close the tab, or disconnect to clear it. Make sure you have your seed phrase or key backed up.</p>
                </div>
              </div>
            )}


            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  refreshAccount();
                }}
              >
                <RefreshCw size={15} aria-hidden="true" />
                Refresh balance
              </button>
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={async () => {
                  await disconnect();
                  onClose();
                }}
              >
                <LogOut size={15} aria-hidden="true" />
                Disconnect
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
