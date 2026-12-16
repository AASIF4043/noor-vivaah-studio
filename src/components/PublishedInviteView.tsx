import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  DEFAULT_BRAND,
  DEFAULT_INDIAN_COUPLE,
  DEFAULT_MUSLIM_COUPLE,
} from '../data/defaults';
import { WEDDING_THEMES } from '../data/themes';
import { CoupleDetails, LanguageCode, StudioBrand, WeddingTheme } from '../types';
import {
  decodePortableInviteFromHash,
  getPublishedInviteBySlug,
  incrementInviteView,
} from '../utils/inviteStore';
import { MobilePreview } from './MobilePreview';

interface PublishedInviteViewProps {
  slug: string;
  guestNameFromUrl: string;
  onExitGuestMode: () => void;
}

export const PublishedInviteView: React.FC<PublishedInviteViewProps> = ({
  slug,
  guestNameFromUrl,
  onExitGuestMode,
}) => {
  const [resolved, setResolved] = useState<{
    theme: WeddingTheme;
    couple: CoupleDetails;
    brand: StudioBrand;
  } | null>(null);
  const [lang, setLang] = useState<LanguageCode>('en');

  useEffect(() => {
    const portable = decodePortableInviteFromHash();
    const localRecord = getPublishedInviteBySlug(slug);

    if (localRecord) {
      incrementInviteView(slug);
    }

    const source = portable || localRecord;
    const foundTheme =
      WEDDING_THEMES.find((t) => t.id === source?.themeId) ||
      WEDDING_THEMES.find((t) => t.isRoyalCinema) ||
      WEDDING_THEMES[0];

    const fallbackCouple =
      foundTheme.collection === 'muslim' ? DEFAULT_MUSLIM_COUPLE : DEFAULT_INDIAN_COUPLE;

    const mergedCouple: CoupleDetails = {
      ...fallbackCouple,
      ...(source?.couple || {}),
      storyPhotos:
        source?.couple?.storyPhotos && source.couple.storyPhotos.length > 0
          ? source.couple.storyPhotos.map((ph, idx) => ({
              ...ph,
              url: ph.url || fallbackCouple.storyPhotos[idx % fallbackCouple.storyPhotos.length]?.url || '',
            }))
          : fallbackCouple.storyPhotos,
      previewGuestName: guestNameFromUrl || source?.couple?.previewGuestName || '',
    };

    const mergedBrand: StudioBrand = {
      ...DEFAULT_BRAND,
      ...(source?.brand || {}),
    };

    setResolved({
      theme: foundTheme,
      couple: mergedCouple,
      brand: mergedBrand,
    });
    setLang(mergedCouple.defaultLanguage || 'en');
  }, [slug, guestNameFromUrl]);

  if (!resolved) {
    return (
      <div className="min-h-[100svh] flex items-center justify-center bg-[#141312] text-[#F5EFE2] text-sm">
        Opening royal invitation...
      </div>
    );
  }

  return (
    <div className="relative min-h-[100svh] bg-[#141312]">
      <button
        type="button"
        onClick={onExitGuestMode}
        className="fixed bottom-4 left-4 z-50 hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 text-white/85 hover:text-white border border-white/15 text-[11px] backdrop-blur-md cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Studio
      </button>

      <MobilePreview
        theme={resolved.theme}
        couple={resolved.couple}
        brand={resolved.brand}
        previewLang={lang}
        onChangeLang={setLang}
        inviteSlug={slug}
        fullScreenMode
      />
    </div>
  );
};
