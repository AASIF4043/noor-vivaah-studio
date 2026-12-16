import React from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { DEFAULT_BRAND } from '../data/defaults';
import { StudioBrand } from '../types';

interface BrandSettingsViewProps {
  brand: StudioBrand;
  onUpdateBrand: (brand: StudioBrand) => void;
  onNotify: (message: string) => void;
}

export const BrandSettingsView: React.FC<BrandSettingsViewProps> = ({
  brand,
  onUpdateBrand,
  onNotify,
}) => {
  return (
    <div className="max-w-[820px] mx-auto px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#E6E2DA]">
        <p className="text-xs font-medium tracking-[0.14em] text-[#7A1F33] mb-2">
          Copyright &amp; White-Label Ownership
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#18181B]">
          Studio Brand &amp; Copyright Settings
        </h1>
        <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
          Configure your business name and copyright line once. It automatically stamps into all 30
          generated prompts, exported single-file HTML wedding invites, and printable client QR cards.
        </p>
      </div>

      <div className="mt-8 bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1.5">
              Studio / Business Name
            </label>
            <input
              type="text"
              value={brand.studioName}
              onChange={(e) => onUpdateBrand({ ...brand, studioName: e.target.value })}
              placeholder="e.g. Royal Shaadi Digitals"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1.5">
              Copyright Owner Name
            </label>
            <input
              type="text"
              value={brand.copyrightOwner}
              onChange={(e) => onUpdateBrand({ ...brand, copyrightOwner: e.target.value })}
              placeholder="e.g. Aasif Creative Studio"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1.5">
              Instagram Handle or Website
            </label>
            <input
              type="text"
              value={brand.websiteOrHandle}
              onChange={(e) => onUpdateBrand({ ...brand, websiteOrHandle: e.target.value })}
              placeholder="@yourstudio"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1.5">
              Studio WhatsApp Contact
            </label>
            <input
              type="text"
              value={brand.whatsappNumber}
              onChange={(e) => onUpdateBrand({ ...brand, whatsappNumber: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#18181B]">
              Include subtle studio copyright credit in footers
            </p>
            <p className="text-xs text-[#78716C] mt-0.5">
              Turn off for 100% white-label client delivery without your studio name at the bottom.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={brand.includeCreditInFooter}
            onClick={() =>
              onUpdateBrand({ ...brand, includeCreditInFooter: !brand.includeCreditInFooter })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
              brand.includeCreditInFooter ? 'bg-[#7A1F33]' : 'bg-[#D6D3CD]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                brand.includeCreditInFooter ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#7A1F33] shrink-0 mt-0.5" />
          <div className="text-xs text-[#57534E] leading-relaxed">
            <p className="font-semibold text-[#18181B]">Live Footer Preview:</p>
            <p className="mt-1 font-mono-code text-[11px] text-[#18181B]">
              {brand.includeCreditInFooter
                ? `© ${new Date().getFullYear()} ${brand.copyrightOwner || 'Your Studio'}${
                    brand.websiteOrHandle ? ` · ${brand.websiteOrHandle}` : ''
                  }`
                : 'White-label mode active — only couple family names appear in the footer.'}
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onUpdateBrand(DEFAULT_BRAND);
              onNotify('Reset studio brand settings to defaults');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Defaults
          </button>

          <button
            type="button"
            onClick={() => onNotify('Brand & copyright settings saved automatically')}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
