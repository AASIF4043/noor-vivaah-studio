import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import { CoupleDetails, StudioBrand, WeddingTheme } from '../types';
import { generateMasterPrompt } from './promptGenerator';
import { buildVeoVideoKitText } from './veoPrompts';

export type SellerBundleId = 'indian-20' | 'muslim-10' | 'pro-all-36';

export interface SellerBundleSpec {
  id: SellerBundleId;
  badge: string;
  title: string;
  subtitle: string;
  priceInr: string;
  priceUsd: string;
  fileSlug: string;
  includesBonusQr: boolean;
  highlights: string[];
}

export const SELLER_BUNDLES: SellerBundleSpec[] = [
  {
    id: 'indian-20',
    badge: 'BUNDLE 01 · INDIAN HERITAGE',
    title: '20 Indian Wedding Bundle',
    subtitle: '20 original luxury Indian animated wedding invitation website prompts (Themes 01–20)',
    priceInr: '₹249',
    priceUsd: '$12',
    fileSlug: '20-Indian-Heritage-Wedding-Bundle',
    includesBonusQr: false,
    highlights: [
      '20 unique Indian themes (Gulab Darwaza, Genda Utsav, Mayur Rajwada, Sangemarmar Mahal & more)',
      'Hindi + English bilingual switcher & personalized ?guest= greeting built into every prompt',
      'Shehnai, Sitar & Romantic instrumental + Custom MP3 support',
      'Includes PDF Prompt Book, Notion Import (.md + .csv), individual .txt prompts & Store Listing Copy',
    ],
  },
  {
    id: 'muslim-10',
    badge: 'BUNDLE 02 · NIKAH & WALIMA',
    title: '10 Muslim Nikah Pack',
    subtitle: '10 authentic Islamic Nikah, Dholki & Dawat-e-Walima website prompts (Themes 21–30)',
    priceInr: '₹199',
    priceUsd: '$9',
    fileSlug: '10-Muslim-Nikah-Walima-Pack',
    includesBonusQr: false,
    highlights: [
      '10 dedicated Islamic themes (Noor-e-Nikah, Chandni Walima, Zardozi Mehfil, Fanoos-e-Mohabbat & more)',
      '100% Islamic motifs — Arabic Bismillah calligraphy, Hilal crescent & Urdu/English bilingual toggle',
      'Sufi Oud, Qawwali Harmonium & Islamic Nasheed audio variants + Custom MP3 support',
      'Includes PDF Prompt Book, Notion Import (.md + .csv), individual .txt prompts & Store Listing Copy',
    ],
  },
  {
    id: 'pro-all-36',
    badge: 'BESTSELLER · PRO MEGA PACK',
    title: 'All 36 Prompts + Bonus QR Tool',
    subtitle: '20 Indian + 10 Muslim Nikah + 6 Royal Cinema themes + Standalone Printable QR Standee Tool',
    priceInr: '₹499',
    priceUsd: '$24',
    fileSlug: 'All-36-Pro-Wedding-Prompts-Bonus-QR-Tool',
    includesBonusQr: true,
    highlights: [
      'Complete 36-Theme Library: 20 Indian Heritage + 10 Muslim Nikah + 6 Royal Cinema Editions (Curtains, Lace Doors & Ribbon Box)',
      'Real HTML5 Heart Scratch-Off, Pull-Down Scroll, Dress Code (Women & Men), Travel/Hotel & Guest RSVP Wall',
      'BONUS: Standalone Offline HTML Printable QR Venue & Photo Upload Standee Generator Tool for your buyers',
      'Ready-to-upload ZIP, Luxury Multi-Page PDF, Notion Hub (.md + .csv) & 5-Platform Sales Copy Kit',
    ],
  },
];

export function getBundleThemes(
  bundleId: SellerBundleId,
  allThemes: WeddingTheme[]
): WeddingTheme[] {
  if (bundleId === 'indian-20') {
    return allThemes.filter((t) => t.collection === 'indian' && !t.isRoyalCinema);
  }
  if (bundleId === 'muslim-10') {
    return allThemes.filter((t) => t.collection === 'muslim' && !t.isRoyalCinema);
  }
  return allThemes;
}

function getCoupleForTheme(
  theme: WeddingTheme,
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails
): CoupleDetails {
  return theme.collection === 'muslim' ? muslimCouple : indianCouple;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Normalizes UTF-8 text to crisp WinAnsi-safe ASCII for jsPDF standard fonts
 * so Hindi/Urdu/Arabic script labels & currency symbols never render garbled.
 */
function sanitizeForPdf(input: string): string {
  return input
    .replace(/₹/g, 'Rs.')
    .replace(/•|·/g, ' - ')
    .replace(/—|–/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/©/g, '(c)')
    .replace(/\(हिन्दी\)/g, '(Hindi)')
    .replace(/\(اردو\)/g, '(Urdu)')
    .replace(/[^\x20-\x7E\n\r\t]/g, '');
}

export function buildSetupGuideText(bundle: SellerBundleSpec, brand: StudioBrand): string {
  const owner = brand.copyrightOwner || brand.studioName || 'Noor & Vivaah Studio';
  return `======================================================================
${bundle.title.toUpperCase()}
Created & Licensed by ${owner}${brand.websiteOrHandle ? ` (${brand.websiteOrHandle})` : ''}
======================================================================

THANK YOU FOR YOUR PURCHASE!

WHAT IS INSIDE THIS PACK
${bundle.highlights.map((h, i) => `${i + 1}. ${h}`).join('\n')}

----------------------------------------------------------------------
HOW TO CREATE A LUXURY WEDDING WEBSITE IN 3 SIMPLE STEPS
----------------------------------------------------------------------
STEP 1: PICK A THEME PROMPT
Open the "Prompts" folder (or the PDF / Notion Workspace) and choose any theme.
Replace the bracketed placeholders like [Groom Name], [Bride Name], [Date],
[Venue], and [Functions] with your or your client's wedding details.

STEP 2: GENERATE THE WEBSITE WITH AI
Paste the complete filled prompt into any modern AI coding assistant
(Google AI Studio, Claude Artifacts, ChatGPT Canvas, Cursor, or Bolt)
and attach 2-5 couple photos. Within 60 seconds, you will receive a
complete, standalone single-file HTML mobile wedding invitation website!

STEP 3: PUBLISH FREE & SHARE ON WHATSAPP
1. Save the generated file as "index.html".
2. Go to https://app.netlify.com/drop (or Vercel / GitHub Pages).
3. Drag & drop your folder containing "index.html" to get a free live link!
4. Personalize links for VIP guests by adding "?guest=Mr.+Sharma+Family"
   at the end of your live URL before sharing on WhatsApp.

${
  bundle.includesBonusQr
    ? `----------------------------------------------------------------------
HOW TO USE YOUR BONUS PRINTABLE QR STANDEE TOOL
----------------------------------------------------------------------
1. Open "Bonus-QR-Standee-Tool/Printable-QR-Standee-Generator.html"
   directly in Chrome, Safari, or Edge on your laptop or phone.
2. Enter Couple Names, Ceremony Date, Google Maps Venue Link, or
   Google Photos / Drive Upload Album URL.
3. Choose a luxury theme style (Ivory & Wine, Royal Emerald, or Midnight Gold).
4. Click "Download High-Res PNG" or "Print A5 / 5x7 Card" for your
   wedding reception tables and welcome boards!

`
    : ''
}----------------------------------------------------------------------
HOW TO IMPORT INTO NOTION (1-MINUTE SETUP)
----------------------------------------------------------------------
1. Open Notion (free or paid account) on desktop/browser.
2. Click "Settings" or "Import" in the left sidebar.
3. Choose "Markdown & CSV":
   - Upload "Notion-Prompt-Hub.md" for a complete formatted prompt library page.
   - Upload "Notion-Prompt-Database.csv" for a searchable, filterable Notion Table/Gallery!

----------------------------------------------------------------------
COMMERCIAL USE & COPYRIGHT LICENSE
----------------------------------------------------------------------
© ${new Date().getFullYear()} ${owner}.
You are permitted to use these prompts to create unlimited personal or paid
client wedding invitation websites and keep 100% of your client fees.
Redistributing, reselling, or sharing the raw prompt bundle files as a competing
prompt pack is not permitted without written permission from ${owner}.
`;
}

export function buildStoreListingCopy(bundle: SellerBundleSpec, brand: StudioBrand): string {
  const studio = brand.studioName || 'Noor & Vivaah Studio';
  return `======================================================================
READY-TO-PASTE SELLER LISTING COPY — ${bundle.title.toUpperCase()}
Platforms: SuperProfile · OwnStreet · Gumroad · Payhip · PromptBase
======================================================================

SUGGESTED PRICING
- India (SuperProfile / OwnStreet): ${bundle.priceInr} (Launch offer: ₹50-₹100 OFF)
- Global / NRI (Gumroad / Payhip): ${bundle.priceUsd}

----------------------------------------------------------------------
1. PRODUCT TITLE (SEO-OPTIMIZED)
----------------------------------------------------------------------
${bundle.title} — Animated Mobile Wedding Invitation Website Prompts${
    bundle.includesBonusQr ? ' + Printable QR Standee Tool' : ''
  }

----------------------------------------------------------------------
2. SHORT HOOK / SUBTITLE
----------------------------------------------------------------------
Turn any wedding invite into a ₹50,000 luxury interactive mobile website in 5 minutes — 100% copyright-free, zero coding required!

----------------------------------------------------------------------
3. FULL PRODUCT DESCRIPTION (SUPERPROFILE / OWNSTREET / GUMROAD / PAYHIP)
----------------------------------------------------------------------
Stop sending boring static PDF wedding cards!

With the ${bundle.title} by ${studio}, you can generate museum-grade, mobile-first animated wedding invitation websites in minutes using AI — complete with parting palace doors, floral curtains, interactive Save-the-Date reveals, bilingual support, background music, dress code cards, and guest RSVP walls.

WHAT YOU GET INSTANTLY:
${bundle.highlights.map((h) => `✓ ${h}`).join('\n')}

COMPETITOR-BEATING FEATURES BUILT INTO EVERY PROMPT:
✓ Personalized Guest Greeting via URL (?guest=Mr.+Ahmed+Family)
✓ Live Bilingual Language Switcher (English + Hindi / Urdu)
✓ Interactive Date Reveal (Heart Scratch-Off, Pull-Down Scroll, Wax Seal & more)
✓ Built-in Guest RSVP Form + WhatsApp RSVP + Live Blessings Wall
✓ Men & Women Dress Code Swatches + Travel & Hotel Accommodation Code
✓ Background Cultural Music Variants (Sufi, Nasheed, Qawwali, Shehnai, Sitar + Custom MP3)
✓ 100% Original & White-Label Ready — build for yourself or sell to clients for ₹2,500–₹15,000 per website!

INSTANT DIGITAL DOWNLOAD FORMATS INCLUDED:
• Complete Luxury PDF Prompt Book
• Ready-to-Import Notion Workspace (.md + .csv Database)
• Individual Numbered .txt Prompt Files (Copy-Paste Ready)
• Step-by-Step Free Hosting Guide (Publish on Netlify/Vercel in 2 mins)
${bundle.includesBonusQr ? '• BONUS Offline HTML Printable QR Venue & Photo Standee Generator Tool\n' : ''}
----------------------------------------------------------------------
4. INSTAGRAM REEL HOOKS & AUTO-DM SCRIPT (SUPERPROFILE)
----------------------------------------------------------------------
Reel Hook 1: "POV: You found the ₹50,000 royal wedding invite website you can build in 5 minutes ✨"
Reel Hook 2: "Stop sending boring PDF shaadi cards! Send this interactive mobile link on WhatsApp 💍"
Caption CTA: "Comment 'WEDDING' and I'll DM you the complete ${bundle.title} link instantly!"

Auto-DM Message:
"Hey! Thanks for commenting 💛 Here is the instant link to grab the ${bundle.title} (PDF + Notion + ZIP${
    bundle.includesBonusQr ? ' + Free Printable QR Standee Tool' : ''
  }) at launch price ${bundle.priceInr}: [PASTE YOUR SUPERPROFILE / OWNSTREET LINK]"

----------------------------------------------------------------------
5. PROMPTBASE INDIVIDUAL LISTING TIP
----------------------------------------------------------------------
On PromptBase, upload your top 5–6 Royal Cinema & Heritage prompts individually at $4.99 each.
Attach 4–6 clean phone screenshots from the Studio Live Preview as example outputs.
`;
}

export function buildNotionMarkdown(
  bundle: SellerBundleSpec,
  themes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): string {
  const owner = brand.copyrightOwner || brand.studioName || 'Noor & Vivaah Studio';
  const lines: string[] = [
    `# ${bundle.title}`,
    ``,
    `> **Created by ${owner}** · Suggested Pack Value: **${bundle.priceInr} (${bundle.priceUsd})** · **${themes.length} Original Copy-Paste Prompts**`,
    ``,
    `> 💡 **How to use in Notion:** Click the **Copy** icon on the top-right of any code block below, paste into your AI website builder, fill in the couple's details, and publish free on Netlify Drop or Vercel!`,
    ``,
    `## ✨ Included Highlights`,
    ...bundle.highlights.map((h) => `- ${h}`),
    ``,
    `## 📋 Quick Theme Index (${themes.length} Themes)`,
    ``,
    `| # | Theme Name | Collection | Opening Ritual | Interactive Reveal | Palette |`,
    `|---|---|---|---|---|---|`,
    ...themes.map(
      (t) =>
        `| ${t.index} | **${t.name}** | ${
          t.isRoyalCinema
            ? 'Royal Cinema'
            : t.collection === 'muslim'
              ? 'Muslim Nikah'
              : 'Indian Heritage'
        } | ${t.openingTitle} | ${t.revealTitle} | \`${t.palette.primary}\` / \`${t.palette.accent}\` |`
    ),
    ``,
    `---`,
    ``,
    `## 🚀 3-Step Quick Start Guide`,
    `1. **Copy any prompt below** and replace bracketed fields like \`[Groom Name]\`, \`[Bride Name]\`, \`[Date]\`, and \`[Venue]\`.`,
    `2. **Paste into AI Studio / Claude / ChatGPT** along with 2–5 couple photos to generate a single-file \`index.html\` mobile website.`,
    `3. **Publish for free** via [Netlify Drop](https://app.netlify.com/drop) and share personalized guest links like \`https://your-site.netlify.app/?guest=Mr.+Verma+Family\`.`,
    ``,
  ];

  if (bundle.includesBonusQr) {
    lines.push(
      `## 🎁 Bonus Included: Printable QR Venue & Photo Standee Tool`,
      `Open \`Bonus-QR-Standee-Tool/Printable-QR-Standee-Generator.html\` from your ZIP download in any browser to generate high-resolution printable table standees for Google Maps Directions and Wedding Photo Album Uploads.`,
      ``
    );
  }

  lines.push(`---`, ``, `## 🎨 Master Website Prompts`, ``);

  themes.forEach((theme) => {
    const couple = getCoupleForTheme(theme, indianCouple, muslimCouple);
    const prompt = generateMasterPrompt(theme, couple, brand, { mode: 'template' });
    const editionLabel = theme.isRoyalCinema
      ? 'Royal Cinema Edition'
      : theme.collection === 'muslim'
        ? 'Muslim Nikah Edition'
        : 'Indian Heritage Edition';

    lines.push(
      `### ${theme.index}. ${theme.name} — ${theme.subtitle}`,
      `- **Edition:** ${editionLabel}`,
      `- **Opening Ritual:** ${theme.openingTitle}`,
      `- **Date Reveal:** ${theme.revealTitle}`,
      `- **Festivities Layout:** ${theme.festivitiesLabel}`,
      `- **Signature Colors:** Canvas \`${theme.palette.bg}\` · Primary \`${theme.palette.primary}\` · Accent \`${theme.palette.accent}\``,
      ``,
      '```text',
      prompt,
      '```',
      ``,
      `---`,
      ``
    );
  });

  lines.push(
    `> © ${new Date().getFullYear()} ${owner}. Commercial Client License included — build unlimited personal & client websites.`
  );

  return lines.join('\n');
}

function escapeCsvCell(val: string): string {
  const escaped = val.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildNotionCsv(
  themes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): string {
  const headers = [
    'Theme #',
    'Theme Name',
    'Edition',
    'Subtitle',
    'Opening Ritual',
    'Interactive Reveal',
    'Festivities Layout',
    'Primary Color',
    'Accent Color',
    'Master Prompt',
  ];

  const rows = themes.map((theme) => {
    const couple = getCoupleForTheme(theme, indianCouple, muslimCouple);
    const prompt = generateMasterPrompt(theme, couple, brand, { mode: 'template' });
    const edition = theme.isRoyalCinema
      ? 'Royal Cinema'
      : theme.collection === 'muslim'
        ? 'Muslim Nikah'
        : 'Indian Heritage';
    return [
      theme.index,
      theme.name,
      edition,
      theme.subtitle,
      theme.openingTitle,
      theme.revealTitle,
      theme.festivitiesLabel,
      theme.palette.primary,
      theme.palette.accent,
      prompt,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function buildBonusQrToolHtml(brand: StudioBrand): string {
  const owner = brand.copyrightOwner || brand.studioName || 'Noor & Vivaah Studio';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Printable Wedding QR Standee Generator — ${owner}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #FAF9F6; color: #18181B; padding: 28px 16px 60px; }
    .wrap { max-width: 1020px; margin: 0 auto; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px; padding-bottom: 18px; border-bottom: 1px solid #E6E2DA; margin-bottom: 24px; }
    h1 { font-family: 'Playfair Display', serif; font-size: 28px; color: #18181B; }
    .sub { font-size: 13px; color: #78716C; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
    @media (max-width: 820px) { .grid { grid-template-columns: 1fr; } }
    .panel { background: #FFF; border: 1px solid #E6E2DA; border-radius: 16px; padding: 22px; }
    .field { margin-bottom: 14px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #57534E; margin-bottom: 6px; }
    input, select { width: 100%; padding: 10px 12px; border: 1px solid #DCD6CB; border-radius: 10px; font-size: 13px; font-family: inherit; }
    .btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
    button { border: none; border-radius: 10px; padding: 11px 18px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; }
    .primary { background: #7A1F33; color: #FFF; }
    .secondary { background: #FAF9F6; color: #18181B; border: 1px solid #DCD6CB; }
    .card-stage { display: flex; justify-content: center; }
    #standee {
      width: 360px; min-height: 510px; border-radius: 22px; padding: 30px 26px;
      text-align: center; border: 2px solid #C5A059; position: relative;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      box-shadow: 0 18px 40px rgba(24,24,27,0.12);
    }
    #standee .inner-frame { position: absolute; inset: 10px; border: 1px solid currentColor; opacity: 0.3; border-radius: 16px; pointer-events: none; }
    .kicker { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 600; }
    .couple-title { font-family: 'Playfair Display', serif; font-size: 28px; font-style: italic; margin-top: 8px; line-height: 1.15; }
    .qr-box { background: #FFF; padding: 12px; border-radius: 14px; border: 1px solid rgba(197,160,89,0.55); margin: 16px 0; }
    .qr-box canvas { display: block; width: 185px !important; height: 185px !important; }
    .card-heading { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 600; }
    .card-note { font-size: 12px; opacity: 0.82; line-height: 1.5; max-width: 260px; margin-top: 6px; }
    .footer-tag { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.65; margin-top: 14px; }
    @media print {
      body { background: #FFF; padding: 0; }
      header, .panel { display: none !important; }
      .grid { display: block; }
      #standee { margin: 0 auto; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Printable Wedding QR Standee Generator</h1>
        <p class="sub">Bonus Tool included with your Pro Bundle · Licensed by ${owner}</p>
      </div>
      <div style="font-size:12px;color:#7A1F33;font-weight:600;">A5 / 5x7 Table Standee Ready</div>
    </header>

    <div class="grid">
      <div class="panel">
        <div class="field">
          <label>Card Purpose</label>
          <select id="cardType">
            <option value="photos">Share Your Wedding Photos (Album Upload QR)</option>
            <option value="venue">Venue Directions (Google Maps QR)</option>
            <option value="invite">Open Digital Wedding Invitation (Website Link QR)</option>
          </select>
        </div>
        <div class="field">
          <label>Luxury Palette</label>
          <select id="themeStyle">
            <option value="ivory">Ivory Parchment &amp; Wine Gold</option>
            <option value="emerald">Royal Emerald &amp; Antique Gold</option>
            <option value="blush">Blush Rose &amp; Champagne</option>
            <option value="midnight">Midnight Velvet &amp; Gold</option>
          </select>
        </div>
        <div class="field">
          <label>Couple Names</label>
          <input id="coupleNames" type="text" value="Aarav & Ananya" />
        </div>
        <div class="field">
          <label>Wedding Date / Sub-line</label>
          <input id="weddingDate" type="text" value="12 February 2027 · Jaipur" />
        </div>
        <div class="field">
          <label>Destination URL (Google Photos / Drive / Maps / Website Link)</label>
          <input id="targetUrl" type="url" value="https://photos.app.goo.gl/WeddingMemories2027" />
        </div>
        <div class="field">
          <label>Guest Instruction Line</label>
          <input id="guestNote" type="text" value="Scan the QR code with your phone camera to upload your candid wedding photos & videos directly to our album." />
        </div>
        <div class="btns">
          <button class="primary" type="button" onclick="window.print()">Print / Save as PDF</button>
          <button class="secondary" type="button" onclick="downloadQrOnly()">Download QR PNG</button>
        </div>
      </div>

      <div class="card-stage">
        <div id="standee">
          <div class="inner-frame"></div>
          <div>
            <div class="kicker" id="outKicker">CAPTURE &amp; SHARE</div>
            <div class="couple-title" id="outCouple">Aarav &amp; Ananya</div>
            <div style="font-size:11px;opacity:0.78;margin-top:4px;" id="outDate">12 February 2027 · Jaipur</div>
          </div>
          <div class="qr-box">
            <canvas id="qrCanvas"></canvas>
          </div>
          <div>
            <div class="card-heading" id="outHeading">Share Your Photos</div>
            <p class="card-note" id="outNote"></p>
            <div class="footer-tag">${owner}</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const PALETTES = {
      ivory: { bg: '#FFFDF8', fg: '#3A1922', accent: '#B58E4C', qr: '#3A1922' },
      emerald: { bg: '#0E241E', fg: '#FAF4E8', accent: '#D8B46A', qr: '#0E241E' },
      blush: { bg: '#FDF4F6', fg: '#6E1E32', accent: '#C69958', qr: '#6E1E32' },
      midnight: { bg: '#111625', fg: '#FAF5EB', accent: '#DFBE72', qr: '#111625' },
    };
    const TYPES = {
      photos: { kicker: 'CAPTURE & SHARE', heading: 'Share Your Photos' },
      venue: { kicker: 'VENUE DIRECTIONS', heading: 'Scan for Google Maps' },
      invite: { kicker: 'DIGITAL INVITATION', heading: 'Open Our Wedding Site' },
    };

    function renderStandee() {
      const typeKey = document.getElementById('cardType').value;
      const pal = PALETTES[document.getElementById('themeStyle').value] || PALETTES.ivory;
      const standee = document.getElementById('standee');
      standee.style.background = pal.bg;
      standee.style.color = pal.fg;
      standee.style.borderColor = pal.accent;
      document.getElementById('outKicker').textContent = TYPES[typeKey].kicker;
      document.getElementById('outKicker').style.color = pal.accent;
      document.getElementById('outHeading').textContent = TYPES[typeKey].heading;
      document.getElementById('outCouple').textContent = document.getElementById('coupleNames').value || 'Couple Names';
      document.getElementById('outDate').textContent = document.getElementById('weddingDate').value || '';
      document.getElementById('outNote').textContent = document.getElementById('guestNote').value || '';

      const url = document.getElementById('targetUrl').value.trim() || 'https://example.com';
      const canvas = document.getElementById('qrCanvas');
      if (window.QRCode) {
        window.QRCode.toCanvas(canvas, url, {
          width: 370,
          margin: 1,
          color: { dark: pal.qr, light: '#FFFFFF' },
        });
      }
    }

    function downloadQrOnly() {
      const canvas = document.getElementById('qrCanvas');
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'wedding-qr-code.png';
      a.click();
    }

    ['cardType', 'themeStyle', 'coupleNames', 'weddingDate', 'targetUrl', 'guestNote'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderStandee);
      document.getElementById(id).addEventListener('change', renderStandee);
    });
    window.addEventListener('load', renderStandee);
  </script>
</body>
</html>`;
}

export function buildBundlePdfDoc(
  bundle: SellerBundleSpec,
  themes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;
  const owner = sanitizeForPdf(brand.copyrightOwner || brand.studioName || 'Noor & Vivaah Studio');

  // ==================== COVER PAGE ====================
  doc.setFillColor(250, 248, 243);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Luxury double border frame
  doc.setDrawColor(181, 142, 76);
  doc.setLineWidth(1.6);
  doc.rect(24, 24, pageWidth - 48, pageHeight - 48);
  doc.setLineWidth(0.6);
  doc.rect(31, 31, pageWidth - 62, pageHeight - 62);

  // Top studio kicker
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(181, 142, 76);
  doc.text(sanitizeForPdf(bundle.badge), pageWidth / 2, 115, { align: 'center' });

  // Main Cover Title
  doc.setFont('times', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(122, 31, 51);
  const titleLines = doc.splitTextToSize(sanitizeForPdf(bundle.title), contentWidth - 40);
  doc.text(titleLines, pageWidth / 2, 175, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(87, 83, 78);
  const subLines = doc.splitTextToSize(sanitizeForPdf(bundle.subtitle), contentWidth - 60);
  doc.text(subLines, pageWidth / 2, 245, { align: 'center' });

  // Divider line
  doc.setDrawColor(181, 142, 76);
  doc.setLineWidth(1);
  doc.line(pageWidth / 2 - 70, 285, pageWidth / 2 + 70, 285);

  // What's Inside Card
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(230, 226, 218);
  doc.roundedRect(margin + 10, 315, contentWidth - 20, 255, 8, 8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text('WHAT IS INCLUDED IN THIS MASTER PROMPT BOOK', margin + 32, 346);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(63, 63, 70);
  let coverY = 374;
  bundle.highlights.forEach((item) => {
    const wrapped = doc.splitTextToSize(`* ${sanitizeForPdf(item)}`, contentWidth - 68);
    doc.text(wrapped, margin + 32, coverY);
    coverY += wrapped.length * 16 + 10;
  });

  // Pack Value & License Footer
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(122, 31, 51);
  doc.text(
    sanitizeForPdf(
      `Total Prompts Included: ${themes.length} Themes   |   Commercial Client Use Included`
    ),
    pageWidth / 2,
    635,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 113, 108);
  doc.text(
    `Published & Licensed by ${owner}${brand.websiteOrHandle ? ` (${sanitizeForPdf(brand.websiteOrHandle)})` : ''}`,
    pageWidth / 2,
    745,
    { align: 'center' }
  );
  doc.text(
    `(c) ${new Date().getFullYear()} ${owner} - 100% Original Copyright-Free Wedding Studio Prompts`,
    pageWidth / 2,
    762,
    { align: 'center' }
  );

  // ==================== PAGE 2: QUICK START + INDEX ====================
  doc.addPage();
  let y = 58;

  const drawRunningHeader = (sectionLabel: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(140, 132, 122);
    doc.text(sanitizeForPdf(`${bundle.title}  |  ${sectionLabel}`), margin, 32);
    doc.setDrawColor(230, 226, 218);
    doc.setLineWidth(0.5);
    doc.line(margin, 38, pageWidth - margin, 38);
  };

  drawRunningHeader('Quick Start & Theme Index');

  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(122, 31, 51);
  doc.text('3-Step Quick Start Guide', margin, y + 8);
  y += 28;

  const steps = [
    '1. Pick any theme prompt from the index below and copy the full prompt block.',
    '2. Fill in the couple names, parents, ceremony date, functions, dress code, and Google Maps link.',
    '3. Paste into Google AI Studio, Claude, or ChatGPT with 2-5 couple photos to generate your single-file HTML mobile website, then drag-and-drop onto Netlify Drop (app.netlify.com/drop) for a free live link!',
  ];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(39, 39, 42);
  steps.forEach((step) => {
    const lines = doc.splitTextToSize(sanitizeForPdf(step), contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 6;
  });

  if (bundle.includesBonusQr) {
    y += 6;
    doc.setFillColor(250, 245, 236);
    doc.setDrawColor(181, 142, 76);
    doc.roundedRect(margin, y, contentWidth, 48, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(122, 31, 51);
    doc.text('BONUS INCLUDED: PRINTABLE QR STANDEE GENERATOR TOOL', margin + 12, y + 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(63, 63, 70);
    doc.text(
      'Open "Printable-QR-Standee-Generator.html" inside your Pro ZIP pack to create printable A5/5x7 Venue & Photo Upload QR cards.',
      margin + 12,
      y + 33
    );
    y += 62;
  } else {
    y += 10;
  }

  // Theme Index Table
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(24, 24, 27);
  doc.text(`Complete Theme Directory (${themes.length} Prompts)`, margin, y + 6);
  y += 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 113, 108);
  doc.text('#', margin, y);
  doc.text('THEME NAME', margin + 26, y);
  doc.text('OPENING RITUAL', margin + 185, y);
  doc.text('INTERACTIVE REVEAL', margin + 355, y);
  y += 6;
  doc.setDrawColor(214, 208, 196);
  doc.line(margin, y, pageWidth - margin, y);
  y += 13;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  themes.forEach((t) => {
    if (y > pageHeight - 54) {
      doc.addPage();
      drawRunningHeader('Theme Directory');
      y = 58;
    }
    doc.setTextColor(122, 31, 51);
    doc.setFont('helvetica', 'bold');
    doc.text(t.index, margin, y);
    doc.setTextColor(24, 24, 27);
    doc.text(sanitizeForPdf(t.name).slice(0, 26), margin + 26, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(87, 83, 78);
    doc.text(sanitizeForPdf(t.openingTitle).slice(0, 30), margin + 185, y);
    doc.text(sanitizeForPdf(t.revealTitle).slice(0, 28), margin + 355, y);
    y += 15;
  });

  // ==================== INDIVIDUAL MASTER PROMPT PAGES ====================
  themes.forEach((theme) => {
    doc.addPage();
    const editionLabel = theme.isRoyalCinema
      ? 'Royal Cinema Edition'
      : theme.collection === 'muslim'
        ? 'Muslim Nikah Edition'
        : 'Indian Heritage Edition';

    drawRunningHeader(`Theme ${theme.index} - ${theme.name}`);

    let py = 62;

    // Theme Header Block
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(181, 142, 76);
    doc.text(
      sanitizeForPdf(`THEME ${theme.index}  |  ${editionLabel.toUpperCase()}`),
      margin,
      py
    );
    py += 18;

    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(122, 31, 51);
    doc.text(sanitizeForPdf(theme.name), margin, py);
    py += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(87, 83, 78);
    doc.text(
      sanitizeForPdf(
        `${theme.subtitle}  |  Colors: ${theme.palette.primary}, ${theme.palette.accent}, ${theme.palette.bg}`
      ),
      margin,
      py
    );
    py += 12;

    doc.setDrawColor(181, 142, 76);
    doc.setLineWidth(0.8);
    doc.line(margin, py, pageWidth - margin, py);
    py += 18;

    // Complete Prompt Body
    const couple = getCoupleForTheme(theme, indianCouple, muslimCouple);
    const rawPrompt = generateMasterPrompt(theme, couple, brand, { mode: 'template' });
    const cleanPrompt = sanitizeForPdf(rawPrompt);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(32, 32, 36);

    const promptParagraphs = cleanPrompt.split('\n');
    promptParagraphs.forEach((para) => {
      if (para.trim() === '') {
        py += 7;
        return;
      }
      const wrapped = doc.splitTextToSize(para, contentWidth);
      wrapped.forEach((line: string) => {
        if (py > pageHeight - 48) {
          doc.addPage();
          drawRunningHeader(`Theme ${theme.index} - ${theme.name} (cont.)`);
          py = 56;
          doc.setFont('courier', 'normal');
          doc.setFontSize(8.2);
          doc.setTextColor(32, 32, 36);
        }
        doc.text(line, margin, py);
        py += 11;
      });
    });
  });

  // Add subtle page numbers on all pages after Cover
  const totalPages = doc.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(145, 138, 128);
    doc.text(
      `Page ${i} of ${totalPages}  |  ${owner}`,
      pageWidth / 2,
      pageHeight - 24,
      { align: 'center' }
    );
  }

  return doc;
}

export function downloadBundlePdf(
  bundle: SellerBundleSpec,
  allThemes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): void {
  const themes = getBundleThemes(bundle.id, allThemes);
  const doc = buildBundlePdfDoc(bundle, themes, indianCouple, muslimCouple, brand);
  doc.save(`${bundle.fileSlug}.pdf`);
}

export function downloadBundleNotionMd(
  bundle: SellerBundleSpec,
  allThemes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): void {
  const themes = getBundleThemes(bundle.id, allThemes);
  const md = buildNotionMarkdown(bundle, themes, indianCouple, muslimCouple, brand);
  triggerDownload(
    new Blob([md], { type: 'text/markdown;charset=utf-8' }),
    `${bundle.fileSlug}-Notion-Hub.md`
  );
}

export function downloadBundleNotionCsv(
  bundle: SellerBundleSpec,
  allThemes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): void {
  const themes = getBundleThemes(bundle.id, allThemes);
  const csv = buildNotionCsv(themes, indianCouple, muslimCouple, brand);
  triggerDownload(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    `${bundle.fileSlug}-Notion-Database.csv`
  );
}

export async function downloadBundleZip(
  bundle: SellerBundleSpec,
  allThemes: WeddingTheme[],
  indianCouple: CoupleDetails,
  muslimCouple: CoupleDetails,
  brand: StudioBrand
): Promise<void> {
  const themes = getBundleThemes(bundle.id, allThemes);
  const zip = new JSZip();

  // 1. Start Here Guide & Commercial License
  zip.file('00-START-HERE-Setup-Guide.txt', buildSetupGuideText(bundle, brand));

  // 2. Embedded Luxury Multi-Page PDF Prompt Book
  const pdfDoc = buildBundlePdfDoc(bundle, themes, indianCouple, muslimCouple, brand);
  const pdfArrayBuffer = pdfDoc.output('arraybuffer');
  zip.file(`01-PDF-Prompt-Book/${bundle.fileSlug}.pdf`, pdfArrayBuffer);

  // 3. Notion Import Pack (.md + .csv Database)
  const notionFolder = zip.folder('02-Notion-Import-Pack');
  notionFolder?.file(
    `${bundle.fileSlug}-Notion-Hub.md`,
    buildNotionMarkdown(bundle, themes, indianCouple, muslimCouple, brand)
  );
  notionFolder?.file(
    `${bundle.fileSlug}-Notion-Database.csv`,
    buildNotionCsv(themes, indianCouple, muslimCouple, brand)
  );
  notionFolder?.file(
    'HOW-TO-IMPORT-INTO-NOTION.txt',
    `HOW TO IMPORT INTO NOTION (30 SECONDS)\n\n1. Open Notion on web or desktop.\n2. In the left sidebar click "Import" -> "Markdown & CSV".\n3. Select "${bundle.fileSlug}-Notion-Hub.md" for a complete readable Prompt Book page.\n4. Select "${bundle.fileSlug}-Notion-Database.csv" to automatically build a filterable Notion Prompt Table & Gallery!\n`
  );

  // 4. Individual Copy-Paste Prompt .txt Files
  const promptsFolder = zip.folder('03-Individual-Prompts-TXT');
  themes.forEach((theme) => {
    const couple = getCoupleForTheme(theme, indianCouple, muslimCouple);
    const promptText = generateMasterPrompt(theme, couple, brand, { mode: 'template' });
    if (bundle.id === 'pro-all-36') {
      const subFolder = theme.isRoyalCinema
        ? '03-Royal-Cinema-6'
        : theme.collection === 'muslim'
          ? '02-Muslim-Nikah-10'
          : '01-Indian-Heritage-20';
      promptsFolder?.file(`${subFolder}/${theme.index}-${theme.id}.txt`, promptText);
    } else {
      promptsFolder?.file(`${theme.index}-${theme.id}.txt`, promptText);
    }
  });

  // 5. Bonus Standalone Printable QR Standee Tool (Pro All 36 Bundle)
  if (bundle.includesBonusQr) {
    const qrFolder = zip.folder('04-Bonus-QR-Standee-Tool');
    qrFolder?.file('Printable-QR-Standee-Generator.html', buildBonusQrToolHtml(brand));
    qrFolder?.file(
      'README-QR-Tool.txt',
      `BONUS PRINTABLE QR STANDEE GENERATOR TOOL\n\nDouble-click "Printable-QR-Standee-Generator.html" to open it in Chrome, Safari, or Edge.\nEnter your couple names, wedding date, Google Maps Venue link or Google Photos Album URL, select a luxury palette, and print A5 / 5x7 table standees or download crisp QR PNGs!\n`
    );
  }

  // 6. Seller Storefront Listing Copy + Veo Reels & Pinterest Viral Video Kit
  const sellerFolder = zip.folder(
    bundle.includesBonusQr ? '05-Seller-Marketing-Kit' : '04-Seller-Marketing-Kit'
  );
  sellerFolder?.file(
    'SuperProfile-OwnStreet-Gumroad-Payhip-PromptBase-Copy.txt',
    buildStoreListingCopy(bundle, brand)
  );
  sellerFolder?.file(
    'Veo-Instagram-Pinterest-Video-Prompts.txt',
    buildVeoVideoKitText(brand)
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${bundle.fileSlug}.zip`);
}
