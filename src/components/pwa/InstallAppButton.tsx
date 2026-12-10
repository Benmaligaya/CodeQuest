'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CloseIcon, SmartphoneIcon } from '@/components/ui/Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="bw-btn bg-[#14171f] text-amber-300 border-[#252b38] hover:border-amber-400/50 px-2 py-1.5 flex items-center gap-1.5 cursor-pointer"
        title="Install Bitward on your phone"
        aria-label="Install app on phone"
      >
        <SmartphoneIcon className="w-4 h-4 text-amber-400" />
        <span className="mono-font text-xs font-semibold hidden lg:inline">INSTALL</span>
      </button>

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install Bitward on your phone"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="bw-card-elevated w-full max-w-md p-6 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252b38] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <SmartphoneIcon className="w-5 h-5 text-emerald-400" />
                <h2 className="display-font text-sm font-bold text-slate-100">
                  INSTALL BITWARD APP
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer p-1 rounded-md hover:bg-[#252b38]"
                aria-label="Close install instructions"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3.5">
                <p className="mono-font text-[11px] font-semibold text-emerald-400 mb-1">
                  IPHONE / IPAD (SAFARI)
                </p>
                <p>
                  1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                  <br />
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>

              <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3.5">
                <p className="mono-font text-[11px] font-semibold text-amber-400 mb-1">
                  ANDROID (CHROME / BRAVE / EDGE)
                </p>
                <p>
                  1. Tap the browser menu (<strong>⋮</strong>).
                  <br />
                  2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="emerald" size="sm" onClick={() => setGuideOpen(false)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
