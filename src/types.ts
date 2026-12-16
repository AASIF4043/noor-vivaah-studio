export type ThemeCollection = 'indian' | 'muslim';

export type LanguageCode = 'en' | 'hi' | 'ur';

export type OpeningRitualType =
  | 'rose-doors'
  | 'jharokha-shutters'
  | 'lotus-bloom'
  | 'marigold-curtain'
  | 'shagun-box'
  | 'peacock-fan'
  | 'pearl-veil'
  | 'moon-clouds'
  | 'bandhani-unfold'
  | 'butterfly-flight'
  | 'noir-envelope'
  | 'velvet-curtain'
  | 'crystal-shatter'
  | 'marble-doors'
  | 'card-fan'
  | 'camera-iris'
  | 'rangoli-draw'
  | 'oyster-pearl'
  | 'botanical-wreath'
  | 'glass-dome'
  | 'mughal-jali'
  | 'crescent-envelope'
  | 'attar-mist'
  | 'zardozi-curtain'
  | 'mashrabiya-doors'
  | 'fanoos-glow'
  | 'desert-dome'
  | 'sadaf-arch'
  | 'dholki-canopy'
  | 'nikahnama-book'
  // 6 New Royal Cinema Openers
  | 'lace-palace-doors'
  | 'olive-curtain-garden'
  | 'peony-silk-curtains'
  | 'white-jali-arch'
  | 'sunset-darbar-arch'
  | 'satin-ribbon-box';

export type RevealMechanicType =
  | 'hold-bloom'
  | 'light-diya'
  | 'brush-petals'
  | 'spin-mandala'
  | 'place-ring'
  | 'break-seal'
  | 'trace-heart'
  | 'release-lanterns'
  | 'turn-page'
  | 'slide-garden'
  | 'scratch-foil'
  | 'heart-scratch'
  | 'pop-champagne'
  | 'connect-stars'
  | 'turn-hourglass'
  | 'peel-sticker'
  | 'spotlight-dark'
  | 'raise-sun'
  | 'ocean-wave'
  | 'unfold-accordion'
  | 'strike-gong'
  | 'pull-scroll';

export type FestivitiesLayoutType =
  | 'carousel-3d'
  | 'flip-grid'
  | 'day-tabs'
  | 'accordion'
  | 'ticket-list'
  | 'pocket-envelopes'
  | 'medallion-bar'
  | 'stacked-cards';

export type StoryFrameType = 'arch' | 'circle' | 'oval' | 'polaroid' | 'octagon' | 'square';

export interface ThemePalette {
  bg: string;
  bgSecondary: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  textMuted: string;
  isDark: boolean;
  petalColors: [string, string, string];
}

export interface WeddingTheme {
  id: string;
  index: string;
  name: string;
  collection: ThemeCollection;
  isRoyalCinema?: boolean;
  backdropImage?: string;
  subtitle: string;
  inspiredConcept: string;
  palette: ThemePalette;
  openingType: OpeningRitualType;
  openingTitle: string;
  openingActionLabel: string;
  openingDescription: string;
  revealType: RevealMechanicType;
  revealTitle: string;
  revealHint: string;
  revealDescription: string;
  festivitiesLayout: FestivitiesLayoutType;
  festivitiesLabel: string;
  storyFrame: StoryFrameType;
  headerEmblem: 'ganesh' | 'bismillah';
  coverHeading: string;
  coverSubheading: string;
  uniqueTwist: string;
  cornerStyle: 'roses' | 'marigold' | 'lotus' | 'botanical' | 'jali' | 'stars' | 'pearls' | 'lanterns';
}

export interface WeddingFunction {
  id: string;
  name: string;
  dayDate: string;
  time: string;
  place: string;
  dressCode: string;
  colorHex: string;
  colorName: string;
  scene: 'puja' | 'haldi' | 'mehendi' | 'sangeet' | 'pheras' | 'nikah' | 'walima' | 'dholki' | 'rukhsati';
}

export interface StoryPhoto {
  id: string;
  url: string;
  caption: string;
}

export type PresetTrackId =
  | 'oud-nasheed'
  | 'qawwali-harmonium'
  | 'daf-nasheed'
  | 'midnight-rabab'
  | 'shehnai-sitar'
  | 'festive-shehnai'
  | 'piano-strings'
  | 'flute-garden';

export type AudioMoodVariant = 'original' | 'slowed-reverb' | 'acoustic' | 'festive';

export interface CoupleDetails {
  groomName: string;
  groomParents: string;
  brideName: string;
  brideParents: string;
  closingFamily: string;
  ceremonyDate: string; // YYYY-MM-DD for countdown
  ceremonyDateDisplay: string;
  ceremonyTime: string;
  ceremonyLabel: string;
  venueName: string;
  venueAddress: string;
  mapsLink: string;
  photoAlbumUrl: string;
  receptionTitle: string;
  receptionDate: string;
  receptionTime: string;
  receptionPlace: string;
  receptionDressCode: string;
  // Dress code (Men & Women) + Travel & Accommodation
  dressCodeWomen: string;
  dressCodeMen: string;
  dressPalette: [string, string, string, string];
  transportationInfo: string;
  accommodationInfo: string;
  hotelBookingCode: string;
  // RSVP & Blessings Wall
  enableRsvp: boolean;
  enableBlessingsWall: boolean;
  rsvpWhatsappNumber: string;
  // Music & Variants
  musicMode: 'preset' | 'mp3' | 'youtube';
  presetTrackId: PresetTrackId;
  audioMood: AudioMoodVariant;
  customAudioUrl: string;
  customAudioLabel: string;
  youtubeLink: string;
  defaultLanguage: LanguageCode;
  previewGuestName: string;
  functions: WeddingFunction[];
  storyPhotos: StoryPhoto[];
}

export interface StudioBrand {
  studioName: string;
  copyrightOwner: string;
  websiteOrHandle: string;
  whatsappNumber: string;
  includeCreditInFooter: boolean;
}

export interface GuestRsvpEntry {
  id: string;
  inviteSlug: string;
  guestName: string;
  attending: 'yes' | 'no';
  guestCount: number;
  contactInfo: string;
  message: string;
  createdAt: string;
}

export interface PublishedInviteRecord {
  slug: string;
  themeId: string;
  couple: CoupleDetails;
  brand: StudioBrand;
  viewCount: number;
  publishedAt: string;
  updatedAt: string;
}

export type AppView = 'catalog' | 'studio' | 'freebies' | 'bundles' | 'brand';
