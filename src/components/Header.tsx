import { Crown, ExternalLink, Image as ImageIcon, Swords, User, Wallet } from 'lucide-react';
import type { TabId } from '../types';
import { TRADE_URL } from '../lib/constants';
import { shortAddress } from '../lib/format';
import { useWallet } from '../lib/wallet';
import { BrandLockup } from './Brand';
import { Spinner } from './ui';

const TABS: { id: TabId; label: string; shortLabel: string; tinyLabel: string; number: string; icon: typeof User }[] = [
  { id: 'pfp', label: 'Warlord PFP Studio', shortLabel: 'PFP Studio', tinyLabel: 'PFP', number: '01', icon: User },
  { id: 'banner', label: 'X Banner Forge', shortLabel: 'Banner Forge', tinyLabel: 'Banner', number: '02', icon: ImageIcon },
  { id: 'meme', label: 'Raid & Meme Maker', shortLabel: 'Meme Maker', tinyLabel: 'Meme', number: '03', icon: Swords },
];

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  const wallet = useWallet();
  const connected = wallet.status === 'connected' && wallet.address;
  const connecting = wallet.status === 'connecting';

  return (
    <header className="sticky top-0 z-40 border-b border-gold/15 bg-[#09090c]/92 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-[56px] max-w-[1480px] flex-nowrap items-center gap-2 px-3 py-2 sm:gap-x-3 sm:px-6 sm:py-0 lg:px-8">
        <button
          type="button"
          onClick={() => onTabChange('pfp')}
          className="shrink-0 rounded-lg py-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:py-1"
          aria-label="The Warlord Armory home"
        >
          <BrandLockup />
        </button>

        <div className="ml-auto flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          <a
            href={TRADE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-gold/30 bg-gold/[0.06] px-0 text-[12.5px] font-semibold text-gold transition hover:border-gold/65 hover:bg-gold/[0.13] sm:w-auto sm:px-3.5 sm:text-[13px]"
            title="Trade $ARIES on Horizon XRPL"
            aria-label="Trade $ARIES on Horizon XRPL"
          >
            <span className="hidden md:inline xl:hidden">Trade $ARIES</span>
            <span className="hidden xl:inline">Trade $ARIES on Horizon XRPL</span>
            <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={wallet.openModal}
            className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4 ${
              connected
                ? 'border border-gold/35 bg-gold/[0.08] text-ivory hover:border-gold/65'
                : 'border border-[#FFE7A0]/70 bg-[linear-gradient(180deg,#FFE08A_0%,#F5C542_48%,#D2A028_100%)] text-[#1B1203] shadow-[0_10px_28px_-10px_rgba(245,197,66,0.6)] hover:brightness-110'
            }`}
            aria-label={connected ? `Wallet connected: ${wallet.address}` : 'Connect Joey Wallet'}
          >
            {connecting ? (
              <Spinner size={16} />
            ) : connected ? (
              wallet.isVerifiedWarlord ? (
                <Crown size={16} className="text-gold" aria-hidden="true" />
              ) : (
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
                </span>
              )
            ) : (
              <Wallet size={16} aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">
              {connected ? (
                <>
                  <span className="sm:hidden">{shortAddress(wallet.address ?? '', 4, 4)}</span>
                  <span className="hidden sm:inline">
                    {shortAddress(wallet.address ?? '', 6, 4)}
                    {wallet.isVerifiedWarlord ? ' · Warlord' : ''}
                  </span>
                </>
              ) : connecting ? (
                'Connecting…'
              ) : (
                <>
                  <span className="sm:hidden">Connect</span>
                  <span className="hidden sm:inline">Connect Joey Wallet</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      <nav
        className="border-t border-white/[0.045]"
        aria-label="Generator modes"
      >
        <div
          role="tablist"
          aria-label="Generator modes"
          className="mx-auto grid max-w-[1480px] grid-cols-3 items-center gap-1 px-3 py-1.5 sm:flex sm:px-6 sm:py-2 lg:px-8"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`group relative inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 text-[12px] font-semibold transition min-[380px]:px-1.5 sm:h-10 sm:w-auto sm:shrink-0 sm:justify-start sm:gap-2 sm:px-4 sm:text-[13px] ${
                  active
                    ? 'border border-gold/40 bg-gold/[0.11] text-ivory shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                    : 'border border-transparent text-ivory/58 hover:bg-white/[0.045] hover:text-ivory'
                }`}
              >
                <span
                  className={`hidden font-mono text-[10px] tracking-wider sm:inline ${active ? 'text-gold' : 'text-ivory/35'}`}
                >
                  {tab.number}
                </span>
                <Icon size={16} className={active ? 'text-gold' : 'text-ivory/45 group-hover:text-gold/80'} aria-hidden="true" />
                <span className="min-[380px]:hidden">{tab.tinyLabel}</span>
                <span className="hidden min-[380px]:inline sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                {active ? (
                  <span className="absolute inset-x-4 -bottom-[7px] h-[2px] rounded-full bg-gradient-to-r from-transparent via-gold to-transparent sm:-bottom-[9px]" />
                ) : null}
              </button>
            );
          })}
          <span className="ml-auto hidden shrink-0 items-center gap-2 pr-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/35 lg:flex">
            <span className="h-1 w-1 rotate-45 bg-gold/60" />
            Forged in fire · Crowned in gold
          </span>
        </div>
      </nav>
    </header>
  );
}
