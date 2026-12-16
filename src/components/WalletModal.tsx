import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  ExternalLink,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  ARIES_ISSUER,
  WALLET_INSTALL_URL,
  WARLORD_THRESHOLD,
  XRPL_MAINNET,
} from '../lib/constants';
import { formatAries, shortAddress } from '../lib/format';
import { useWallet } from '../lib/wallet';
import { useToast } from './Toast';
import { Button, Divider, Eyebrow, Spinner, Switch } from './ui';

export function WalletModal() {
  const wallet = useWallet();
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);

  const { modalOpen, closeModal } = wallet;

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [modalOpen, closeModal]);

  useEffect(() => {
    if (!modalOpen) setCopied(false);
  }, [modalOpen]);

  if (!modalOpen) return null;

  const connected = wallet.status === 'connected' && Boolean(wallet.address);
  const joeyLoading = wallet.status === 'connecting' && !wallet.wcConnecting;
  const busy = wallet.status === 'connecting';

  const copyAddress = async () => {
    if (!wallet.address) return;
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      notify('Wallet address copied.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not copy the address. Select it and copy manually.', 'error');
    }
  };

  const tierTitle = wallet.isVerifiedWarlord
    ? 'Verified Warlord'
    : wallet.isDemoWarlord
      ? 'Demo Warlord Active'
      : 'Public Tier';
  const tierSub = wallet.isVerifiedWarlord
    ? 'Gold-tier traits and clean exports are unlocked.'
    : wallet.isDemoWarlord
      ? 'VIP traits are unlocked for preview only. Connect 10,000 $ARIES to verify.'
      : wallet.onMainnet && wallet.balanceStatus === 'ready'
        ? `${formatAries(Math.max(0, WARLORD_THRESHOLD - (wallet.balance ?? 0)))} more $ARIES unlocks Gold tier.`
        : 'Connect a Mainnet wallet holding 10,000+ $ARIES to unlock Gold tier.';

  const showDemoToggle = (labelId?: string) => (
    <div
      className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
        wallet.isDemoWarlord
          ? 'border-crimson/50 bg-[linear-gradient(120deg,rgba(184,29,36,0.16),rgba(245,197,66,0.06))]'
          : 'border-white/10 bg-[#0d0d11]'
      }`}
    >
      <div className="min-w-0">
        <span id={labelId} className="block text-sm font-semibold text-ivory">
          Demo Warlord Mode
        </span>
        <p className="mt-1 text-[12px] leading-relaxed text-ivory/52">
          Preview VIP stickers, the Gold Aura Frame, and watermark-free exports without a wallet.
        </p>
      </div>
      <Switch
        checked={wallet.isDemoWarlord}
        onChange={wallet.setDemoWarlord}
        label="Demo Warlord Mode"
        tone="crimson"
        className="shrink-0"
      />
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
        className="animate-modal-in relative max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-gold/30 bg-[#111115] p-5 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] sm:max-h-[90dvh] sm:rounded-3xl sm:p-6"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(ellipse_at_top,rgba(245,197,66,0.12),transparent_70%)]"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={closeModal}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0b0b0e] text-ivory/60 transition hover:border-gold/40 hover:text-ivory sm:right-4 sm:top-4"
          aria-label="Close wallet dialog"
        >
          <X size={18} />
        </button>

        <div className="relative">
          {connected ? (
            <>
              <div className="flex items-center gap-3 pr-12">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold/35 bg-gold/[0.1] text-gold">
                  {wallet.isVerifiedWarlord ? <Crown size={21} /> : <Wallet size={20} />}
                </span>
                <div>
                  <Eyebrow>Joey Wallet</Eyebrow>
                  <h2 id="wallet-modal-title" className="font-display text-[24px] font-black leading-tight text-ivory">
                    Warlord Account
                  </h2>
                </div>
              </div>

              <div
                className={`mt-5 rounded-2xl border p-4 ${
                  wallet.isVerifiedWarlord
                    ? 'border-gold/45 bg-[linear-gradient(120deg,rgba(245,197,66,0.14),rgba(184,29,36,0.06))]'
                    : wallet.isDemoWarlord
                      ? 'border-crimson/45 bg-[linear-gradient(120deg,rgba(184,29,36,0.15),rgba(245,197,66,0.05))]'
                      : 'border-white/10 bg-[#0d0d11]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] ${
                      wallet.isVerifiedWarlord
                        ? 'text-gold'
                        : wallet.isDemoWarlord
                          ? 'text-[#FF9A8F]'
                          : 'text-ivory/72'
                    }`}
                  >
                    {wallet.isVerifiedWarlord ? (
                      <ShieldCheck size={16} />
                    ) : wallet.isDemoWarlord ? (
                      <Crown size={16} />
                    ) : (
                      <Lock size={15} />
                    )}
                    {tierTitle}
                  </span>
                  {wallet.balanceStatus === 'loading' ? <Spinner size={15} className="text-gold" /> : null}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ivory/62">{tierSub}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/45">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${
                      wallet.isVerifiedWarlord
                        ? 'bg-[linear-gradient(90deg,#9A6A1C,#F5C542_55%,#FFF3C4)]'
                        : wallet.isDemoWarlord
                          ? 'bg-[linear-gradient(90deg,#8E121A,#B81D24_45%,#F5C542)]'
                          : 'bg-[linear-gradient(90deg,#6B5320,#D4AF37)]'
                    }`}
                    style={{
                      width: `${wallet.isVerifiedWarlord || wallet.isDemoWarlord ? 100 : Math.round(wallet.progress * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ivory/40">$ARIES Balance</p>
                  <p className="mt-1 font-display text-[22px] font-bold leading-none text-ivory">
                    {wallet.onMainnet
                      ? wallet.balanceStatus === 'ready'
                        ? formatAries(wallet.balance ?? 0)
                        : wallet.balanceStatus === 'loading'
                          ? '…'
                          : '—'
                      : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ivory/40">Network</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-ivory">
                    <span
                      className={`h-2 w-2 rounded-full ${wallet.onMainnet ? 'bg-[#5fd38d]' : 'bg-[#ffb347]'}`}
                    />
                    {wallet.networkName}
                    <span className="rounded border border-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ivory/45">
                      {wallet.method === 'walletconnect' ? 'WalletConnect' : 'Extension'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ivory/40">XRPL Address</p>
                  <p className="mt-0.5 truncate font-mono text-[12.5px] text-ivory/85">{wallet.address}</p>
                </div>
                <button
                  type="button"
                  onClick={copyAddress}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gold/25 px-2.5 text-[11.5px] font-semibold text-gold transition hover:bg-gold/10 sm:h-8"
                  aria-label="Copy wallet address"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              {connected && wallet.chain !== XRPL_MAINNET ? (
                <p className="mt-3 rounded-xl border border-[#ffb347]/35 bg-[#ffb347]/[0.08] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#ffd58a]">
                  Your wallet is on {wallet.networkName}. Switch to XRPL Mainnet ({XRPL_MAINNET}) to read your $ARIES
                  balance and verify Warlord status.
                </p>
              ) : null}

              {wallet.balanceStatus === 'error' && wallet.onMainnet ? (
                <div className="mt-3 flex items-start gap-3 rounded-xl border border-crimson/45 bg-crimson/[0.09] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#ffb6b0]">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-[#ffd0cb]">Balance check failed</p>
                    <p className="mt-0.5 text-[#ffb6b0]/80">{wallet.balanceError}</p>
                    <button
                      type="button"
                      onClick={wallet.refreshBalance}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#ffb6b0]/30 px-2 py-1 text-[11.5px] font-semibold text-[#ffd0cb] transition hover:bg-white/[0.06]"
                    >
                      <RefreshCw size={12} />
                      Retry lookup
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="mt-4">{showDemoToggle('account-demo-label')}</div>

              {wallet.error ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-crimson/45 bg-crimson/[0.09] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#ffb6b0]">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                  <span>{wallet.error}</span>
                </div>
              ) : null}

              <Button
                variant="danger"
                className="mt-4 w-full"
                onClick={() => void wallet.disconnect()}
                disabled={busy}
              >
                Disconnect Wallet
              </Button>

              <p className="mt-3 text-center text-[11.5px] leading-relaxed text-ivory/42">
                The Armory reads your public address and $ARIES trustline from XRPL Mainnet. It never asks for your
                seed phrase or a signature.
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 pr-12">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold/35 bg-gold/[0.1] text-gold">
                  <Wallet size={20} />
                </span>
                <div>
                  <Eyebrow>Token Gate · XRPL Mainnet</Eyebrow>
                  <h2 id="wallet-modal-title" className="font-display text-[24px] font-black leading-tight text-ivory">
                    Connect Joey Wallet
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-relaxed text-ivory/58">
                Link your XRPL account to check your <span className="font-semibold text-gold">$ARIES</span> balance.
                Hold 10,000 or more to become a Verified Warlord. Read-only: no signature is needed to check a
                balance.
              </p>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-gold/25 bg-[#0d0d11] p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-gold/[0.07] text-gold">
                      <Wallet size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-ivory">Joey Extension</h3>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            wallet.joeyAvailable
                              ? 'border-[#5fd38d]/35 bg-[#5fd38d]/10 text-[#8ae6ad]'
                              : 'border-white/10 bg-white/[0.04] text-ivory/45'
                          }`}
                        >
                          {wallet.joeyAvailable ? 'Detected' : 'Not detected'}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-ivory/50">
                        Desktop · Chromium browsers. Connects directly to the Joey browser extension.
                      </p>
                      <div className="mt-3">
                        {wallet.joeyAvailable ? (
                          <Button
                            variant="primary"
                            className="w-full"
                            onClick={() => void wallet.connectExtension()}
                            loading={joeyLoading}
                            disabled={busy}
                            icon={<Wallet size={16} />}
                          >
                            {joeyLoading ? 'Approve in Joey…' : 'Connect extension'}
                          </Button>
                        ) : (
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <a
                              href={WALLET_INSTALL_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gold/30 bg-white/[0.035] px-3 text-[13px] font-semibold text-ivory transition hover:border-gold/60 hover:bg-gold/[0.08] sm:flex-1 sm:px-4 sm:text-sm"
                            >
                              Install Joey Extension
                              <ExternalLink size={14} aria-hidden="true" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d11] p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-ivory/75">
                      <Smartphone size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-ivory">Joey Mobile · WalletConnect</h3>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ivory/45">
                          QR / Deep link
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-ivory/50">
                        Phone or desktop pairing through the WalletConnect modal. Scan with the Joey mobile app.
                      </p>
                      <div className="mt-3">
                        <Button
                          variant={wallet.joeyAvailable ? 'ghost' : 'secondary'}
                          className="w-full"
                          onClick={() => void wallet.connectWalletConnect()}
                          loading={wallet.wcConnecting}
                          disabled={busy || !wallet.wcEnabled}
                          icon={<QrCode size={16} />}
                        >
                          {wallet.wcConnecting ? 'Waiting for approval…' : 'Pair with WalletConnect'}
                        </Button>
                      </div>
                      {!wallet.wcEnabled ? (
                        <p className="mt-2 rounded-lg border border-[#ffb347]/25 bg-[#ffb347]/[0.06] px-2.5 py-2 text-[11.5px] leading-relaxed text-[#ffd58a]">
                          Mobile pairing is off until a Reown Project ID is set in{' '}
                          <code className="font-mono text-[11px] text-ivory/80">VITE_WALLETCONNECT_PROJECT_ID</code>.
                          The extension and Demo Warlord Mode still work.
                        </p>
                      ) : wallet.wcConnecting ? (
                        <p className="mt-2 text-[11.5px] leading-relaxed text-ivory/50">
                          Approve the pairing request in Joey. If a QR window opened, scan it with the Joey mobile
                          app. Keep this dialog open.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              {wallet.error ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-crimson/45 bg-crimson/[0.09] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#ffb6b0]">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                  <span>{wallet.error}</span>
                </div>
              ) : null}

              <div className="mt-4">{showDemoToggle('connect-demo-label')}</div>

              <Divider className="my-4" />
              <div className="flex flex-col gap-1.5 text-[11.5px] leading-relaxed text-ivory/42">
                <p>
                  <span className="font-semibold text-ivory/65">Token gate:</span> 10,000+ $ARIES on XRPL Mainnet.
                  Public tier keeps every generator and standard trait.
                </p>
                <p className="truncate">
                  <span className="font-semibold text-ivory/65">Issuer:</span>{' '}
                  <span className="font-mono">{shortAddress(ARIES_ISSUER, 8, 6)}</span> · Currency hex{' '}
                  <span className="font-mono">415249…0000</span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
