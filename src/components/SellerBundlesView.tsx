import React, { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Clapperboard,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  FolderDown,
  Loader2,
  NotebookPen,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { CoupleDetails, StudioBrand, WeddingTheme } from '../types';
import {
  SELLER_BUNDLES,
  SellerBundleId,
  SellerBundleSpec,
  buildBonusQrToolHtml,
  buildStoreListingCopy,
  downloadBundleNotionCsv,
  downloadBundleNotionMd,
  downloadBundlePdf,
  downloadBundleZip,
  getBundleThemes,
} from '../utils/bundleExporter';
import { VEO_VIDEO_PROMPTS, buildVeoVideoKitText } from '../utils/veoPrompts';
import { CoversThumbnailsSection } from './CoversThumbnailsSection';

interface SellerBundlesViewProps {
  themes: WeddingTheme[];
  indianCouple: CoupleDetails;
  muslimCouple: CoupleDetails;
  brand: StudioBrand;
  onNotify: (message: string) => void;
}

export const SellerBundlesView: React.FC<SellerBundlesViewProps> = ({
  themes,
  indianCouple,
  muslimCouple,
  brand,
  onNotify,
}) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [selectedCopyPack, setSelectedCopyPack] = useState<SellerBundleId>('pro-all-36');
  const [copiedListing, setCopiedListing] = useState(false);
  const [veoStage, setVeoStage] = useState<'hook' | 'body' | 'cta'>('hook');
  const [copiedVeoId, setCopiedVeoId] = useState<string | null>(null);

  const activeListingBundle = useMemo(
    () => SELLER_BUNDLES.find((b) => b.id === selectedCopyPack) || SELLER_BUNDLES[2],
    [selectedCopyPack]
  );

  const listingCopyText = useMemo(
    () => buildStoreListingCopy(activeListingBundle, brand),
    [activeListingBundle, brand]
  );

  const filteredVeoPrompts = useMemo(
    () => VEO_VIDEO_PROMPTS.filter((p) => p.stage === veoStage),
    [veoStage]
  );

  const handleCopyVeoPrompt = (id: string, text: string, title: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedVeoId(id);
    onNotify(`Copied Veo prompt: ${title}`);
    window.setTimeout(() => {
      setCopiedVeoId((curr) => (curr === id ? null : curr));
    }, 1800);
  };

  const handleDownloadVeoKit = () => {
    const content = buildVeoVideoKitText(brand);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Veo-Instagram-Pinterest-Viral-Video-Prompts.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    onNotify('Downloaded full Veo Video Prompt Kit (.txt)');
  };

  const handleDownloadPdf = (bundle: SellerBundleSpec) => {
    const key = `${bundle.id}-pdf`;
    setBusyKey(key);
    window.setTimeout(() => {
      try {
        downloadBundlePdf(bundle, themes, indianCouple, muslimCouple, brand);
        onNotify(`Downloaded ${bundle.title} PDF (.pdf)`);
      } finally {
        setBusyKey(null);
      }
    }, 40);
  };

  const handleDownloadNotionMd = (bundle: SellerBundleSpec) => {
    downloadBundleNotionMd(bundle, themes, indianCouple, muslimCouple, brand);
    onNotify(`Downloaded ${bundle.title} Notion Hub (.md)`);
  };

  const handleDownloadNotionCsv = (bundle: SellerBundleSpec) => {
    downloadBundleNotionCsv(bundle, themes, indianCouple, muslimCouple, brand);
    onNotify(`Downloaded ${bundle.title} Notion Database (.csv)`);
  };

  const handleDownloadZip = async (bundle: SellerBundleSpec) => {
    const key = `${bundle.id}-zip`;
    setBusyKey(key);
    try {
      await downloadBundleZip(bundle, themes, indianCouple, muslimCouple, brand);
      onNotify(`Downloaded ${bundle.title} Complete ZIP (.zip)`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadStandaloneQrHtml = () => {
    const html = buildBonusQrToolHtml(brand);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Printable-QR-Standee-Generator.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    onNotify('Downloaded standalone Bonus QR Standee Tool (.html)');
  };

  const handleCopyListing = () => {
    navigator.clipboard?.writeText(listingCopyText);
    setCopiedListing(true);
    onNotify(`Copied storefront sales copy for ${activeListingBundle.title}`);
    window.setTimeout(() => setCopiedListing(false), 2000);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-10 space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-7 border-b border-[#E6E2DA]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B58E4C]">
            Ready-to-Sell Digital Product Packs
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] mt-1.5 tracking-tight">
            PDF, Notion &amp; ZIP Seller Bundles
          </h1>
          <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
            Download all three commercial packs separately—ready to upload directly to{' '}
            <strong className="text-[#18181B] font-medium">
              SuperProfile, OwnStreet, Gumroad, Payhip, and PromptBase
            </strong>
            . Every file is automatically stamped with your brand copyright (
            <strong className="text-[#18181B] font-medium">
              {brand.copyrightOwner || brand.studioName}
            </strong>
            ).
          </p>
        </div>

        <div className="text-xs text-[#57534E] bg-white border border-[#E6E2DA] rounded-xl px-4 py-3 shrink-0">
          <p className="font-semibold text-[#18181B]">Included in Every Complete .ZIP:</p>
          <p className="mt-1">PDF Book + Notion (.md &amp; .csv) + Individual .txt Prompts + Sales Copy</p>
        </div>
      </div>

      {/* 3 Separate Bundle Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {SELLER_BUNDLES.map((bundle) => {
          const count = getBundleThemes(bundle.id, themes).length;
          const isPro = bundle.id === 'pro-all-36';
          const isPdfBusy = busyKey === `${bundle.id}-pdf`;
          const isZipBusy = busyKey === `${bundle.id}-zip`;

          return (
            <div
              key={bundle.id}
              className={`rounded-2xl border bg-white flex flex-col justify-between overflow-hidden transition-shadow ${
                isPro
                  ? 'border-[#B58E4C] shadow-lg ring-1 ring-[#B58E4C]/30'
                  : 'border-[#E6E2DA] hover:shadow-md'
              }`}
            >
              <div>
                {/* Top Banner Strip */}
                <div
                  className={`px-6 py-4 border-b ${
                    isPro
                      ? 'bg-[#7A1F33] text-white border-[#621728]'
                      : 'bg-[#FAF8F3] text-[#18181B] border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                        isPro ? 'text-[#F3DFB8]' : 'text-[#B58E4C]'
                      }`}
                    >
                      {bundle.badge}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isPro ? 'text-white' : 'text-[#7A1F33]'
                      }`}
                    >
                      {count} Prompts
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold mt-1.5 leading-snug">
                    {bundle.title}
                  </h2>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isPro ? 'text-white/85' : 'text-[#57534E]'
                    }`}
                  >
                    {bundle.subtitle}
                  </p>
                </div>

                {/* Pricing & Highlights */}
                <div className="p-6 space-y-5">
                  <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#EFECE6]">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#78716C] block">
                        Suggested Retail Price
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="font-display text-3xl font-bold text-[#18181B]">
                          {bundle.priceInr}
                        </span>
                        <span className="text-xs text-[#78716C]">
                          / {bundle.priceUsd} Global
                        </span>
                      </div>
                    </div>
                    {bundle.includesBonusQr && (
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1F33]">
                          <Sparkles className="w-3.5 h-3.5 text-[#B58E4C]" />
                          + Bonus QR Tool
                        </span>
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2.5 text-xs text-[#3F3F46] leading-relaxed">
                    {bundle.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#7A1F33] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Download Actions */}
              <div className="px-6 pb-6 pt-2 space-y-2.5">
                {/* Primary: Complete Ready-to-Upload ZIP */}
                <button
                  type="button"
                  disabled={isZipBusy}
                  onClick={() => handleDownloadZip(bundle)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60 ${
                    isPro
                      ? 'bg-[#7A1F33] text-white hover:bg-[#621728]'
                      : 'bg-[#18181B] text-white hover:bg-[#27272A]'
                  }`}
                >
                  {isZipBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Archive className="w-4 h-4" />
                  )}
                  {isZipBusy
                    ? 'Packaging Complete ZIP...'
                    : `Download Complete ZIP (${count} Prompts${bundle.includesBonusQr ? ' + QR Tool' : ''})`}
                </button>

                {/* Secondary Row: PDF + Notion (.md) + Notion DB (.csv) */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={isPdfBusy}
                    onClick={() => handleDownloadPdf(bundle)}
                    className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-xl text-[#18181B] hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isPdfBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7A1F33]" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-[#7A1F33]" />
                    )}
                    <span>PDF Book</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadNotionMd(bundle)}
                    className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-xl text-[#18181B] hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors cursor-pointer"
                  >
                    <NotebookPen className="w-3.5 h-3.5 text-[#7A1F33]" />
                    <span>Notion .md</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadNotionCsv(bundle)}
                    className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 text-[11px] font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-xl text-[#18181B] hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#7A1F33]" />
                    <span>Notion .csv</span>
                  </button>
                </div>

                {bundle.includesBonusQr && (
                  <button
                    type="button"
                    onClick={handleDownloadStandaloneQrHtml}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-medium text-[#7A1F33] bg-[#FDF9F1] border border-[#E6D5B3] rounded-xl hover:bg-[#FAF1E0] transition-colors cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Download Standalone Bonus QR Tool (.html) Separately
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* PRODUCT COVERS & SOCIAL THUMBNAILS STUDIO */}
      <CoversThumbnailsSection brand={brand} onNotify={onNotify} />

      {/* Notion Import & Storefront Upload Guide + Ready-to-Paste Sales Copy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FolderDown className="w-4 h-4 text-[#7A1F33]" />
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              Quick Upload Checklist
            </h2>
          </div>

          <div className="space-y-4 text-xs text-[#57534E] leading-relaxed">
            <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
              <p className="font-semibold text-[#18181B]">1. Notion Template Link (Optional)</p>
              <p className="mt-1">
                Open Notion &rarr; Click <strong>Import &rarr; Markdown &amp; CSV</strong> &rarr;
                upload both <code>Notion-Hub.md</code> and <code>Notion-Database.csv</code>. Turn on{' '}
                <strong>Share &rarr; Publish &rarr; Allow duplicate as template</strong> to also
                give buyers a live Notion duplicate link!
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
              <p className="font-semibold text-[#18181B]">2. SuperProfile &amp; OwnStreet (India)</p>
              <p className="mt-1">
                Create 3 separate products: <strong>20 Indian Bundle (₹249)</strong>,{' '}
                <strong>10 Muslim Nikah Pack (₹199)</strong>, and{' '}
                <strong>All 36 Pro Pack + Bonus QR Tool (₹499)</strong>. Upload each pack&apos;s{' '}
                <strong>Complete .ZIP</strong> (or direct <strong>PDF Book</strong>) as the digital
                delivery file.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
              <p className="font-semibold text-[#18181B]">3. Gumroad, Payhip &amp; PromptBase</p>
              <p className="mt-1">
                Upload the same Complete .ZIP files on Gumroad &amp; Payhip at{' '}
                <strong>$9 / $12 / $24</strong>. For PromptBase, open the{' '}
                <code>03-Individual-Prompts-TXT</code> folder inside the ZIP and list your best
                Royal Cinema prompts individually at <strong>$4.99</strong> each.
              </p>
            </div>
          </div>
        </div>

        {/* Ready-to-Paste Sales Copy */}
        <div className="lg:col-span-7 bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#18181B]">
                Storefront Listing Copy &amp; Auto-DM Script
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                Ready to paste directly into SuperProfile, OwnStreet, Gumroad, Payhip &amp; Instagram
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-[#EFECE5] rounded-lg text-xs">
              {(
                [
                  { id: 'indian-20', label: '20 Indian' },
                  { id: 'muslim-10', label: '10 Muslim' },
                  { id: 'pro-all-36', label: 'All 36 (₹499)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCopyPack(tab.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCopyPack === tab.id
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 bg-[#FCFBF9]">
            <pre className="font-mono-code text-[11.5px] leading-relaxed text-[#27272A] whitespace-pre-wrap max-h-[340px] overflow-y-auto studio-scroll pr-2 select-all">
              {listingCopyText}
            </pre>
          </div>

          <div className="px-6 py-3.5 bg-white border-t border-[#EFECE6] flex items-center justify-between gap-3">
            <span className="text-xs text-[#78716C]">
              Includes Product Title, Description, Bullet Points &amp; Instagram Auto-DM Script
            </span>
            <button
              type="button"
              onClick={handleCopyListing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedListing ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedListing ? 'Copied Sales Copy' : 'Copy Sales Copy'}
            </button>
          </div>
        </div>
      </div>

      {/* GOOGLE VEO VIRAL VIDEO PROMPT STUDIO (INSTAGRAM REELS & PINTEREST PINS) */}
      <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EFECE6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#B58E4C]">
              <Clapperboard className="w-4 h-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                Google Veo 9:16 Viral Video Prompt Kit
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#18181B] mt-1">
              Instagram Reels &amp; Pinterest Video Prompts (Mix &amp; Match 125+ Videos)
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              Combine any <strong>1 Hook (0–3s)</strong> + <strong>1–2 Body scenes (3–10s)</strong> +{' '}
              <strong>1 CTA ending (10–14s)</strong> in Google Veo for high-converting vertical
              Reels &amp; Pinterest Video Pins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="inline-flex items-center p-1 bg-[#EFECE5] rounded-lg text-xs">
              {(
                [
                  { id: 'hook', label: '5 Hooks (0–3s)' },
                  { id: 'body', label: '5 Body Scenes (3–10s)' },
                  { id: 'cta', label: '5 CTAs (10–14s)' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setVeoStage(st.id)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    veoStage === st.id
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDownloadVeoKit}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download All 15 Veo Prompts (.txt)
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FCFBF9]">
          {filteredVeoPrompts.map((item) => {
            const isCopied = copiedVeoId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white border border-[#E6E2DA] rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#18181B] leading-snug">
                      {item.title}
                    </h3>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A1F33] shrink-0">
                      {item.platformFocus}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#EFECE6] text-[11px] space-y-1">
                    <p className="text-[#18181B]">
                      <span className="font-semibold text-[#7A1F33]">On-Screen Text:</span>{' '}
                      {item.overlayText}
                    </p>
                    <p className="text-[#57534E]">
                      <span className="font-semibold text-[#18181B]">Audio Cue:</span>{' '}
                      {item.audioCue}
                    </p>
                  </div>

                  <p className="font-mono-code text-[11px] leading-relaxed text-[#3F3F46] bg-[#FAF9F6] border border-[#EFECE6] rounded-lg p-3 select-all">
                    {item.veoPrompt}
                  </p>
                </div>

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyVeoPrompt(item.id, item.veoPrompt, item.title)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#18181B] bg-white border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-[#7A1F33]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {isCopied ? 'Copied Veo Prompt' : 'Copy Veo Prompt'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
