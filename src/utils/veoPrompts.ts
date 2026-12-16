import { StudioBrand } from '../types';

export interface VeoPromptItem {
  id: string;
  stage: 'hook' | 'body' | 'cta';
  title: string;
  platformFocus: 'Instagram Reels' | 'Pinterest Video Pin' | 'Both IG & Pinterest';
  overlayText: string;
  veoPrompt: string;
  audioCue: string;
}

export const VEO_VIDEO_PROMPTS: VeoPromptItem[] = [
  // ==================== 5 SCROLL-STOPPING HOOKS (0–3 SEC) ====================
  {
    id: 'hook-1',
    stage: 'hook',
    title: 'Hook 1 — Golden Hour Courtyard POV (Tap to Open Doors)',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'POV: You found the ₹50,000 royal wedding invite you can build in 5 mins ✨',
    audioCue: 'Soft distant shehnai swell + crisp silk rustle ASMR on tap',
    veoPrompt:
      'Vertical 9:16 cinematic handheld smartphone POV shot. Warm sunlit Indian heritage courtyard garden with soft blurred bokeh roses and brass lanterns in the background. A graceful South Asian hand wearing delicate gold bangles holds a sleek frameless smartphone in the center of frame. On the glowing phone screen is a luxury ivory and olive-green carved palace double-door wedding invitation with a gold wax medallion reading "Tap to Open". A thumb gently taps the medallion, triggering warm golden dust sparkles right as the doors begin to part. Shallow depth of field, 4K film grain, natural golden-hour lighting, ultra-smooth 60fps micro-motion, luxury editorial commercial aesthetic, zero watermarks.',
  },
  {
    id: 'hook-2',
    stage: 'hook',
    title: 'Hook 2 — Boring PDF Card Toss vs Royal Animated Link',
    platformFocus: 'Instagram Reels',
    overlayText: 'Stop sending boring PDF wedding cards in 2027 🚫💍',
    audioCue: 'Subtle paper whoosh sound transitioning into dreamy slowed Sufi Oud chord',
    veoPrompt:
      'Vertical 9:16 crisp overhead flat-lay transition on a warm cream travertine marble table decorated with fresh jasmine buds and brass diyas. On the left, a plain dull paper card is gently pushed out of frame by a hand, immediately revealing a glowing smartphone in the center displaying a breathtaking royal blush-peony silk curtain animated wedding website opening smoothly to reveal arched calligraphy and falling rose petals. Soft diffused daylight from a palace window, rich warm color grading, crisp screen reflection control, high-retention editorial commercial video.',
  },
  {
    id: 'hook-3',
    stage: 'hook',
    title: 'Hook 3 — Emerald Candlelight Nikah Reveal (Muslim Luxury)',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'Bismillah ✨ The most royal Nikah & Walima invite on WhatsApp',
    audioCue: 'Gentle acoustic Islamic Nasheed hum + soft lantern chime',
    veoPrompt:
      'Vertical 9:16 intimate twilight close-up shot. Warm glowing brass Moroccan fanoos lanterns flicker softly in a dark emerald garden background with creamy bokeh. Two hands gently hold a modern smartphone showcasing an emerald-and-antique-gold Mughal jali digital Nikah invitation. As a finger taps the glowing golden crescent emblem on screen, carved ivory lace gates smoothly glide apart revealing Arabic Bismillah calligraphy and floating golden starlight. Rich cinematic contrast, warm candlelight reflections on skin, ultra-detailed 4K vertical reel aesthetic.',
  },
  {
    id: 'hook-4',
    stage: 'hook',
    title: 'Hook 4 — Satin Ribbon Untie Keepsake Box (Pinterest Viral)',
    platformFocus: 'Pinterest Video Pin',
    overlayText: 'Save this if you want guests talking about your wedding invite 🎀',
    audioCue: 'Delicate silk untying ASMR + romantic solo violin & sitar pluck',
    veoPrompt:
      'Vertical 9:16 dreamy aesthetic close-up on a blush linen bridal vanity table with pearl jewelry, white peonies, and soft morning window shadows. A hand holds a smartphone displaying a luxury blush velvet digital wedding box tied with a sculpted sage-green satin ribbon bow. On a single tap, the digital ribbon gracefully unties on screen and lifts away to reveal a watercolor garden wedding invite. Slow, hypnotic camera push-in, soft pastel editorial tones, Pinterest luxury wedding aesthetic, crystal clear screen focus.',
  },
  {
    id: 'hook-5',
    stage: 'hook',
    title: 'Hook 5 — Freelancer / Side-Hustle Money Hook (Client Demand)',
    platformFocus: 'Instagram Reels',
    overlayText: 'Designers charge ₹15,000 for this wedding website — build it with 1 prompt 💻✨',
    audioCue: 'Soft keyboard click + upbeat royal acoustic sitar drop',
    veoPrompt:
      'Vertical 9:16 cozy luxury creator desk shot in warm sunset light. A sleek laptop sits slightly blurred in the background next to a ceramic chai cup and marigold petals, while in sharp foreground focus a hand holds a smartphone showcasing a golden sandstone Rajasthani palace wedding website with animated marigold garlands swaying gently and a live countdown timer ticking. Smooth cinematic gimbal push-in from laptop toward the glowing phone screen, authentic creator studio vibe, crisp 4K vertical composition.',
  },

  // ==================== 5 HIGH-DESIRE BODY SCENES (3–10 SEC) ====================
  {
    id: 'body-1',
    stage: 'body',
    title: 'Body 1 — Parting Curtains & Watercolor Palace Fountain Hero',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'Parting royal curtains + personalized guest name on WhatsApp link 💌',
    audioCue: 'Lush romantic Bollywood instrumental / slowed reverb melody swell',
    veoPrompt:
      'Vertical 9:16 tight macro over-the-shoulder shot of a smartphone held over lush green garden foliage at sunset. On screen, pleated olive-champagne silk curtains gracefully sweep open to reveal a hand-painted watercolor stone fountain courtyard framed by florals, with elegant serif couple names appearing beneath a warm personalized guest ribbon. Soft golden petals drift down the mobile screen as the thumb begins a smooth upward scroll. Ultra-steady macro lens, crisp screen clarity, natural sunlight dappled bokeh.',
  },
  {
    id: 'body-2',
    stage: 'body',
    title: 'Body 2 — Tactile Heart Foil Scratch-to-Reveal Date',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'Guests literally scratch the golden heart to reveal your wedding date 💛',
    audioCue: 'Satisfying subtle metallic scratch ASMR + celebratory sparkle chime',
    veoPrompt:
      'Vertical 9:16 extreme close-up of a finger gently rubbing back and forth across a smartphone screen displaying a shimmering antique-gold foil heart on a cream parchment wedding website. As the finger rubs, the metallic foil cleanly wipes away to unveil the wedding date, live countdown timer, and an animated burst of rose and gold confetti across the screen. Soft warm ambient lighting, tactile ASMR visual satisfaction, razor-sharp screen focus, smooth 60fps motion.',
  },
  {
    id: 'body-3',
    stage: 'body',
    title: 'Body 3 — Pull-Down Royal Farman Scroll & Functions Carousel',
    platformFocus: 'Instagram Reels',
    overlayText: 'Pull-down royal scroll + Haldi, Mehendi, Sangeet & Nikah schedule 📜',
    audioCue: 'Soft parchment unroll sound + rhythmic festive dholki/sitar groove',
    veoPrompt:
      'Vertical 9:16 sleek handheld phone showcase in warm amber evening light with glowing string lights blurred behind. A thumb drags a golden silk tassel downward on the smartphone screen, smoothly unrolling a royal parchment Save-the-Date scroll with a burst of marigold petals. The thumb then swipes smoothly through rich 3D wedding event cards showing Haldi, Mehendi, Sangeet, and Reception with coordinated color-swatch badges. Crisp UI motion, cinematic warm palette, luxury wedding film lighting.',
  },
  {
    id: 'body-4',
    stage: 'body',
    title: 'Body 4 — Dress Code, Travel, Bilingual Toggle & Live RSVP Wall',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'Hindi/Urdu toggle + Men & Women dress code + Built-in RSVP & Duas wall 🕊️',
    audioCue: 'Calm acoustic flute & piano underscore with soft UI tap clicks',
    veoPrompt:
      'Vertical 9:16 clean editorial lifestyle shot of a person seated at a marble cafe table scrolling smoothly through a luxury mobile wedding website. The screen clearly displays coordinated pastel dress code swatches for Women and Men, a clean Google Maps venue card, hotel booking code, and an interactive Guest RSVP form & warm Blessings Wall. A finger taps the top-left language button, elegantly switching headings between English and Hindi/Urdu script. Soft natural window lighting, aspirational luxury aesthetic.',
  },
  {
    id: 'body-5',
    stage: 'body',
    title: 'Body 5 — Bonus Printable QR Venue & Photo Standee on Reception Table',
    platformFocus: 'Pinterest Video Pin',
    overlayText: 'PLUS Free Bonus: Printable QR Table Standee for Guest Photos & Maps 📸',
    audioCue: 'Warm candlelit dinner ambiance + gentle harp & piano notes',
    veoPrompt:
      'Vertical 9:16 cinematic dolly shot gliding across an opulent candlelit Indian wedding reception table styled with gold cutlery, blush roses, and ivory linen. Standing prominently in an antique brass acrylic frame is a luxury ivory-and-gold printed wedding QR standee card reading "Share Your Wedding Photos" with a crisp dark burgundy QR code. A guest hand enters frame holding a phone camera scanning the QR code effortlessly. Warm golden candlelight glow, Pinterest-worthy wedding decor cinematography, 4K shallow depth of field.',
  },

  // ==================== 5 HIGH-CONVERTING CTAs (10–14 SEC) ====================
  {
    id: 'cta-1',
    stage: 'cta',
    title: 'CTA 1 — Instagram Auto-DM Comment Trigger (Highest Conversion)',
    platformFocus: 'Instagram Reels',
    overlayText: 'Comment "WEDDING" & I’ll DM you all 36 Prompts + Free QR Tool (₹499) 👇💌',
    audioCue: 'Warm resonant closing sitar chord + subtle shimmer chime',
    veoPrompt:
      'Vertical 9:16 luxury closing showcase shot. A smartphone rests at an elegant angle on cream silk fabric surrounded by fresh blush roses, marigold petals, and a brass wax seal. The screen smoothly cycles through 4 breathtaking royal wedding invitation covers (emerald Mughal jali, blush peony silk, sunset sandstone arch, and olive fountain garden) in quick rhythmic 0.6-second luxury cuts. Clean uncluttered upper and lower safe zones left open for Instagram caption text and comment CTA overlay. Warm golden vignette, endless seamless loop feel.',
  },
  {
    id: 'cta-2',
    stage: 'cta',
    title: 'CTA 2 — Pinterest Click-Through & Save Prompt (High Intent)',
    platformFocus: 'Pinterest Video Pin',
    overlayText: 'Save this Pin & Tap Link to get 20 Indian / 10 Muslim / All 36 Prompts ✨',
    audioCue: 'Serene romantic acoustic guitar & soft wind chimes fading smoothly',
    veoPrompt:
      'Vertical 9:16 serene luxury flat-lay pull-back shot. Three smartphones lie fan-arranged on warm beige linen beside dried eucalyptus, pearls, and a golden printed QR table card—each phone showing a different animated wedding website theme (Indian Heritage, Muslim Nikah, and Royal Cinema). Gentle floating golden light dust drifts across the frame as the camera slowly rises upward, leaving a soft airy top and bottom space ideal for Pinterest title text and "Visit Site" call-to-action. Soft timeless editorial color grade.',
  },
  {
    id: 'cta-3',
    stage: 'cta',
    title: 'CTA 3 — Value Stack Offer Reveal (₹499 Pro Mega Pack)',
    platformFocus: 'Both IG & Pinterest',
    overlayText: '36 Prompts + PDF + Notion + ZIP + Free QR Tool = Just ₹499 (Link in Bio) 🎁',
    audioCue: 'Crisp luxury sparkle swell with warm celebratory crescendo',
    veoPrompt:
      'Vertical 9:16 refined creator showcase on a sunlit marble desk. A tablet displays a clean Notion prompt library grid alongside a smartphone running a live animated royal wedding website and a printed luxury QR standee card next to fresh white roses. Warm sunlight streams diagonally across the desk while the camera performs a slow smooth orbit, visually communicating a complete high-value digital bundle. Ultra-clean, minimal, high-trust aesthetic with generous clean space at top and bottom for price and CTA text.',
  },
  {
    id: 'cta-4',
    stage: 'cta',
    title: 'CTA 4 — Bride / Groom Direct Share Hook (Viral Shares)',
    platformFocus: 'Instagram Reels',
    overlayText: 'Send this to a 2026/2027 Bride or Groom — Comment "LINK" to grab the pack 💍',
    audioCue: 'Dreamy slowed-reverb wedding melody loop fade',
    veoPrompt:
      'Vertical 9:16 heartwarming candid close-up of a joyful South Asian couple dressed in subtle ivory-and-gold ethnic wear sitting together in a sunlit veranda, smiling warmly as they look together at a glowing smartphone showing their animated wedding website. Soft golden sunlight kisses their faces with dreamy foreground floral bokeh. Emotional, shareable, high-trust closing shot designed to make engaged couples instantly share and comment.',
  },
  {
    id: 'cta-5',
    stage: 'cta',
    title: 'CTA 5 — Niche Split Offer (Indian vs Muslim Nikah Packs)',
    platformFocus: 'Both IG & Pinterest',
    overlayText: 'Comment "INDIAN" (20 Pack) or "NIKAH" (10 Pack) or "PRO" (All 36) 👇✨',
    audioCue: 'Harmonious blend of soft shehnai & Sufi oud resolution note',
    veoPrompt:
      'Vertical 9:16 symmetrical split-beauty luxury table shot. Two smartphones stand side-by-side on velvet and ivory silk: the left phone glows with a warm sunset Rajasthani marigold palace wedding invite, and the right phone glows with a deep emerald-and-gold Bismillah Nikah invitation framed by glowing brass lanterns. Gentle rose petals drift slowly past both phones in slow motion. Crisp 4K symmetrical composition with clean space above and below for clear comment-keyword CTA.',
  },
];

export function buildVeoVideoKitText(brand: StudioBrand): string {
  const studio = brand.studioName || 'Noor & Vivaah Studio';
  const hooks = VEO_VIDEO_PROMPTS.filter((p) => p.stage === 'hook');
  const bodies = VEO_VIDEO_PROMPTS.filter((p) => p.stage === 'body');
  const ctas = VEO_VIDEO_PROMPTS.filter((p) => p.stage === 'cta');

  const formatSection = (title: string, items: VeoPromptItem[]) =>
    [
      `======================================================================`,
      title,
      `======================================================================`,
      ...items.flatMap((item, idx) => [
        ``,
        `[${idx + 1}] ${item.title} (${item.platformFocus})`,
        `On-Screen Text Overlay: ${item.overlayText}`,
        `Sound / Audio Cue: ${item.audioCue}`,
        `VEO PROMPT (9:16 Vertical):`,
        item.veoPrompt,
        `----------------------------------------------------------------------`,
      ]),
    ].join('\n');

  return [
    `GOOGLE VEO VIRAL VIDEO PROMPT KIT — INSTAGRAM REELS & PINTEREST PINS`,
    `Created for ${studio}`,
    ``,
    `HOW TO MIX & MATCH FOR 125+ UNIQUE HIGH-CONVERTING VIDEOS:`,
    `Pick any 1 HOOK (0-3s) + 1 or 2 BODY scenes (3-10s) + 1 CTA ending (10-14s).`,
    `Combine the generated Veo clips in CapCut / VN / Edits, add the exact On-Screen Text`,
    `Overlay inside Instagram/Pinterest safe zones, and sync with trending wedding audio!`,
    ``,
    `INSTAGRAM REELS ALGORITHM CHEATSHEET:`,
    `- Length: 9 to 14 seconds (triggers high rewatch & loop completion rate)`,
    `- Hook text visible in Frame 1 (first 0.3 sec) in center-upper safe zone`,
    `- Use SuperProfile Auto-DM keyword ("Comment WEDDING / NIKAH / PRO") to explode comments`,
    `- Best Hashtags: #IndianWeddingInvite #DigitalWeddingCard #NikahInvitation #WeddingWebsite #ShaadiCard`,
    ``,
    `PINTEREST ALGORITHM & SEO CHEATSHEET:`,
    `- Aspect Ratio: Strictly 9:16 vertical (1080x1920), calm smooth motion (no harsh flashing)`,
    `- Pin Title (SEO): "Royal Animated Indian & Muslim Wedding Invitation Website Prompts + Free QR Tool"`,
    `- Add your SuperProfile / Gumroad / Payhip product link directly as the Destination URL`,
    `- Best Keywords: indian wedding invitation template, muslim nikah invite digital, animated wedding website, wedding qr code sign`,
    ``,
    formatSection('PART 1: SCROLL-STOPPING HOOK PROMPTS (0-3 SECONDS)', hooks),
    ``,
    formatSection('PART 2: HIGH-DESIRE BODY SHOWCASE PROMPTS (3-10 SECONDS)', bodies),
    ``,
    formatSection('PART 3: HIGH-CONVERTING CTA CLOSING PROMPTS (10-14 SECONDS)', ctas),
  ].join('\n');
}
