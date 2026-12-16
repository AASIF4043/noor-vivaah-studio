import JSZip from 'jszip';
import proBundleCoverImg from '../assets/images/pro_bundle_cover_1797313639939.jpg';
import indianBundleCoverImg from '../assets/images/indian_bundle_cover_1797313639095.jpg';
import muslimNikahCoverImg from '../assets/images/muslim_nikah_cover_1797313640932.jpg';
import reelsViralCoverImg from '../assets/images/reels_viral_cover_1797313641714.jpg';
import pinterestPinCoverImg from '../assets/images/pinterest_pin_cover_1797313644130.jpg';
import squareStoreThumbImg from '../assets/images/square_store_thumb_1797313645969.jpg';
import { StudioBrand } from '../types';

export type CoverLayoutZone = 'left-light' | 'center-left-plaque' | 'left-emerald' | 'top-reels' | 'top-pinterest' | 'top-square';

export interface MarketingCoverSpec {
  id: string;
  name: string;
  platform: string;
  ratioLabel: string;
  width: number;
  height: number;
  imageSrc: string;
  layoutZone: CoverLayoutZone;
  defaultKicker: string;
  defaultHeadline: string;
  defaultSubline: string;
  defaultPriceBadge: string;
  fileSlug: string;
}

export const MARKETING_COVERS: MarketingCoverSpec[] = [
  {
    id: 'pro-bundle-banner',
    name: 'All 36 Pro Bundle Cover',
    platform: 'SuperProfile · Gumroad · Payhip',
    ratioLabel: '16:9 Banner',
    width: 1920,
    height: 1080,
    imageSrc: proBundleCoverImg,
    layoutZone: 'left-light',
    defaultKicker: 'PRO MEGA BUNDLE · PDF + NOTION + ZIP',
    defaultHeadline: 'All 36 Wedding\nWebsite Prompts',
    defaultSubline: '20 Indian + 10 Muslim Nikah + 6 Royal Cinema\n+ Bonus Printable QR Standee Tool',
    defaultPriceBadge: '₹499  ·  $24',
    fileSlug: '01-Pro-All-36-Bundle-Cover-16x9',
  },
  {
    id: 'indian-bundle-banner',
    name: '20 Indian Wedding Bundle Cover',
    platform: 'SuperProfile · Gumroad · OwnStreet',
    ratioLabel: '16:9 Banner',
    width: 1920,
    height: 1080,
    imageSrc: indianBundleCoverImg,
    layoutZone: 'center-left-plaque',
    defaultKicker: 'INDIAN HERITAGE COLLECTION',
    defaultHeadline: '20 Indian Wedding\nWebsite Prompts',
    defaultSubline: 'Animated Doors · Hindi/English Toggle\nShehnai Audio · WhatsApp Guest Links',
    defaultPriceBadge: '₹249  ·  $12',
    fileSlug: '02-Indian-20-Bundle-Cover-16x9',
  },
  {
    id: 'muslim-nikah-banner',
    name: '10 Muslim Nikah Pack Cover',
    platform: 'SuperProfile · Gumroad · OwnStreet',
    ratioLabel: '16:9 Banner',
    width: 1920,
    height: 1080,
    imageSrc: muslimNikahCoverImg,
    layoutZone: 'left-emerald',
    defaultKicker: 'NIKAH · DHOLKI · WALIMA',
    defaultHeadline: '10 Muslim Nikah\nWebsite Prompts',
    defaultSubline: '100% Islamic Motifs · Urdu & English\nSufi & Nasheed Variants · Live Duas Wall',
    defaultPriceBadge: '₹199  ·  $9',
    fileSlug: '03-Muslim-10-Nikah-Cover-16x9',
  },
  {
    id: 'instagram-reels-cover',
    name: 'Instagram Reels Cover',
    platform: 'Instagram Reels · Stories · Shorts',
    ratioLabel: '9:16 Vertical',
    width: 1080,
    height: 1920,
    imageSrc: reelsViralCoverImg,
    layoutZone: 'top-reels',
    defaultKicker: 'NO CODING · 5 MIN SETUP',
    defaultHeadline: '₹50,000 Royal\nWedding Invite',
    defaultSubline: 'Comment "WEDDING" for All 36 Prompts',
    defaultPriceBadge: 'JUST ₹499',
    fileSlug: '04-Instagram-Reels-Cover-9x16',
  },
  {
    id: 'pinterest-pin-cover',
    name: 'Pinterest Pin Thumbnail',
    platform: 'Pinterest Video & Idea Pin',
    ratioLabel: '2:3 Vertical',
    width: 1000,
    height: 1500,
    imageSrc: pinterestPinCoverImg,
    layoutZone: 'top-pinterest',
    defaultKicker: 'INDIAN & MUSLIM DIGITAL INVITES',
    defaultHeadline: '36 Animated Wedding\nWebsite Prompts',
    defaultSubline: 'Includes Free Printable Photo QR Standee Tool',
    defaultPriceBadge: 'PDF · NOTION · ZIP',
    fileSlug: '05-Pinterest-Pin-Cover-2x3',
  },
  {
    id: 'square-store-thumb',
    name: 'Storefront & PromptBase Thumb',
    platform: 'OwnStreet · PromptBase · IG Post',
    ratioLabel: '1:1 Square',
    width: 1080,
    height: 1080,
    imageSrc: squareStoreThumbImg,
    layoutZone: 'top-square',
    defaultKicker: '36 LUXURY THEMES + FREE QR TOOL',
    defaultHeadline: 'Royal Wedding Website Prompts',
    defaultSubline: 'Instant PDF · Notion · ZIP Download',
    defaultPriceBadge: '₹499 PRO PACK',
    fileSlug: '06-Square-Store-Thumbnail-1x1',
  },
];

export interface CoverCustomText {
  kicker: string;
  headline: string;
  subline: string;
  priceBadge: string;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > targetRatio) {
    drawW = h * imgRatio;
    offsetX = (w - drawW) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = (h - drawH) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Renders a razor-sharp, full-resolution branded marketing cover/thumbnail PNG
 * onto an offscreen HTML5 Canvas using Playfair Display & Plus Jakarta Sans.
 */
export async function renderBrandedCoverBlob(
  spec: MarketingCoverSpec,
  custom: CoverCustomText,
  brand: StudioBrand
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const img = await loadHtmlImage(spec.imageSrc);
  drawImageCover(ctx, img, spec.width, spec.height);

  const w = spec.width;
  const h = spec.height;
  const studioName = (brand.studioName || 'Noor & Vivaah Studio').toUpperCase();
  const headlineLines = custom.headline.split('\n').filter((l) => l.trim());
  const subLines = custom.subline.split('\n').filter((l) => l.trim());

  if (spec.layoutZone === 'left-light') {
    // Soft ivory fade across left 44%
    const grad = ctx.createLinearGradient(0, 0, w * 0.56, 0);
    grad.addColorStop(0, 'rgba(250, 247, 240, 0.96)');
    grad.addColorStop(0.68, 'rgba(250, 247, 240, 0.86)');
    grad.addColorStop(1, 'rgba(250, 247, 240, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w * 0.58, h);

    // Subtle luxury border inset
    ctx.strokeStyle = 'rgba(181, 142, 76, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    const x = 96;
    let y = 210;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#B58E4C';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), x, y);
    y += 88;

    ctx.fillStyle = '#7A1F33';
    ctx.font = '700 84px "Playfair Display", Georgia, serif';
    headlineLines.forEach((line) => {
      ctx.fillText(line, x, y);
      y += 96;
    });

    y += 14;
    ctx.fillStyle = '#B58E4C';
    ctx.fillRect(x, y, 110, 4);
    y += 52;

    ctx.fillStyle = '#3F3A36';
    ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
    subLines.forEach((line) => {
      ctx.fillText(line, x, y);
      y += 42;
    });

    y += 38;
    // Price Plaque
    drawRoundedRect(ctx, x, y, 360, 84, 16);
    ctx.fillStyle = '#7A1F33';
    ctx.fill();
    ctx.strokeStyle = '#D9B87A';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFDF8';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(custom.priceBadge, x + 180, y + 54);

    // Brand footer left
    ctx.textAlign = 'left';
    ctx.fillStyle = '#78716C';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(studioName, x, h - 70);
  } else if (spec.layoutZone === 'center-left-plaque') {
    // Elegant frosted cream plaque positioned cleanly over open cream marble center-left
    const px = 415;
    const py = 135;
    const pw = 660;
    const ph = 810;

    drawRoundedRect(ctx, px, py, pw, ph, 28);
    ctx.fillStyle = 'rgba(253, 249, 242, 0.91)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(181, 142, 76, 0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(ctx, px + 14, py + 14, pw - 28, ph - 28, 20);
    ctx.strokeStyle = 'rgba(181, 142, 76, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cx = px + pw / 2;
    let y = py + 110;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B58E4C';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), cx, y);
    y += 96;

    ctx.fillStyle = '#7A1F33';
    ctx.font = '700 68px "Playfair Display", Georgia, serif';
    headlineLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 82;
    });

    y += 18;
    ctx.fillStyle = '#B58E4C';
    ctx.fillRect(cx - 56, y, 112, 3.5);
    y += 58;

    ctx.fillStyle = '#4A3F38';
    ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
    subLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 40;
    });

    y += 44;
    drawRoundedRect(ctx, cx - 170, y, 340, 80, 16);
    ctx.fillStyle = '#7A1F33';
    ctx.fill();
    ctx.fillStyle = '#FFFDF8';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.priceBadge, cx, y + 51);

    ctx.fillStyle = '#78716C';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(studioName, cx, py + ph - 48);
  } else if (spec.layoutZone === 'left-emerald') {
    // Rich deep emerald velvet cover panel on left 48% seamlessly covering base text
    const grad = ctx.createLinearGradient(0, 0, w * 0.54, 0);
    grad.addColorStop(0, '#041A13');
    grad.addColorStop(0.84, 'rgba(5, 29, 21, 0.98)');
    grad.addColorStop(1, 'rgba(5, 29, 21, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w * 0.55, h);

    ctx.strokeStyle = 'rgba(214, 180, 108, 0.52)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    const x = 96;
    let y = 210;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFBE72';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), x, y);
    y += 92;

    ctx.fillStyle = '#FAF5EB';
    ctx.font = '700 84px "Playfair Display", Georgia, serif';
    headlineLines.forEach((line) => {
      ctx.fillText(line, x, y);
      y += 96;
    });

    y += 14;
    ctx.fillStyle = '#DFBE72';
    ctx.fillRect(x, y, 110, 4);
    y += 54;

    ctx.fillStyle = '#E5DEC9';
    ctx.font = '500 27px "Plus Jakarta Sans", sans-serif';
    subLines.forEach((line) => {
      ctx.fillText(line, x, y);
      y += 42;
    });

    y += 40;
    drawRoundedRect(ctx, x, y, 340, 84, 16);
    ctx.fillStyle = '#DFBE72';
    ctx.fill();
    ctx.fillStyle = '#072219';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(custom.priceBadge, x + 170, y + 54);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(229, 222, 201, 0.72)';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(studioName, x, h - 70);
  } else if (spec.layoutZone === 'top-reels') {
    // Soft luminous dark-amber top scrim for high-contrast Instagram Reels cover typography
    const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.44);
    topGrad.addColorStop(0, 'rgba(22, 12, 14, 0.82)');
    topGrad.addColorStop(0.65, 'rgba(22, 12, 14, 0.42)');
    topGrad.addColorStop(1, 'rgba(22, 12, 14, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.45);

    // Bottom subtle scrim for CTA badge
    const botGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
    botGrad.addColorStop(0, 'rgba(22, 12, 14, 0)');
    botGrad.addColorStop(1, 'rgba(22, 12, 14, 0.82)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    const cx = w / 2;
    let y = 175;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F3DFB8';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), cx, y);
    y += 96;

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 92px "Playfair Display", Georgia, serif';
    headlineLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 104;
    });

    // Price pill right beneath title
    y += 18;
    drawRoundedRect(ctx, cx - 165, y, 330, 74, 37);
    ctx.fillStyle = '#7A1F33';
    ctx.fill();
    ctx.strokeStyle = '#F3DFB8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#FFFDF8';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.priceBadge, cx, y + 48);

    // Bottom CTA caption inside IG safe zone
    ctx.fillStyle = '#FFFDF8';
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subLines[0] || '', cx, h - 165);

    ctx.fillStyle = '#F3DFB8';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(studioName, cx, h - 108);
  } else if (spec.layoutZone === 'top-pinterest') {
    // Airy cream editorial scrim across the clean upper third for Pinterest SEO headline
    const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.42);
    topGrad.addColorStop(0, 'rgba(250, 246, 239, 0.94)');
    topGrad.addColorStop(0.72, 'rgba(250, 246, 239, 0.78)');
    topGrad.addColorStop(1, 'rgba(250, 246, 239, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.42);

    ctx.strokeStyle = 'rgba(181, 142, 76, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    const cx = w / 2;
    let y = 116;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9A7434';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), cx, y);
    y += 82;

    ctx.fillStyle = '#6E1B2E';
    ctx.font = '700 72px "Playfair Display", Georgia, serif';
    headlineLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 84;
    });

    y += 8;
    ctx.fillStyle = '#3F3A36';
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subLines[0] || '', cx, y);

    y += 38;
    drawRoundedRect(ctx, cx - 175, y, 350, 62, 31);
    ctx.fillStyle = '#7A1F33';
    ctx.fill();
    ctx.fillStyle = '#FFFDF8';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.priceBadge, cx, y + 40);
  } else {
    // Square 1:1 Storefront & PromptBase Thumbnail
    const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.28);
    topGrad.addColorStop(0, 'rgba(26, 12, 16, 0.88)');
    topGrad.addColorStop(0.75, 'rgba(26, 12, 16, 0.45)');
    topGrad.addColorStop(1, 'rgba(26, 12, 16, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.28);

    const botGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
    botGrad.addColorStop(0, 'rgba(26, 12, 16, 0)');
    botGrad.addColorStop(1, 'rgba(26, 12, 16, 0.88)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    ctx.strokeStyle = 'rgba(218, 184, 114, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    const cx = w / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F3DFB8';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.kicker.toUpperCase(), cx, 84);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 54px "Playfair Display", Georgia, serif';
    ctx.fillText(headlineLines[0] || custom.headline, cx, 152);

    // Bottom price bar
    drawRoundedRect(ctx, cx - 190, h - 160, 380, 70, 35);
    ctx.fillStyle = '#DFBE72';
    ctx.fill();
    ctx.fillStyle = '#1C0D12';
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(custom.priceBadge, cx, h - 115);

    ctx.fillStyle = '#F5EFE2';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subLines[0] || '', cx, h - 54);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode cover PNG'));
      },
      'image/png',
      0.96
    );
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1400);
}

export async function downloadBrandedCoverPng(
  spec: MarketingCoverSpec,
  custom: CoverCustomText,
  brand: StudioBrand
): Promise<void> {
  const blob = await renderBrandedCoverBlob(spec, custom, brand);
  triggerBlobDownload(blob, `${spec.fileSlug}-Branded.png`);
}

export async function downloadCleanCoverJpg(spec: MarketingCoverSpec): Promise<void> {
  const res = await fetch(spec.imageSrc);
  const blob = await res.blob();
  triggerBlobDownload(blob, `${spec.fileSlug}-Clean.jpg`);
}

export async function downloadAllCoversZip(
  customMap: Record<string, CoverCustomText>,
  brand: StudioBrand
): Promise<void> {
  const zip = new JSZip();
  const brandedFolder = zip.folder('01-Branded-Ready-To-Upload-PNG');
  const cleanFolder = zip.folder('02-Clean-Textless-Artwork-JPG');

  for (const spec of MARKETING_COVERS) {
    const custom = customMap[spec.id] || {
      kicker: spec.defaultKicker,
      headline: spec.defaultHeadline,
      subline: spec.defaultSubline,
      priceBadge: spec.defaultPriceBadge,
    };
    const brandedBlob = await renderBrandedCoverBlob(spec, custom, brand);
    brandedFolder?.file(`${spec.fileSlug}-Branded.png`, brandedBlob);

    const cleanRes = await fetch(spec.imageSrc);
    const cleanBlob = await cleanRes.blob();
    cleanFolder?.file(`${spec.fileSlug}-Clean.jpg`, cleanBlob);
  }

  zip.file(
    'WHERE-TO-UPLOAD-GUIDE.txt',
    [
      'COVERS & THUMBNAILS UPLOAD GUIDE',
      '================================',
      '01-Pro-All-36-Bundle-Cover-16x9 -> SuperProfile, Gumroad, Payhip & OwnStreet Banner (All 36 Pro Pack ₹499)',
      '02-Indian-20-Bundle-Cover-16x9  -> SuperProfile, Gumroad & OwnStreet Banner (20 Indian Bundle ₹249)',
      '03-Muslim-10-Nikah-Cover-16x9   -> SuperProfile, Gumroad & OwnStreet Banner (10 Muslim Nikah Pack ₹199)',
      '04-Instagram-Reels-Cover-9x16   -> Instagram Reels Cover, Stories & YouTube Shorts Thumbnail',
      '05-Pinterest-Pin-Cover-2x3      -> Pinterest Video Pin & Standard Idea Pin Cover',
      '06-Square-Store-Thumbnail-1x1   -> OwnStreet Square Product Card, PromptBase & Instagram Carousel Cover',
    ].join('\n')
  );

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(zipBlob, 'All-6-Covers-And-Thumbnails-Pack.zip');
}
