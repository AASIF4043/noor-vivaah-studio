/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CheckCircle2, Globe } from 'lucide-react';
import { BrandSettingsView } from './components/BrandSettingsView';
import { FreebieStudio } from './components/FreebieStudio';
import { PublishModal } from './components/PublishModal';
import { PublishedInviteView } from './components/PublishedInviteView';
import { SellerBundlesView } from './components/SellerBundlesView';
import { StudioWorkspace } from './components/StudioWorkspace';
import { ThemeCatalog } from './components/ThemeCatalog';
import {
  DEFAULT_BRAND,
  DEFAULT_INDIAN_COUPLE,
  DEFAULT_MUSLIM_COUPLE,
} from './data/defaults';
import { WEDDING_THEMES } from './data/themes';
import { AppView, CoupleDetails, LanguageCode, StudioBrand, WeddingTheme } from './types';
import { generateStandaloneInviteHtml } from './utils/htmlExporter';

const BRAND_STORAGE_KEY = 'noor_vivaah_studio_brand_v1';

function readInviteParamsFromUrl(): { slug: string | null; guest: string } {
  try {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('invite');
    const guest = params.get('guest') || '';
    return { slug: slug && slug.trim() ? slug.trim() : null, guest: guest.trim() };
  } catch {
    return { slug: null, guest: '' };
  }
}

export default function App() {
  const [guestRoute, setGuestRoute] = useState<{ slug: string | null; guest: string }>(() =>
    readInviteParamsFromUrl()
  );
  const [view, setView] = useState<AppView>('catalog');
  const [activeTheme, setActiveTheme] = useState<WeddingTheme>(
    WEDDING_THEMES.find((t) => t.id === 'zaytoon-fountain-garden') || WEDDING_THEMES[0]
  );
  const [indianCouple, setIndianCouple] = useState<CoupleDetails>(DEFAULT_INDIAN_COUPLE);
  const [muslimCouple, setMuslimCouple] = useState<CoupleDetails>(DEFAULT_MUSLIM_COUPLE);
  const [previewLang, setPreviewLang] = useState<LanguageCode>('en');
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishedVersion, setPublishedVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const [brand, setBrand] = useState<StudioBrand>(() => {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      if (saved) return { ...DEFAULT_BRAND, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_BRAND;
  });

  useEffect(() => {
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
    } catch {
      // ignore storage errors
    }
  }, [brand]);

  // Listen to browser navigation if user visits or exits ?invite=
  useEffect(() => {
    const onPop = () => setGuestRoute(readInviteParamsFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (guestRoute.slug) {
    return (
      <PublishedInviteView
        slug={guestRoute.slug}
        guestNameFromUrl={guestRoute.guest}
        onExitGuestMode={() => {
          const cleanUrl = `${window.location.origin}${window.location.pathname}`;
          window.history.replaceState({}, '', cleanUrl);
          setGuestRoute({ slug: null, guest: '' });
        }}
      />
    );
  }

  const activeCouple =
    activeTheme.collection === 'muslim' ? muslimCouple : indianCouple;

  const updateActiveCouple = (updater: (prev: CoupleDetails) => CoupleDetails) => {
    if (activeTheme.collection === 'muslim') {
      setMuslimCouple(updater);
    } else {
      setIndianCouple(updater);
    }
  };

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  };

  const handleSelectTheme = (theme: WeddingTheme, openStudio = true) => {
    setActiveTheme(theme);
    if (theme.collection === 'muslim' && previewLang === 'hi') {
      setPreviewLang('en');
    } else if (theme.collection === 'indian' && previewLang === 'ur') {
      setPreviewLang('en');
    }
    if (openStudio) {
      setView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExportHtml = () => {
    const html = generateStandaloneInviteHtml(activeTheme, activeCouple, brand);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTheme.index}-${activeTheme.id}-${activeCouple.groomName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-invite.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported standalone HTML invite for "${activeTheme.name}"`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-50 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#E6E2DA]">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('catalog')}
            className="font-display text-lg font-semibold tracking-tight text-[#18181B] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {brand.studioName || 'Noor & Vivaah Studio'}
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]">
            {(
              [
                { id: 'catalog', label: 'Themes' },
                { id: 'studio', label: 'Prompt Studio' },
                { id: 'freebies', label: 'Free QR Cards' },
                { id: 'bundles', label: 'Sell Packs' },
                { id: 'brand', label: 'Brand' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  view === item.id
                    ? 'text-[#7A1F33] border-[#7A1F33]'
                    : 'border-transparent hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Compact Publish + Export Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPublishModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#7A1F33]" />
              Publish Link
            </button>
            <button
              type="button"
              onClick={handleExportHtml}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Export HTML
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Row (only below md) */}
        <div className="flex md:hidden items-center justify-around px-4 py-2 border-t border-[#EFECE6] bg-white text-xs font-medium">
          {(
            [
              { id: 'catalog', label: 'Themes' },
              { id: 'studio', label: 'Studio' },
              { id: 'freebies', label: 'QR Cards' },
              { id: 'bundles', label: 'Sell Packs' },
              { id: 'brand', label: 'Brand' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`px-2 py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                view === item.id ? 'text-[#7A1F33] font-semibold' : 'text-[#57534E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'catalog' && (
          <ThemeCatalog
            themes={WEDDING_THEMES}
            activeThemeId={activeTheme.id}
            onSelectTheme={(t) => handleSelectTheme(t, true)}
            onOpenFreebies={() => setView('freebies')}
            onOpenBundles={() => setView('bundles')}
          />
        )}

        {view === 'studio' && (
          <StudioWorkspace
            themes={WEDDING_THEMES}
            theme={activeTheme}
            couple={activeCouple}
            brand={brand}
            previewLang={previewLang}
            publishedVersion={publishedVersion}
            onChangeLang={setPreviewLang}
            onSelectTheme={(t) => handleSelectTheme(t, true)}
            onUpdateCouple={updateActiveCouple}
            onOpenPublish={() => setPublishModalOpen(true)}
            onExportHtml={handleExportHtml}
            onBackToCatalog={() => setView('catalog')}
            onOpenFreebies={() => setView('freebies')}
            onNotify={notify}
          />
        )}

        {view === 'freebies' && (
          <FreebieStudio
            themes={WEDDING_THEMES}
            theme={activeTheme}
            couple={activeCouple}
            brand={brand}
            onSelectTheme={(t) => handleSelectTheme(t, false)}
            onUpdateCouple={updateActiveCouple}
            onNotify={notify}
          />
        )}

        {view === 'bundles' && (
          <SellerBundlesView
            themes={WEDDING_THEMES}
            indianCouple={indianCouple}
            muslimCouple={muslimCouple}
            brand={brand}
            onNotify={notify}
          />
        )}

        {view === 'brand' && (
          <BrandSettingsView
            brand={brand}
            onUpdateBrand={setBrand}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E2DA] mt-16 py-8 bg-white">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C]">
          <span>
            © {new Date().getFullYear()} {brand.copyrightOwner || 'Noor & Vivaah Studio'} ·{' '}
            {WEDDING_THEMES.length} Original Wedding Invitation Themes
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setView('catalog')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Theme Catalog
            </button>
            <button
              type="button"
              onClick={() => setPublishModalOpen(true)}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Publish Link
            </button>
            <button
              type="button"
              onClick={() => setView('freebies')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Free QR Cards
            </button>
            <button
              type="button"
              onClick={() => setView('bundles')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              PDF / Notion / ZIP Packs
            </button>
            <button
              type="button"
              onClick={() => setView('brand')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Copyright Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Publish Live Modal */}
      <PublishModal
        isOpen={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
        theme={activeTheme}
        couple={activeCouple}
        brand={brand}
        onPublished={() => setPublishedVersion((v) => v + 1)}
        onNotify={notify}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181B] text-white text-xs font-medium shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-[#E6C88B] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
