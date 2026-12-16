import { CoupleDetails, StudioBrand, WeddingTheme } from '../types';
import { getMoodById, getTrackById } from './ambientAudio';

export interface PromptGeneratorOptions {
  mode: 'template' | 'filled';
}

export function generateMasterPrompt(
  theme: WeddingTheme,
  couple: CoupleDetails,
  brand: StudioBrand,
  options: PromptGeneratorOptions = { mode: 'template' }
): string {
  const isMuslim = theme.collection === 'muslim';
  const isFilled = options.mode === 'filled';

  const groomName = isFilled ? couple.groomName : '[Groom Name]';
  const groomParents = isFilled ? couple.groomParents : '[Father Name] & [Mother Name]';
  const brideName = isFilled ? couple.brideName : '[Bride Name]';
  const brideParents = isFilled ? couple.brideParents : '[Father Name] & [Mother Name]';
  const closingLine = isFilled
    ? couple.closingFamily
    : isMuslim
      ? '[With duas & warmth, the ___ & ___ families]'
      : '[With love, the ___ & ___ families]';

  const ceremonyDate = isFilled ? couple.ceremonyDateDisplay : '[Day, Date Month Year]';
  const ceremonyTime = isFilled
    ? couple.ceremonyTime
    : isMuslim
      ? '[Nikah time, e.g. After Maghrib 6:45 PM]'
      : '[Pheras time, e.g. 10:30 PM]';
  const venue = isFilled
    ? `${couple.venueName}, ${couple.venueAddress}`
    : '[Venue Name, Full Address]';
  const mapsLink = isFilled ? couple.mapsLink : '[Paste Google Maps Link]';

  const dressWomen = isFilled
    ? couple.dressCodeWomen
    : '[Women attire guidance, e.g. Pastel lehengas, silk anarkalis or modest gowns]';
  const dressMen = isFilled
    ? couple.dressCodeMen
    : '[Men attire guidance, e.g. Sherwani, bandhgala, or classic formal suit]';
  const transport = isFilled
    ? couple.transportationInfo
    : '[Shuttle pickup point, timing, or valet parking details]';
  const accommodation = isFilled
    ? `${couple.accommodationInfo}${couple.hotelBookingCode ? ` (Booking Code: ${couple.hotelBookingCode})` : ''}`
    : '[Recommended nearby hotel name & group booking code]';

  const functionsBlock = isFilled
    ? couple.functions
        .map(
          (fn) =>
            `- [${fn.name} | ${fn.dayDate} | ${fn.time} | ${fn.place} | ${fn.dressCode} | ${fn.colorName}]`
        )
        .join('\n')
    : isMuslim
      ? [
          '- [Mayoon & Haldi | ___ | ___ | ___ | Warm Mustard & Cream | mustard]',
          '- [Mehndi & Dholki | ___ | ___ | ___ | Emerald & Sage | emerald]',
          '- [Nikah-e-Masnoon | ___ | ___ | ___ | Ivory & Champagne Gold | gold]',
          '- [Rukhsati | ___ | ___ | ___ | Royal Festive Attire | maroon]',
          '- [Dawat-e-Walima | ___ | ___ | ___ | Modest Formal Jewel Tones | navy & gold]',
        ].join('\n')
      : [
          '- [Mata Pujan | ___ | ___ | ___ | Traditional Beige | beige]',
          '- [Haldi | ___ | ___ | ___ | Shades of Yellow | yellow]',
          '- [Mehendi | ___ | ___ | ___ | Wear Green | green]',
          '- [Sangeet | ___ | ___ | ___ | Indo-Western | purple & pink]',
          '- [Baraat & Pheras | ___ | ___ | ___ | Festive Red & Gold | red & gold]',
        ].join('\n');

  const receptionLine = isFilled
    ? `${couple.receptionTitle}: [${couple.receptionDate} | ${couple.receptionTime} | ${couple.receptionPlace} | ${couple.receptionDressCode}]`
    : isMuslim
      ? 'Dawat-e-Walima: [day & date | time | place | modest formal dress code]'
      : 'Reception: [day & date | time | place | dress code]';

  const emblemSpec = isMuslim
    ? 'crisp Arabic Bismillah-ir-Rahman-ir-Rahim calligraphy medallion and subtle Hilal crescent ornament (strictly Islamic motifs only—no idols or non-Islamic religious symbols)'
    : 'minimalist fine-line gold Ganesh ji medallion emblem';

  const languageSpec = isMuslim
    ? 'Bilingual switcher built right into the floating top corner: [English / Urdu-Hinglish (اردو)] so elders and younger guests can read effortlessly.'
    : 'Bilingual switcher built right into the floating top corner: [English / Hindi (हिन्दी)] so elders and younger guests can read effortlessly.';

  const selectedTrack = getTrackById(couple.presetTrackId);
  const selectedMood = getMoodById(couple.audioMood);

  const musicSpec =
    isFilled && couple.musicMode === 'youtube'
      ? `- Music Button: Add an elegant floating "${isMuslim ? 'Our Melody' : 'Our Song'}" button that opens: ${couple.youtubeLink}`
      : isFilled && couple.musicMode === 'mp3' && couple.customAudioUrl.trim()
        ? `- Custom MP3 Audio (${selectedMood.label} mood): Stream "${couple.customAudioLabel || 'Our Wedding Song'}" from ${couple.customAudioUrl.trim()}, fade in softly over 2 seconds on cover open, loop smoothly at ${selectedMood.playbackRate}x pacing, and include a minimal floating play/pause toggle.`
        : `- Multi-Variant Background Audio: Synthesize or stream a royalty-free "${selectedTrack.name}" (${selectedTrack.subtitle}) track processed in the "${selectedMood.label}" mood (${selectedMood.tagline}). Fade in softly over 2 seconds on cover open, loop gently, and include a minimal floating play/pause equalizer pill.\n- Also support swapping to a custom MP3 URL or YouTube song link cleanly.`;

  const copyrightFooter = brand.includeCreditInFooter
    ? `Include a subtle, tasteful single-line copyright credit in the very bottom footer: "© ${new Date().getFullYear()} ${brand.copyrightOwner}${brand.websiteOrHandle ? ` · ${brand.websiteOrHandle}` : ''}".`
    : `Keep the footer 100% white-label with only the couple's family names (all code and SVG artwork authored fresh with zero third-party copyright).`;

  return `Create a single-file interactive ${isMuslim ? 'Muslim Nikah & Walima' : 'Indian'} wedding invitation website (standalone HTML artifact) crafted specifically for mobile phones, designed in the original "${theme.name}" (${theme.subtitle}) theme${theme.isRoyalCinema ? ' — Royal Cinema Edition' : ''}.

100% ORIGINAL COPYRIGHT & OWNERSHIP
Author all HTML, CSS, inline SVG artwork, and vanilla JavaScript cleanly from scratch for ${brand.studioName}. Use zero copied third-party code, zero external image CDNs, and zero watermarked assets.

COUPLE & FAMILY
- Groom: ${groomName}, ${isMuslim ? 'son of (Farzand-e-Arjumand)' : 'son of'} ${groomParents}
- Bride: ${brideName}, ${isMuslim ? 'daughter of (Dukhtar-e-Nek Akhtar)' : 'daughter of'} ${brideParents}
- Closing line: ${closingLine}

${isMuslim ? 'NIKAH & CEREMONY DETAILS' : 'WEDDING DETAILS'}
- Date: ${ceremonyDate}, ${ceremonyTime}
- Venue: ${venue}
- Google Maps link: ${mapsLink}

${isMuslim ? 'CEREMONIES & GATHERINGS' : 'WEDDING FUNCTIONS'} (name | day & date | time | place | dress code | colour)
${functionsBlock}
- ${receptionLine}

DRESS CODE (WOMEN & MEN) + TRAVEL & STAY
- Women Dress Code: ${dressWomen}
- Men Dress Code: ${dressMen}
- Transportation: ${transport}
- Accommodation: ${accommodation}

PHOTOS
I have attached [number] photos. Use photo #[1] as a soft, blurred, slowly zooming (Ken Burns) backdrop behind the couple names on the hero screen inside a thin metallic arch frame. Display all photos in the "${isMuslim ? 'Our Journey' : 'Our Story'}" swipeable 3D carousel with short heartfelt captions.

MUSIC & SONG VARIANTS
${musicSpec}

UNIQUE COMPETITOR-BEATING FEATURES (MUST INCLUDE)
1. Personalized Guest Name URL Greeting: Read "?guest=..." from the page URL (e.g. ?guest=Mr.+Ahmed+Khan). When present, display a warm personalized ribbon on both the cover and the hero screen ("${isMuslim ? 'With Warm Salaam to' : 'Warmly Inviting'} [Guest Name]").
2. Live Bilingual Toggle: ${languageSpec}
3. Tactile Interactive Date Reveal: ${
    theme.revealType === 'heart-scratch' || theme.revealType === 'scratch-foil'
      ? 'Use a real HTML5 Canvas metallic heart foil scratch-off where guests rub their finger across the heart to clear the foil and trigger a confetti burst.'
      : theme.revealType === 'pull-scroll'
        ? 'Use a real draggable golden silk tassel beneath twin golden rods so guests physically pull downward (or tap) to unroll the parchment Save-the-Date scroll.'
        : theme.revealDescription
  }
4. Built-in Guest RSVP Form, WhatsApp RSVP Handoff & Live Blessings Wall: Guests enter Full Name, Attending / Unable to Attend, Guest Count, and a heartfelt ${isMuslim ? 'Dua' : 'Blessing'}, immediately displaying their message on the Blessings Wall with a 1-tap WhatsApp RSVP confirmation button.
5. One-Tap Calendar (.ics), Copy Address & Copy Hotel Booking Code.

DESIGN & INTERACTIVE FLOW (EXACT ORDER)
1. Opening Ritual ("${theme.openingTitle}"):
   ${theme.openingDescription}
   Display a lightweight loader until fonts, images, and audio are ready, then show "${theme.openingTitle}". On tap: execute the smooth parting/opening transition, release falling petals, and gently fade in audio.
2. First Screen — Hero (exactly 100svh, vertically centered, never cut off on mobile):
   Top ${emblemSpec}, optional personalized guest greeting ribbon, "${isMuslim ? 'In the Name of Allah, the Most Merciful' : 'Together with their families'}", groom's name with soft reveal, "Son of ...", "&", bride's name, "Daughter of ...", the invitation line, and an animated scroll-down cue.
3. Save the Date — Interactive Reveal ("${theme.revealTitle}"):
   ${theme.revealDescription}
   Show a clear visual gesture cue ("${theme.revealHint}"). Completing it triggers a petal & confetti burst, unveils the full date plaque, a live tabular countdown (days · hrs · min · sec), and an "Add to Calendar" button.
4. ${isMuslim ? 'Ceremonies & Gatherings' : 'Wedding Festivities'} (${theme.festivitiesLabel}):
   Present each function using the "${theme.festivitiesLabel}" interactive layout with day, time, venue, and exact dress-code color swatch.
5. Dress Code (Women & Men):
   Coordinated 4-color palette swatches above crisp styling guidance cards for Women and Men.
6. ${isMuslim ? 'Our Journey' : 'Our Story'} (${theme.storyFrame.toUpperCase()} Frame Carousel):
   Swipeable photo carousel framed in "${theme.storyFrame}" geometry with short captions and pagination dots.
7. ${isMuslim ? 'Dawat-e-Walima' : 'Grand Reception'} Highlight Card:
   Rich contrasting luxury card (${theme.palette.primary} / ${theme.palette.bgSecondary}) with antique metallic typography.
8. Venue, Directions & Travel / Accommodation:
   Illustrated route card with "Get Directions" and "Copy Address", followed by Transportation and Hotel Accommodation cards with a 1-tap copyable booking code.
9. Built-in Guest RSVP Form & Live Blessings Wall:
   Interactive attendance selector, guest counter, heartfelt wishes textarea, instant confirmation state, WhatsApp RSVP shortcut, and live Blessings Wall cards.
10. Closing Blessing & Footer:
    ${isMuslim ? 'Arabic Dua "Barakallahu Lakuma wa Baraka Alaikuma" with "Remember us in your Duas"' : 'Minimal Ganesh ji crest with "We can\'t wait to celebrate with you"'}, family names. ${copyrightFooter}

VISUAL STYLE & COLOR SYSTEM
- Palette: Canvas ${theme.palette.bg}, Surface ${theme.palette.surface}, Primary ${theme.palette.primary}, Accent ${theme.palette.accent}, Ink ${theme.palette.text} (${theme.palette.isDark ? 'Regal Dark Mode' : 'Luminous Light Paper'}).
- Typography: Playfair Display${isMuslim ? ' + Amiri (for Arabic/Urdu calligraphy)' : ' + Noto Sans Devanagari (for Hindi)'} for names & headings; Plus Jakarta Sans for crisp mobile readability.
- Mobile Performance Guarantee: Preload assets behind the cover, animate compositor properties (transform, opacity) at silky 60fps on iPhone and Android devices.`;
}
