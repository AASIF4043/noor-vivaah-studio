import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { CoupleDetails, PublishedInviteRecord, StudioBrand, WeddingTheme } from '../types';
import {
  encodePortableInviteUrl,
  publishInviteLocally,
  sanitizeSlug,
  slugifyCouple,
} from '../utils/inviteStore';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: WeddingTheme;
  couple: CoupleDetails;
  brand: StudioBrand;
  onPublished: (record: PublishedInviteRecord) => void;
  onNotify: (msg: string) => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  onClose,
  theme,
  couple,
  brand,
  onPublished,
  onNotify,
}) => {
  const [slug, setSlug] = useState(() => slugifyCouple(couple.groomName, couple.brideName));
  const [guestParam, setGuestParam] = useState('');
  const [publishedRecord, setPublishedRecord] = useState<PublishedInviteRecord | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const defaultSlug = slugifyCouple(couple.groomName, couple.brideName);
      setSlug(defaultSlug);
      setPublishedRecord(null);
      setShareUrl('');
      setQrDataUrl('');
    }
  }, [isOpen, couple.groomName, couple.brideName]);

  const cleanSlug = sanitizeSlug(slug) || slugifyCouple(couple.groomName, couple.brideName);

  const handlePublish = async () => {
    const rec = publishInviteLocally(cleanSlug, theme.id, couple, brand);
    const url = encodePortableInviteUrl(rec.slug, theme.id, couple, brand, guestParam);
    setPublishedRecord(rec);
    setShareUrl(url);
    onPublished(rec);
    onNotify(`Published live link for "${couple.groomName} & ${couple.brideName}"`);

    try {
      const qr = await QRCode.toDataURL(url, {
        width: 480,
        margin: 2,
        color: {
          dark: '#18181B',
          light: '#FFFFFF',
        },
      });
      setQrDataUrl(qr);
    } catch {
      setQrDataUrl('');
    }
  };

  useEffect(() => {
    if (!publishedRecord) return;
    const url = encodePortableInviteUrl(
      publishedRecord.slug,
      theme.id,
      couple,
      brand,
      guestParam
    );
    setShareUrl(url);
    QRCode.toDataURL(url, {
      width: 480,
      margin: 2,
      color: { dark: '#18181B', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => undefined);
  }, [guestParam, publishedRecord, theme.id, couple, brand]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl);
    setCopiedUrl(true);
    onNotify('Copied live guest invitation link');
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${cleanSlug}-wedding-qr.png`;
    a.click();
    onNotify('Downloaded high-resolution QR PNG');
  };

  const whatsappShareHref = shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `${guestParam.trim() ? `Dear ${guestParam.trim()},\n\n` : ''}With love & blessings, you are warmly invited to the wedding of ${couple.groomName} & ${couple.brideName} (${couple.ceremonyDateDisplay}).\n\nTap to open your royal digital invitation:\n${shareUrl}`
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Publish Wedding Invitation Link"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E6E2DA] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE6] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7A1F33]">
              Publish &amp; Share Link
            </p>
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              {couple.groomName} &amp; {couple.brideName} — {theme.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E6E2DA] flex items-center justify-center text-[#57534E] hover:text-[#18181B] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto studio-scroll">
          {/* Custom URL Slug */}
          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1.5">
              Custom Invitation Slug
            </label>
            <div className="flex items-center border border-[#DCD6CB] rounded-lg overflow-hidden bg-[#FAF9F6] focus-within:border-[#7A1F33]">
              <span className="px-3 py-2 text-xs font-mono-code text-[#78716C] border-r border-[#E6E2DA] select-none">
                ?invite=
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="zain-and-aayesha"
                className="flex-1 px-3 py-2 text-sm font-mono-code bg-white text-[#18181B] focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-[#78716C] mt-1.5">
              Portable link embeds the theme, couple details, dress code, travel guide, and music
              settings directly so any guest can open it instantly on their phone.
            </p>
          </div>

          {!publishedRecord ? (
            <button
              type="button"
              onClick={handlePublish}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7A1F33] text-white text-sm font-semibold hover:bg-[#621728] transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              Generate Live Shareable Link &amp; QR Code
            </button>
          ) : (
            <div className="space-y-5">
              {/* Ready Status Banner */}
              <div className="p-4 rounded-xl bg-[#F5F9F5] border border-[#CFE3D2] flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[#2E6F5E] mt-0.5 shrink-0" />
                <div className="text-xs text-[#23473C]">
                  <p className="font-semibold">Live Guest Invitation Ready</p>
                  <p className="mt-0.5 text-[#43685B]">
                    Open it full-screen, send directly on WhatsApp, or print the QR code below.
                  </p>
                </div>
              </div>

              {/* Optional Personalize Guest Name for this share */}
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Personalize for a Specific Guest / Family (Optional)
                </label>
                <input
                  type="text"
                  value={guestParam}
                  onChange={(e) => setGuestParam(e.target.value)}
                  placeholder="e.g. Dr. Farhan & Family (updates link & QR live)"
                  className="w-full px-3 py-2 text-xs border border-[#DCD6CB] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                />
              </div>

              {/* Share URL Copy Bar */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2 text-[11px] font-mono-code bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg text-[#57534E] truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-[#2E2E33] cursor-pointer shrink-0"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* Primary Guest Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={shareUrl}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7A1F33] text-white text-xs font-semibold hover:bg-[#621728] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Full-Screen
                </a>
                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1F7A4D] text-white text-xs font-semibold hover:bg-[#19643F] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Share on WhatsApp
                </a>
              </div>

              {/* Instant Downloadable QR Card */}
              {qrDataUrl && (
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E6E2DA] flex items-center gap-4">
                  <img
                    src={qrDataUrl}
                    alt="Wedding Invitation QR Code"
                    className="w-24 h-24 rounded-lg border border-[#E6E2DA] bg-white p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#18181B]">
                      Scannable Invitation QR Code
                    </p>
                    <p className="text-[11px] text-[#78716C] mt-0.5 leading-relaxed">
                      Print on physical cards or reception entrance stands—guests scan to open this
                      mobile invite immediately.
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadQr}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DCD6CB] text-xs font-medium text-[#18181B] hover:border-[#7A1F33] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#7A1F33]" />
                      Download QR PNG
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
