import { useState } from 'react';
import type { TabId } from './types';
import { WalletProvider } from './lib/wallet';
import { BannerForge } from './components/BannerForge';
import { Header } from './components/Header';
import { MemeMaker } from './components/MemeMaker';
import { PfpStudio } from './components/PfpStudio';
import { TierStrip } from './components/TierStrip';
import { ToastProvider } from './components/Toast';
import { WalletModal } from './components/WalletModal';

function ArtLibraryFooter() {
  return (
    <footer className="relative z-10 mt-auto border-t border-white/[0.06] px-3 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1480px] flex-col items-center justify-between gap-2 text-center text-[11.5px] leading-relaxed text-ivory/35 sm:flex-row sm:text-left">
        <p>
          <span className="font-semibold text-ivory/55">The Warlord Armory</span> · Built for the $ARIES warlords on
          the XRP Ledger.
        </p>
        <p>Free art tools · Read-only token gate · Not financial advice.</p>
      </div>
    </footer>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('pfp');

  return (
    <WalletProvider>
      <ToastProvider>
        <div id="top" className="relative flex min-h-dvh flex-col overflow-x-clip">
          <div className="app-atmosphere" aria-hidden="true" />

          <div className="relative z-10 flex min-h-dvh flex-col">
            <a
              href="#armory-main"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#1B1203]"
            >
              Skip to generator
            </a>

            <Header activeTab={activeTab} onTabChange={setActiveTab} />

            <main
              id="armory-main"
              className="relative z-10 mx-auto w-full max-w-[1480px] flex-1 px-3 pb-10 pt-4 sm:px-6 sm:pb-12 sm:pt-5 lg:px-8"
            >
              <TierStrip activeTab={activeTab} />

              <div className="mt-4 sm:mt-5">
                <div
                  id="panel-pfp"
                  role="tabpanel"
                  aria-labelledby="tab-pfp"
                  className={activeTab === 'pfp' ? 'animate-tab-in block' : 'hidden'}
                >
                  <PfpStudio />
                </div>
                <div
                  id="panel-banner"
                  role="tabpanel"
                  aria-labelledby="tab-banner"
                  className={activeTab === 'banner' ? 'animate-tab-in block' : 'hidden'}
                >
                  <BannerForge />
                </div>
                <div
                  id="panel-meme"
                  role="tabpanel"
                  aria-labelledby="tab-meme"
                  className={activeTab === 'meme' ? 'animate-tab-in block' : 'hidden'}
                >
                  <MemeMaker />
                </div>
              </div>
            </main>

            <ArtLibraryFooter />
          </div>

          <WalletModal />
        </div>
      </ToastProvider>
    </WalletProvider>
  );
}
