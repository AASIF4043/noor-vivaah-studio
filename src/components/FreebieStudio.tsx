import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  Printer,
  Send,
} from 'lucide-react';
import { CoupleDetails, StudioBrand, WeddingTheme } from '../types';
import { MotifEmblem } from './MotifEmblem';

interface FreebieStudioProps {
  themes: WeddingTheme[];
  theme: WeddingTheme;
  couple: CoupleDetails;
  brand: StudioBrand;
  onSelectTheme: (theme: WeddingTheme) => void;
  onUpdateCouple: (updater: (prev: CoupleDetails) => CoupleDetails) => void;
  onNotify: (message: string) => void;
}

type QrCardType = 'photo-upload' | 'venue-directions';

export const FreebieStudio: React.FC<FreebieStudioProps> = ({
  themes,
  theme,
  couple,
  brand,
  onSelectTheme,
  onUpdateCouple,
  onNotify,
}) => {
  const [cardType, setCardType] = useState<QrCardType>('photo-upload');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [customTitle, setCustomTitle] = useState('');
  const [customSubtitle, setCustomSubtitle] = useState('');
  const [hostedUrl, setHostedUrl] = useState('https://your-invite-link.com');
  const [guestListRaw, setGuestListRaw] = useState(
    theme.collection === 'muslim'
      ? 'Janab Imran Qureshi & Family\nDr. Sana Farooqui & Family\nTariq Uncle & Aunty'
      : 'Mr. & Mrs. Verma & Family\nSharma Chacha Ji & Family\nRohan & Priya'
  );
  const [copiedGuestIdx, setCopiedGuestIdx] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isMuslim = theme.collection === 'muslim';
  const p = theme.palette;

  const targetUrl =
    cardType === 'photo-upload'
      ? couple.photoAlbumUrl || 'https://photos.google.com'
      : couple.mapsLink || 'https://maps.google.com';

  const resolvedTitle =
    customTitle.trim() ||
    (cardType === 'photo-upload'
      ? isMuslim
        ? 'Share Your Candid Duas & Photos'
        : 'Capture the Love · Share Your Photos'
      : isMuslim
        ? 'Venue Directions · Welcome'
        : 'Welcome · Venue Directions');

  const resolvedSubtitle =
    customSubtitle.trim() ||
    (cardType === 'photo-upload'
      ? 'Scan with your phone camera to upload candid moments directly to our wedding album.'
      : `Scan to open instant Google Maps navigation to ${couple.venueName}.`);

  // Generate genuine scannable QR code data URL whenever targetUrl or theme changes
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl || 'https://maps.google.com', {
      width: 520,
      margin: 2,
      color: {
        dark: p.isDark ? '#18181B' : p.text,
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [targetUrl, p.isDark, p.text]);

  // Render high-resolution print-ready PNG on hidden canvas when user clicks Download
  const handleDownloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !qrDataUrl) return;
    const W = 1200;
    const H = 1680;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background fill
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);

    // Outer & inner decorative borders
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.strokeRect(80, 80, W - 160, H - 160);
    ctx.globalAlpha = 1;

    // Top blessing
    ctx.textAlign = 'center';
    ctx.fillStyle = p.accent;
    ctx.font = '500 32px Georgia, serif';
    ctx.fillText(
      isMuslim ? 'BISMILLAH-IR-RAHMAN-IR-RAHIM' : 'SHUBH VIVAAH',
      W / 2,
      175
    );

    // Couple Names
    ctx.fillStyle = p.primary;
    ctx.font = 'italic 600 78px "Playfair Display", Georgia, serif';
    ctx.fillText(`${couple.groomName} & ${couple.brideName}`, W / 2, 285);

    // Date & Venue
    ctx.fillStyle = p.textMuted;
    ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${couple.ceremonyDateDisplay} · ${couple.venueName}`, W / 2, 345);

    // Divider line
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 395);
    ctx.lineTo(W / 2 + 140, 395);
    ctx.stroke();

    // Card Headline
    ctx.fillStyle = p.text;
    ctx.font = '600 44px "Playfair Display", Georgia, serif';
    ctx.fillText(resolvedTitle, W / 2, 485);

    // QR Code white framed card
    const qrSize = 560;
    const qrX = (W - qrSize) / 2;
    const qrY = 555;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 36, qrY - 36, qrSize + 72, qrSize + 72, 28);
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    const img = new Image();
    img.src = qrDataUrl;
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
    ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

    // Instructions below QR
    ctx.fillStyle = p.text;
    ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
    const words = resolvedSubtitle.split(' ');
    let line = '';
    let y = 1265;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > W - 260) {
        ctx.fillText(line, W / 2, y);
        line = word;
        y += 46;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, y);

    // Footer family + copyright
    ctx.fillStyle = p.primary;
    ctx.font = 'italic 500 30px "Playfair Display", Georgia, serif';
    ctx.fillText(couple.closingFamily, W / 2, 1495);

    if (brand.includeCreditInFooter) {
      ctx.fillStyle = p.textMuted;
      ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Complimentary Card by ${brand.copyrightOwner}${
          brand.websiteOrHandle ? ` · ${brand.websiteOrHandle}` : ''
        }`,
        W / 2,
        1565
      );
    }

    const link = document.createElement('a');
    link.download = `${couple.groomName.toLowerCase().replace(/\s+/g, '-')}-${cardType}-qr-card.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
    onNotify('Downloaded Print-Ready 5x7 High-Res QR Card (.png)');
  };

  const guestNames = guestListRaw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const buildGuestUrl = (guest: string) => {
    const cleanBase = hostedUrl.trim().replace(/\/$/, '') || 'https://your-invite-link.com';
    const sep = cleanBase.includes('?') ? '&' : '?';
    return `${cleanBase}${sep}guest=${encodeURIComponent(guest)}`;
  };

  const buildWhatsAppMessage = (guest: string) => {
    const link = buildGuestUrl(guest);
    if (isMuslim) {
      return `Assalamu Alaikum ${guest},\n\nWith the blessings of Allah (SWT), we warmly invite you and your family to grace the Nikah & Walima of ${couple.groomName} & ${couple.brideName} on ${couple.ceremonyDateDisplay}.\n\nOpen your personalized digital invitation here:\n${link}\n\nPlease remember us in your Duas.\n— ${couple.closingFamily}`;
    }
    return `Namaste ${guest},\n\nWith the blessings of Lord Ganesha and our elders, we joyfully invite you and your family to celebrate the wedding of ${couple.groomName} & ${couple.brideName} on ${couple.ceremonyDateDisplay}.\n\nOpen your personalized digital invitation here:\n${link}\n\n${couple.closingFamily}`;
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-10">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* Header */}
      <div className="pb-8 border-b border-[#E6E2DA] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] text-[#7A1F33] mb-2">
            Complimentary High-Value Client Deliverables
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Free Printable QR Cards &amp; Personalized WhatsApp Guest Links
          </h1>
          <p className="mt-3 text-sm text-[#57534E] max-w-2xl leading-relaxed">
            Deliver extra value that competitors charge extra for: hand every couple a theme-matched
            printable 5×7 table-tent QR card (for Candid Guest Photo Uploads or Google Maps Venue
            Directions) plus personalized <code className="font-mono-code text-xs bg-white px-1.5 py-0.5 rounded border border-[#E6E2DA]">?guest=</code> WhatsApp links.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-medium text-[#57534E]">Match Theme:</label>
          <select
            value={theme.id}
            onChange={(e) => {
              const found = themes.find((t) => t.id === e.target.value);
              if (found) onSelectTheme(found);
            }}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#DCD6CB] rounded-lg text-[#18181B] focus:outline-none focus:border-[#7A1F33]"
          >
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.index}. {t.name} ({t.collection === 'muslim' ? 'Muslim' : 'Indian'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SECTION 1: PRINTABLE QR CODE STUDIO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-9 border-b border-[#E6E2DA] items-start">
        {/* Left Controls */}
        <div className="lg:col-span-6 bg-white border border-[#E6E2DA] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              1. Printable QR Code Standee Card
            </h2>
            <p className="text-xs text-[#78716C] mt-1">
              Print on 5×7 ivory card stock and place on wedding reception tables or at the entrance easel.
            </p>
          </div>

          {/* Card Type Switcher */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setCardType('photo-upload');
                setCustomTitle('');
                setCustomSubtitle('');
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                cardType === 'photo-upload'
                  ? 'border-[#7A1F33] bg-[#7A1F33]/[0.04]'
                  : 'border-[#E6E2DA] hover:border-[#B58E4C]'
              }`}
            >
              <Camera className="w-4 h-4 text-[#7A1F33] mb-2" />
              <p className="text-xs font-semibold text-[#18181B]">Guest Photo Album QR</p>
              <p className="text-[11px] text-[#78716C] mt-0.5">
                Guests scan at tables to drop candid photos
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setCardType('venue-directions');
                setCustomTitle('');
                setCustomSubtitle('');
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                cardType === 'venue-directions'
                  ? 'border-[#7A1F33] bg-[#7A1F33]/[0.04]'
                  : 'border-[#E6E2DA] hover:border-[#B58E4C]'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#7A1F33] mb-2" />
              <p className="text-xs font-semibold text-[#18181B]">Venue Directions QR</p>
              <p className="text-[11px] text-[#78716C] mt-0.5">
                Attach to printed boxes for instant Google Maps
              </p>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                {cardType === 'photo-upload'
                  ? 'Shared Google Photos / Drive Album URL'
                  : 'Google Maps Venue URL'}
              </label>
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateCouple((prev) =>
                    cardType === 'photo-upload'
                      ? { ...prev, photoAlbumUrl: val }
                      : { ...prev, mapsLink: val }
                  );
                }}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Card Headline (Optional override)
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={resolvedTitle}
                className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Guest Instructions Below QR
              </label>
              <textarea
                rows={2}
                value={customSubtitle}
                onChange={(e) => setCustomSubtitle(e.target.value)}
                placeholder={resolvedSubtitle}
                className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Print-Ready PNG (1200×1680)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#18181B] bg-white border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Card
            </button>
          </div>
        </div>

        {/* Right Live Printable Card Preview */}
        <div className="lg:col-span-6 flex justify-center">
          <div
            id="printable-qr-area"
            className="w-full max-w-[400px] aspect-[5/7] rounded-2xl p-6 sm:p-8 shadow-xl border flex flex-col items-center justify-between text-center relative overflow-hidden"
            style={{
              background: p.bg,
              borderColor: p.accent,
              color: p.text,
            }}
          >
            {/* Inner ornamental border */}
            <div
              className="absolute inset-3.5 rounded-xl border pointer-events-none opacity-55"
              style={{ borderColor: p.accent }}
            />

            <div className="relative z-10 flex flex-col items-center pt-2">
              <MotifEmblem type={theme.headerEmblem} color={p.accent} size={38} />
              <p
                className={`mt-2 text-[10px] tracking-[0.18em] uppercase ${isMuslim ? 'font-arabic text-sm tracking-normal' : ''}`}
                style={{ color: p.accent }}
              >
                {isMuslim ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' : 'Shubh Vivaah'}
              </p>
              <h3 className="font-display italic text-2xl sm:text-[26px] font-semibold mt-1" style={{ color: p.primary }}>
                {couple.groomName} &amp; {couple.brideName}
              </h3>
              <p className="text-[11px] mt-0.5" style={{ color: p.textMuted }}>
                {couple.ceremonyDateDisplay}
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center my-2">
              <p className="font-display text-base font-semibold mb-3 px-2" style={{ color: p.text }}>
                {resolvedTitle}
              </p>
              <div
                className="p-3 bg-white rounded-xl border-2 shadow-sm"
                style={{ borderColor: p.accent }}
              >
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scannable Wedding QR Code"
                    className="w-40 h-40 sm:w-44 sm:h-44 block"
                  />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-xs text-[#78716C]">
                    Generating QR...
                  </div>
                )}
              </div>
              <p className="text-[11px] leading-relaxed mt-3 max-w-[260px]" style={{ color: p.textMuted }}>
                {resolvedSubtitle}
              </p>
            </div>

            <div className="relative z-10 pb-1">
              <p className="font-display italic text-xs" style={{ color: p.primary }}>
                {couple.closingFamily}
              </p>
              {brand.includeCreditInFooter && (
                <p className="text-[9px] mt-1 opacity-70" style={{ color: p.textMuted }}>
                  Complimentary Card by {brand.copyrightOwner}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: PERSONALIZED WHATSAPP GUEST LINK & MESSAGE GENERATOR */}
      <div className="pt-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              2. Personalized WhatsApp Guest Links
            </h2>
            <p className="text-xs text-[#78716C] mt-1">
              Enter your hosted invite URL and paste guest names—one per line—to generate personalized greeting links with ready-to-send WhatsApp messages.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1">
              Hosted Invitation Website URL
            </label>
            <input
              type="url"
              value={hostedUrl}
              onChange={(e) => setHostedUrl(e.target.value)}
              placeholder="https://aarav-ananya.netlify.app"
              className="w-full px-3 py-2 text-sm font-mono-code border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1">
              Guest Names (One Per Line)
            </label>
            <textarea
              rows={6}
              value={guestListRaw}
              onChange={(e) => setGuestListRaw(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {guestNames.length === 0 ? (
            <div className="p-8 text-center bg-white border border-dashed border-[#DCD6CB] rounded-xl text-sm text-[#78716C]">
              Add at least one guest name on the left to generate personalized links.
            </div>
          ) : (
            guestNames.map((guest, idx) => {
              const link = buildGuestUrl(guest);
              const msg = buildWhatsAppMessage(guest);
              const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
              return (
                <div
                  key={`${guest}-${idx}`}
                  className="bg-white border border-[#E6E2DA] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18181B]">{guest}</p>
                    <p className="font-mono-code text-[11px] text-[#78716C] truncate mt-0.5">
                      {link}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(msg);
                        setCopiedGuestIdx(idx);
                        onNotify(`Copied WhatsApp invite for ${guest}`);
                        window.setTimeout(() => setCopiedGuestIdx(null), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] transition-colors cursor-pointer"
                    >
                      {copiedGuestIdx === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedGuestIdx === idx ? 'Copied' : 'Copy Message'}
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#7A1F33] text-white rounded-lg hover:bg-[#621728] transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      WhatsApp
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
