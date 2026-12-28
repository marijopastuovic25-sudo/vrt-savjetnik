import React from 'react';
import {
  Share2,
  Download,
  Github,
  KeyRound,
  History,
  Sparkles,
} from 'lucide-react';

export const GITHUB_REPO_URL = 'https://github.com/marijopastuovic25-sudo/vrt-savjetnik';

export default function TopBar({
  onOpenShare,
  onOpenInstall,
  onOpenSettings,
  onOpenHistory,
  historyCount,
  hasApiKey,
  canInstallPrompt,
}) {
  return (
    <header className="sticky top-0 z-30 bg-[#eef5ee]/92 backdrop-blur-md border-b border-sage-mid/80 safe-top">
      <div className="max-w-lg mx-auto px-4 pt-2 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./icon-192.png"
              alt="Zeleni Kutak"
              className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-sm border border-sage-mid bg-white"
            />
            <div className="min-w-0">
              <h1 className="font-display text-lg font-semibold text-forest leading-tight truncate">
                Zeleni Kutak
              </h1>
              <p className="text-[11px] text-muted leading-none mt-0.5 truncate">
                Biljke i uređenje prostora
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition active:scale-95 ${
              hasApiKey
                ? 'bg-forest text-cream border-forest'
                : 'bg-sage text-forest border-sage-mid hover:bg-sage-mid/70'
            }`}
            aria-label="Način rada i API ključ"
          >
            {hasApiKey ? (
              <>
                <KeyRound className="w-3.5 h-3.5" />
                <span>Moj ključ</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Demo (besplatno)</span>
              </>
            )}
          </button>
        </div>

        {/* Requested top bar: share, install, GitHub link */}
        <nav
          aria-label="Brze upute i poveznice"
          className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={onOpenShare}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-sage-mid px-3 py-1.5 text-xs font-medium text-ink shadow-sm hover:bg-sage/60 active:scale-95 transition"
          >
            <Share2 className="w-3.5 h-3.5 text-forest" />
            <span>Podijeli</span>
          </button>

          <button
            type="button"
            onClick={onOpenInstall}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm active:scale-95 transition ${
              canInstallPrompt
                ? 'bg-terracotta text-white border-terracotta hover:bg-terracotta-dark'
                : 'bg-white text-ink border-sage-mid hover:bg-sage/60'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Instaliraj</span>
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-sage-mid px-3 py-1.5 text-xs font-medium text-ink shadow-sm hover:bg-sage/60 active:scale-95 transition"
          >
            <Github className="w-3.5 h-3.5 text-forest" />
            <span>GitHub kod</span>
          </a>

          {historyCount > 0 && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-sage-mid px-3 py-1.5 text-xs font-medium text-ink shadow-sm hover:bg-sage/60 active:scale-95 transition"
            >
              <History className="w-3.5 h-3.5 text-forest" />
              <span>Povijest ({historyCount})</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
