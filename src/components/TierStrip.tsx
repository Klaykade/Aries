import { Crown, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import type { TabId } from '../types';
import { WARLORD_THRESHOLD } from '../lib/constants';
import { formatAries } from '../lib/format';
import { useWallet } from '../lib/wallet';
import { Eyebrow, Panel, Spinner, Switch } from './ui';

const MODES: Record<TabId, { index: string; title: string; description: string }> = {
  pfp: {
    index: '01',
    title: 'Warlord PFP Studio',
    description: 'Forge a 1000 × 1000 profile legend. Upload your image or pick a preset, then stack traits, drag them into place, and export in high resolution.',
  },
  banner: {
    index: '02',
    title: 'X Banner Forge',
    description: 'Claim your 1500 × 500 header. Choose a mythic scene, write your headline, and keep the profile-picture safe zone clear.',
  },
  meme: {
    index: '03',
    title: 'Raid & Meme Maker',
    description: 'Build a 1080 × 1080 raid card, copy the ready-to-post rally text, and charge the timeline.',
  },
};

export function TierStrip({ activeTab }: { activeTab: TabId }) {
  const wallet = useWallet();
  const mode = MODES[activeTab];
  const connected = wallet.status === 'connected';

  let tierLabel = 'Public Tier';
  let detail = 'Connect Joey Wallet to check your $ARIES.';
  let barPercent = 0;
  let tierTone: 'gold' | 'crimson' | 'muted' = 'muted';
  let showRetry = false;

  if (wallet.isVerifiedWarlord) {
    tierLabel = 'Verified Warlord';
    detail = `${formatAries(wallet.balance ?? 0)} $ARIES held · Gold tier unlocked`;
    barPercent = 100;
    tierTone = 'gold';
  } else if (wallet.isDemoWarlord) {
    tierLabel = 'Demo Warlord Active';
    detail = 'Previewing Gold-tier traits without a verified wallet.';
    barPercent = 100;
    tierTone = 'crimson';
  } else if (!connected) {
    detail = 'Connect Joey Wallet to check your $ARIES.';
  } else if (!wallet.onMainnet) {
    detail = `Wallet is on ${wallet.networkName}. Switch to XRPL Mainnet to verify.`;
  } else if (wallet.balanceStatus === 'loading') {
    detail = 'Checking your $ARIES trustline on the XRP Ledger…';
    barPercent = 28;
  } else if (wallet.balanceStatus === 'error') {
    detail = 'Balance check failed. The XRPL endpoint did not answer.';
    showRetry = true;
  } else {
    const held = wallet.balance ?? 0;
    const remaining = Math.max(0, WARLORD_THRESHOLD - held);
    detail = `${formatAries(held)} / 10,000 $ARIES · ${formatAries(remaining)} more to unlock`;
    barPercent = Math.min(100, (held / WARLORD_THRESHOLD) * 100);
  }

  const barClass =
    tierTone === 'gold'
      ? 'bg-[linear-gradient(90deg,#9A6A1C,#F5C542_55%,#FFF3C4)]'
      : tierTone === 'crimson'
        ? 'bg-[linear-gradient(90deg,#8E121A,#B81D24_45%,#F5C542)]'
        : 'bg-[linear-gradient(90deg,#6B5320,#D4AF37)]';

  return (
    <Panel className="relative overflow-hidden p-3.5 sm:p-5">
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[58%] bg-[radial-gradient(ellipse_at_80%_50%,rgba(245,197,66,0.10),transparent_68%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 top-0 h-48 w-48 rounded-full bg-crimson/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative flex flex-col gap-4 sm:gap-5 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Eyebrow>Mode {mode.index} / 03</Eyebrow>
            <span className="h-1 w-1 rotate-45 bg-gold/50" aria-hidden="true" />
            <Eyebrow className="text-ivory/45">The Warlord Armory</Eyebrow>
          </div>
          <h1 className="mt-1.5 font-display text-[25px] font-black leading-tight tracking-[0.01em] text-ivory sm:text-[32px]">
            {mode.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ivory/60 sm:text-sm">
            {mode.description}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-5">
          <div className="min-w-0 flex-1 sm:w-[264px] sm:flex-none">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                  tierTone === 'gold'
                    ? 'text-gold'
                    : tierTone === 'crimson'
                      ? 'text-[#FF9A8F]'
                      : 'text-ivory/70'
                }`}
              >
                {tierTone === 'gold' ? (
                  <Crown size={14} aria-hidden="true" />
                ) : tierTone === 'crimson' ? (
                  <ShieldCheck size={14} aria-hidden="true" />
                ) : (
                  <Lock size={13} aria-hidden="true" />
                )}
                {tierLabel}
              </span>
              {wallet.balanceStatus === 'loading' && connected ? (
                <Spinner size={13} className="text-gold" />
              ) : null}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full border border-white/[0.06] bg-[#08080b]">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${barClass} ${wallet.balanceStatus === 'loading' ? 'animate-pulse' : ''}`}
                style={{ width: `${barPercent}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] leading-snug text-ivory/52">
              <span>{detail}</span>
              {showRetry ? (
                <button
                  type="button"
                  onClick={wallet.refreshBalance}
                  className="inline-flex items-center gap-1 rounded-md border border-gold/25 px-1.5 py-0.5 text-[11px] font-semibold text-gold transition hover:bg-gold/10"
                >
                  <RefreshCw size={11} aria-hidden="true" />
                  Retry
                </button>
              ) : null}
            </div>
          </div>

          <div className="hidden h-12 w-px bg-white/10 sm:block" aria-hidden="true" />

          <div className="flex items-center justify-between gap-4 sm:justify-start">
            <div className="min-w-0">
              <label htmlFor="demo-warlord-switch" className="block text-[13px] font-semibold text-ivory">
                Demo Warlord Mode
              </label>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ivory/48">
                Preview VIP traits without a wallet.
              </p>
            </div>
            <Switch
              id="demo-warlord-switch"
              checked={wallet.isDemoWarlord}
              onChange={wallet.setDemoWarlord}
              label="Demo Warlord Mode"
              tone="crimson"
              className="shrink-0"
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}
