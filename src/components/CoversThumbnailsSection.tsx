import React, { useState } from 'react';
import {
  Archive,
  Download,
  Image as ImageIcon,
  Loader2,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { StudioBrand } from '../types';
import {
  CoverCustomText,
  MARKETING_COVERS,
  MarketingCoverSpec,
  downloadAllCoversZip,
  downloadBrandedCoverPng,
  downloadCleanCoverJpg,
} from '../utils/coverStudio';

interface CoversThumbnailsSectionProps {
  brand: StudioBrand;
  onNotify: (message: string) => void;
}

export const CoversThumbnailsSection: React.FC<CoversThumbnailsSectionProps> = ({
  brand,
  onNotify,
}) => {
  const [customMap, setCustomMap] = useState<Record<string, CoverCustomText>>(() => {
    const initial: Record<string, CoverCustomText> = {};
    MARKETING_COVERS.forEach((c) => {
      initial[c.id] = {
        kicker: c.defaultKicker,
        headline: c.defaultHeadline,
        subline: c.defaultSubline,
        priceBadge: c.defaultPriceBadge,
      };
    });
    return initial;
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const getCustom = (spec: MarketingCoverSpec): CoverCustomText =>
    customMap[spec.id] || {
      kicker: spec.defaultKicker,
      headline: spec.defaultHeadline,
      subline: spec.defaultSubline,
      priceBadge: spec.defaultPriceBadge,
    };

  const updateField = (id: string, field: keyof CoverCustomText, value: string) => {
    setCustomMap((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const resetCover = (spec: MarketingCoverSpec) => {
    setCustomMap((prev) => ({
      ...prev,
      [spec.id]: {
        kicker: spec.defaultKicker,
        headline: spec.defaultHeadline,
        subline: spec.defaultSubline,
        priceBadge: spec.defaultPriceBadge,
      },
    }));
  };

  const handleDownloadBranded = async (spec: MarketingCoverSpec) => {
    const key = `${spec.id}-branded`;
    setBusyKey(key);
    try {
      await downloadBrandedCoverPng(spec, getCustom(spec), brand);
      onNotify(`Downloaded branded PNG: ${spec.name}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadClean = async (spec: MarketingCoverSpec) => {
    const key = `${spec.id}-clean`;
    setBusyKey(key);
    try {
      await downloadCleanCoverJpg(spec);
      onNotify(`Downloaded clean artwork JPG: ${spec.name}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadAllZip = async () => {
    setBusyKey('all-zip');
    try {
      await downloadAllCoversZip(customMap, brand);
      onNotify('Downloaded All 6 Covers & Thumbnails Pack (.zip)');
    } finally {
      setBusyKey(null);
    }
  };

  const banners = MARKETING_COVERS.filter((c) => c.width > c.height);
  const verticalsAndSquare = MARKETING_COVERS.filter((c) => c.width <= c.height);

  const renderPreviewOverlay = (spec: MarketingCoverSpec, text: CoverCustomText) => {
    const headlines = text.headline.split('\n').filter((l) => l.trim());
    const subs = text.subline.split('\n').filter((l) => l.trim());

    if (spec.layoutZone === 'left-light') {
      return (
        <div
          className="absolute inset-0 flex flex-col justify-center px-5 py-4 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(250,247,240,0.96) 0%, rgba(250,247,240,0.86) 38%, rgba(250,247,240,0) 60%)',
          }}
        >
          <div className="max-w-[54%]">
            <p className="text-[7px] font-bold tracking-[0.14em] text-[#B58E4C] uppercase truncate">
              {text.kicker}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#7A1F33] leading-[1.12] mt-1">
              {headlines.map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h3>
            <div className="w-8 h-[2px] bg-[#B58E4C] my-1.5" />
            <p className="text-[8px] text-[#3F3A36] leading-snug line-clamp-2">{subs[0]}</p>
            <span className="inline-block mt-2 px-2.5 py-1 rounded-md bg-[#7A1F33] text-[#FFFDF8] text-[9px] font-bold">
              {text.priceBadge}
            </span>
          </div>
        </div>
      );
    }

    if (spec.layoutZone === 'center-left-plaque') {
      return (
        <div className="absolute inset-0 flex items-center pointer-events-none">
          <div className="ml-[21%] w-[36%] rounded-xl border border-[#B58E4C]/80 bg-[#FDF9F2]/92 px-3 py-3 text-center shadow-sm">
            <p className="text-[6.5px] font-bold tracking-[0.12em] text-[#B58E4C] uppercase truncate">
              {text.kicker}
            </p>
            <h3 className="font-display text-sm sm:text-base font-bold text-[#7A1F33] leading-tight mt-1">
              {headlines.map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h3>
            <p className="text-[7.5px] text-[#4A3F38] mt-1 leading-snug line-clamp-2">{subs[0]}</p>
            <span className="inline-block mt-2 px-2 py-0.5 rounded bg-[#7A1F33] text-[#FFFDF8] text-[8px] font-bold">
              {text.priceBadge}
            </span>
          </div>
        </div>
      );
    }

    if (spec.layoutZone === 'left-emerald') {
      return (
        <div
          className="absolute inset-0 flex flex-col justify-center px-5 py-4 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #041A13 0%, rgba(5,29,21,0.97) 44%, rgba(5,29,21,0) 56%)',
          }}
        >
          <div className="max-w-[52%]">
            <p className="text-[7px] font-bold tracking-[0.14em] text-[#DFBE72] uppercase truncate">
              {text.kicker}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#FAF5EB] leading-[1.12] mt-1">
              {headlines.map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h3>
            <div className="w-8 h-[2px] bg-[#DFBE72] my-1.5" />
            <p className="text-[8px] text-[#E5DEC9] leading-snug line-clamp-2">{subs[0]}</p>
            <span className="inline-block mt-2 px-2.5 py-1 rounded-md bg-[#DFBE72] text-[#072219] text-[9px] font-bold">
              {text.priceBadge}
            </span>
          </div>
        </div>
      );
    }

    if (spec.layoutZone === 'top-reels') {
      return (
        <>
          <div
            className="absolute inset-x-0 top-0 h-[44%] flex flex-col items-center justify-start pt-5 px-4 text-center pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(22,12,14,0.82) 0%, rgba(22,12,14,0.42) 65%, rgba(22,12,14,0) 100%)',
            }}
          >
            <p className="text-[8px] font-bold tracking-[0.14em] text-[#F3DFB8] uppercase">
              {text.kicker}
            </p>
            <h3 className="font-display text-xl font-bold text-white leading-tight mt-1">
              {headlines.map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h3>
            <span className="mt-2 px-3 py-0.5 rounded-full bg-[#7A1F33] border border-[#F3DFB8] text-[#FFFDF8] text-[9px] font-bold">
              {text.priceBadge}
            </span>
          </div>
          <div
            className="absolute inset-x-0 bottom-0 h-[20%] flex flex-col items-center justify-end pb-4 px-4 text-center pointer-events-none"
            style={{
              background:
                'linear-gradient(0deg, rgba(22,12,14,0.82) 0%, rgba(22,12,14,0) 100%)',
            }}
          >
            <p className="text-[9px] font-semibold text-[#FFFDF8] leading-snug">{subs[0]}</p>
          </div>
        </>
      );
    }

    if (spec.layoutZone === 'top-pinterest') {
      return (
        <div
          className="absolute inset-x-0 top-0 h-[42%] flex flex-col items-center justify-start pt-4 px-4 text-center pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,246,239,0.94) 0%, rgba(250,246,239,0.78) 72%, rgba(250,246,239,0) 100%)',
          }}
        >
          <p className="text-[7.5px] font-bold tracking-[0.14em] text-[#9A7434] uppercase">
            {text.kicker}
          </p>
          <h3 className="font-display text-lg font-bold text-[#6E1B2E] leading-tight mt-1">
            {headlines.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </h3>
          <p className="text-[8.5px] text-[#3F3A36] mt-1">{subs[0]}</p>
          <span className="mt-2 px-3 py-0.5 rounded-full bg-[#7A1F33] text-[#FFFDF8] text-[8px] font-bold">
            {text.priceBadge}
          </span>
        </div>
      );
    }

    // top-square
    return (
      <>
        <div
          className="absolute inset-x-0 top-0 h-[28%] flex flex-col items-center justify-start pt-3.5 px-3 text-center pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(26,12,16,0.88) 0%, rgba(26,12,16,0.45) 75%, rgba(26,12,16,0) 100%)',
          }}
        >
          <p className="text-[7.5px] font-bold tracking-[0.14em] text-[#F3DFB8] uppercase">
            {text.kicker}
          </p>
          <h3 className="font-display text-base font-bold text-white leading-tight mt-0.5">
            {headlines[0]}
          </h3>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[24%] flex flex-col items-center justify-end pb-3.5 px-3 text-center pointer-events-none"
          style={{
            background:
              'linear-gradient(0deg, rgba(26,12,16,0.88) 0%, rgba(26,12,16,0) 100%)',
          }}
        >
          <span className="px-3 py-0.5 rounded-full bg-[#DFBE72] text-[#1C0D12] text-[9px] font-bold">
            {text.priceBadge}
          </span>
          <p className="text-[8px] text-[#F5EFE2] mt-1">{subs[0]}</p>
        </div>
      </>
    );
  };

  const renderCard = (spec: MarketingCoverSpec, aspectClass: string) => {
    const custom = getCustom(spec);
    const isEditing = editingId === spec.id;
    const isBrandedBusy = busyKey === `${spec.id}-branded`;
    const isCleanBusy = busyKey === `${spec.id}-clean`;

    return (
      <div
        key={spec.id}
        className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden flex flex-col justify-between"
      >
        <div>
          {/* Live High-Res Artwork Preview Stage */}
          <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#EFECE6]`}>
            <img
              src={spec.imageSrc}
              alt={spec.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {renderPreviewOverlay(spec, custom)}
          </div>

          {/* Card Info & Optional Inline Text Editor */}
          <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#18181B] leading-snug">
                  {spec.name}
                </h3>
                <p className="text-[11px] text-[#78716C] mt-0.5">
                  {spec.platform} · {spec.ratioLabel} ({spec.width}×{spec.height})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(isEditing ? null : spec.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#57534E] bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                {isEditing ? 'Done' : 'Edit Text'}
              </button>
            </div>

            {isEditing && (
              <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] space-y-2.5 text-xs">
                <div>
                  <label className="block text-[10px] font-semibold text-[#57534E] mb-1">
                    Top Kicker
                  </label>
                  <input
                    type="text"
                    value={custom.kicker}
                    onChange={(e) => updateField(spec.id, 'kicker', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD6CB] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#57534E] mb-1">
                    Headline (Press Enter for 2 lines)
                  </label>
                  <textarea
                    rows={2}
                    value={custom.headline}
                    onChange={(e) => updateField(spec.id, 'headline', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD6CB] rounded-lg focus:outline-none focus:border-[#7A1F33] resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#57534E] mb-1">
                      Subline
                    </label>
                    <input
                      type="text"
                      value={custom.subline}
                      onChange={(e) => updateField(spec.id, 'subline', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD6CB] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#57534E] mb-1">
                      Price / Tag
                    </label>
                    <input
                      type="text"
                      value={custom.priceBadge}
                      onChange={(e) => updateField(spec.id, 'priceBadge', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD6CB] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => resetCover(spec)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#78716C] hover:text-[#7A1F33] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset default text
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Download Buttons */}
        <div className="px-4 pb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isBrandedBusy}
            onClick={() => handleDownloadBranded(spec)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {isBrandedBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Branded PNG
          </button>

          <button
            type="button"
            disabled={isCleanBusy}
            onClick={() => handleDownloadClean(spec)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-medium text-[#18181B] bg-[#FAF9F6] border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {isCleanBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7A1F33]" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#7A1F33]" />
            )}
            Clean JPG
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden">
      <div className="px-6 py-5 border-b border-[#EFECE6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B58E4C]">
            Ready-to-Upload Storefront &amp; Social Artworks
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#18181B] mt-1">
            Product Covers &amp; Viral Thumbnails Studio (6 Formats)
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            Download full-resolution <strong>Branded PNGs</strong> (with editable headlines &amp; ₹
            pricing) or <strong>Clean Textless JPGs</strong> for SuperProfile, OwnStreet, Gumroad,
            Payhip, Instagram Reels &amp; Pinterest.
          </p>
        </div>

        <button
          type="button"
          disabled={busyKey === 'all-zip'}
          onClick={handleDownloadAllZip}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#18181B] rounded-xl hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {busyKey === 'all-zip' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Archive className="w-4 h-4" />
          )}
          {busyKey === 'all-zip'
            ? 'Packaging 12 High-Res Files...'
            : 'Download All 6 Covers & Thumbnails (.ZIP)'}
        </button>
      </div>

      <div className="p-6 bg-[#FCFBF9] space-y-6">
        {/* Row 1: 3 Storefront 16:9 Banners */}
        <div>
          <p className="text-xs font-semibold text-[#57534E] mb-3">
            Storefront Product Covers (16:9 — SuperProfile · Gumroad · Payhip · OwnStreet)
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {banners.map((spec) => renderCard(spec, 'aspect-video'))}
          </div>
        </div>

        {/* Row 2: Reels (9:16), Pinterest (2:3), Square Store Thumb (1:1) */}
        <div className="pt-2 border-t border-[#EFECE6]">
          <p className="text-xs font-semibold text-[#57534E] mb-3">
            Social &amp; Marketplace Thumbnails (Instagram Reels 9:16 · Pinterest Pin 2:3 · Square
            Storefront 1:1)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            {verticalsAndSquare.map((spec) =>
              renderCard(
                spec,
                spec.id === 'instagram-reels-cover'
                  ? 'aspect-[9/16] max-h-[420px]'
                  : spec.id === 'pinterest-pin-cover'
                    ? 'aspect-[2/3] max-h-[420px]'
                    : 'aspect-square max-h-[420px]'
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
