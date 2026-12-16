import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CalendarPlus,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Music,
  RotateCcw,
  Send,
  Shirt,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INVITE_COPY } from '../data/defaults';
import {
  CoupleDetails,
  GuestRsvpEntry,
  LanguageCode,
  StudioBrand,
  WeddingTheme,
} from '../types';
import { AmbientSynthPlayer, getMoodById, getTrackById } from '../utils/ambientAudio';
import {
  addGuestRsvp,
  buildWhatsappRsvpLink,
  loadRsvpsForSlug,
  slugifyCouple,
} from '../utils/inviteStore';
import { MotifEmblem } from './MotifEmblem';
import { HeartScratchReveal, PullScrollReveal } from './TactileReveals';

interface MobilePreviewProps {
  theme: WeddingTheme;
  couple: CoupleDetails;
  brand: StudioBrand;
  previewLang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  inviteSlug?: string;
  fullScreenMode?: boolean;
  onRsvpSubmitted?: (entry: GuestRsvpEntry) => void;
}

export const MobilePreview: React.FC<MobilePreviewProps> = ({
  theme,
  couple,
  brand,
  previewLang,
  onChangeLang,
  inviteSlug,
  fullScreenMode = false,
  onRsvpSubmitted,
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [revealProgress, setRevealProgress] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [activeEventIdx, setActiveEventIdx] = useState(0);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [openAccordionId, setOpenAccordionId] = useState<string>(couple.functions[0]?.id ?? '');
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [countdown, setCountdown] = useState({ d: '00', h: '00', m: '00', s: '00' });

  // RSVP Form State
  const effectiveSlug = inviteSlug || slugifyCouple(couple.groomName, couple.brideName);
  const [rsvpName, setRsvpName] = useState(couple.previewGuestName || '');
  const [rsvpAttending, setRsvpAttending] = useState<'yes' | 'no'>('yes');
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpContact, setRsvpContact] = useState('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [submittedRsvp, setSubmittedRsvp] = useState<GuestRsvpEntry | null>(null);
  const [blessings, setBlessings] = useState<GuestRsvpEntry[]>([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const synthRef = useRef<AmbientSynthPlayer | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const isMuslim = theme.collection === 'muslim';
  const p = theme.palette;
  const copy = INVITE_COPY[theme.collection][previewLang] || INVITE_COPY[theme.collection].en;
  const activeMood = getMoodById(couple.audioMood);

  // Sync guest name placeholder into RSVP form when preview guest changes
  useEffect(() => {
    if (couple.previewGuestName && !submittedRsvp) {
      setRsvpName(couple.previewGuestName);
    }
  }, [couple.previewGuestName, submittedRsvp]);

  // Load saved blessings for this invite slug
  useEffect(() => {
    setBlessings(loadRsvpsForSlug(effectiveSlug));
  }, [effectiveSlug]);

  // Reset interactive states when theme changes
  useEffect(() => {
    setIsOpened(false);
    setRevealProgress(0);
    setIsRevealed(false);
    setShowBurst(false);
    setActiveEventIdx(0);
    setFlippedIds({});
    setActiveDayIdx(0);
    setActiveStoryIdx(0);
    setOpenAccordionId(couple.functions[0]?.id ?? '');
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [theme.id, couple.functions]);

  // Real background audio engine (8 Preset Tracks × 4 Live Mood Variants OR Custom MP3 URL with fade-in)
  useEffect(() => {
    const stopAll = () => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (synthRef.current) {
        synthRef.current.stop();
      }
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
      }
    };

    if (!isOpened || !soundOn || couple.musicMode === 'youtube') {
      stopAll();
      setAudioError(null);
      return stopAll;
    }

    if (couple.musicMode === 'mp3' && couple.customAudioUrl.trim()) {
      if (synthRef.current) synthRef.current.stop();
      setAudioError(null);

      const audio = htmlAudioRef.current || new Audio();
      htmlAudioRef.current = audio;
      audio.loop = true;
      audio.crossOrigin = 'anonymous';
      if (audio.src !== couple.customAudioUrl.trim()) {
        audio.src = couple.customAudioUrl.trim();
      }
      audio.playbackRate = activeMood.playbackRate;
      audio.volume = 0.02;

      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            let vol = 0.02;
            fadeTimerRef.current = window.setInterval(() => {
              vol = Math.min(0.6, vol + 0.04);
              audio.volume = vol;
              if (vol >= 0.6 && fadeTimerRef.current !== null) {
                window.clearInterval(fadeTimerRef.current);
                fadeTimerRef.current = null;
              }
            }, 120);
          })
          .catch(() => {
            setAudioError('Could not stream MP3 URL — check direct .mp3 link or CORS');
          });
      }
    } else {
      if (htmlAudioRef.current) htmlAudioRef.current.pause();
      setAudioError(null);
      if (!synthRef.current) {
        synthRef.current = new AmbientSynthPlayer();
      }
      synthRef.current.start(couple.presetTrackId, couple.audioMood || 'original');
    }

    return stopAll;
  }, [
    isOpened,
    soundOn,
    couple.musicMode,
    couple.presetTrackId,
    couple.audioMood,
    couple.customAudioUrl,
    activeMood.playbackRate,
  ]);

  // Clean up audio strictly on unmount
  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearInterval(fadeTimerRef.current);
      if (synthRef.current) synthRef.current.stop();
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current.src = '';
      }
    };
  }, []);

  // Live countdown timer
  useEffect(() => {
    const compute = () => {
      const target = new Date(`${couple.ceremonyDate}T18:30:00`).getTime();
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown({
        d: String(d).padStart(2, '0'),
        h: String(h).padStart(2, '0'),
        m: String(m).padStart(2, '0'),
        s: String(s).padStart(2, '0'),
      });
    };
    compute();
    const id = window.setInterval(compute, 1000);
    return () => window.clearInterval(id);
  }, [couple.ceremonyDate]);

  const triggerRevealComplete = () => {
    setIsRevealed(true);
    setRevealProgress(100);
    setShowBurst(true);
    window.setTimeout(() => setShowBurst(false), 1400);
  };

  const handleRevealInteract = () => {
    if (isRevealed) return;
    if (
      theme.revealType === 'break-seal' ||
      theme.revealType === 'release-lanterns' ||
      theme.revealType === 'connect-stars'
    ) {
      const next = revealProgress + 34;
      if (next >= 100) {
        triggerRevealComplete();
      } else {
        setRevealProgress(next);
      }
    } else {
      triggerRevealComplete();
    }
  };

  const handleDownloadIcs = () => {
    const cleanDate = couple.ceremonyDate.replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${cleanDate}T130000Z`,
      `DTEND:${cleanDate}T180000Z`,
      `SUMMARY:${couple.groomName} & ${couple.brideName} — ${theme.coverHeading}`,
      `LOCATION:${couple.venueName}, ${couple.venueAddress}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${couple.groomName.toLowerCase().replace(/\s+/g, '-')}-wedding.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(`${couple.venueName}, ${couple.venueAddress}`);
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleCopyHotelCode = () => {
    if (!couple.hotelBookingCode.trim()) return;
    navigator.clipboard?.writeText(couple.hotelBookingCode.trim());
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    const saved = addGuestRsvp({
      inviteSlug: effectiveSlug,
      guestName: rsvpName.trim(),
      attending: rsvpAttending,
      guestCount: rsvpAttending === 'yes' ? rsvpCount : 0,
      contactInfo: rsvpContact.trim(),
      message: rsvpMessage.trim(),
    });
    setSubmittedRsvp(saved);
    setBlessings((prev) => [saved, ...prev]);
    setRsvpMessage('');
    onRsvpSubmitted?.(saved);
  };

  const dayGroups = useMemo(() => {
    const map = new Map<string, typeof couple.functions>();
    couple.functions.forEach((fn) => {
      const existing = map.get(fn.dayDate) || [];
      existing.push(fn);
      map.set(fn.dayDate, existing);
    });
    return Array.from(map.entries());
  }, [couple.functions]);

  const heroPhoto = couple.storyPhotos[0]?.url;

  const storyRadiusClass =
    theme.storyFrame === 'circle'
      ? 'rounded-full aspect-square max-w-[215px]'
      : theme.storyFrame === 'arch'
        ? 'rounded-t-[115px] rounded-b-2xl aspect-[3/4] max-w-[215px]'
        : theme.storyFrame === 'oval'
          ? 'rounded-[999px] aspect-[3/4] max-w-[205px]'
          : theme.storyFrame === 'polaroid'
            ? 'rounded-md aspect-[4/5] max-w-[215px] p-2 pb-7 bg-white'
            : 'rounded-2xl aspect-[4/5] max-w-[215px]';

  const altLang: LanguageCode = isMuslim ? 'ur' : 'hi';
  const altLangLabel = isMuslim ? 'اردو' : 'हिन्दी';

  const isPartingDoubleGate =
    theme.openingType === 'lace-palace-doors' ||
    theme.openingType === 'olive-curtain-garden' ||
    theme.openingType === 'peony-silk-curtains' ||
    theme.openingType === 'white-jali-arch' ||
    theme.openingType === 'sunset-darbar-arch';

  const starterBlessings = useMemo(() => {
    const nonEmpty = blessings.filter((b) => b.message.trim().length > 0);
    if (nonEmpty.length > 0) return nonEmpty;
    return isMuslim
      ? [
          {
            id: 'sample-1',
            inviteSlug: effectiveSlug,
            guestName: 'Imran & Nadia Qureshi',
            attending: 'yes' as const,
            guestCount: 3,
            contactInfo: '',
            message: 'Barakallahu Lakuma! May Allah fill your home with barakah, love & peace.',
            createdAt: new Date().toISOString(),
          },
        ]
      : [
          {
            id: 'sample-1',
            inviteSlug: effectiveSlug,
            guestName: 'Rajiv & Meera Verma',
            attending: 'yes' as const,
            guestCount: 4,
            contactInfo: '',
            message: 'Wishing you a lifetime of laughter, togetherness, and endless blessings!',
            createdAt: new Date().toISOString(),
          },
        ];
  }, [blessings, isMuslim, effectiveSlug]);

  const screenContent = (
    <div
      className={`relative w-full h-full overflow-hidden ${
        fullScreenMode ? '' : 'rounded-[33px]'
      }`}
      style={{ background: p.bg, color: p.text }}
    >
      {/* Floating In-Invite Controls (Language + Sound) */}
      {isOpened && (
        <div
          className={`absolute ${
            fullScreenMode ? 'top-4' : 'top-8'
          } left-3 right-3 z-40 flex items-center justify-between pointer-events-none`}
        >
          <button
            type="button"
            onClick={() => onChangeLang(previewLang === 'en' ? altLang : 'en')}
            className="pointer-events-auto px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md border transition-colors cursor-pointer"
            style={{
              background: p.isDark ? 'rgba(12,12,16,0.72)' : 'rgba(255,255,255,0.88)',
              borderColor: `${p.accent}88`,
              color: p.text,
            }}
          >
            {previewLang === 'en' ? altLangLabel : 'EN'}
          </button>
          {couple.musicMode === 'youtube' ? (
            <a
              href={couple.youtubeLink || 'https://youtube.com'}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md border transition-colors"
              style={{
                background: p.isDark ? 'rgba(12,12,16,0.72)' : 'rgba(255,255,255,0.88)',
                borderColor: `${p.accent}88`,
                color: p.accent,
              }}
            >
              <Music className="w-3 h-3" />
              <span>{isMuslim ? 'Our Melody' : 'Our Song'}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md border cursor-pointer max-w-[180px]"
              style={{
                background: p.isDark ? 'rgba(12,12,16,0.72)' : 'rgba(255,255,255,0.88)',
                borderColor: `${p.accent}88`,
                color: p.accent,
              }}
              aria-label={soundOn ? 'Mute background music' : 'Play background music'}
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="text-[10px] font-medium truncate" style={{ color: p.text }}>
                {!soundOn
                  ? 'Muted'
                  : couple.musicMode === 'mp3' && couple.customAudioUrl.trim()
                    ? couple.customAudioLabel.trim() || 'Custom MP3'
                    : `${getTrackById(couple.presetTrackId).name}`}
              </span>
            </button>
          )}
        </div>
      )}

      {isOpened && audioError && (
        <div className="absolute top-16 left-4 right-4 z-40 px-2.5 py-1.5 rounded-lg bg-[#18181B]/90 text-[#FDE68A] text-[10px] text-center">
          {audioError}
        </div>
      )}

      {/* Falling Petals Layer (after opening) */}
      {isOpened && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <span
              key={i}
              className="animate-petal absolute top-0 rounded-[65%_35%_65%_35%]"
              style={{
                left: `${8 + i * 10.5}%`,
                width: i % 2 === 0 ? '9px' : '7px',
                height: i % 2 === 0 ? '13px' : '10px',
                background: p.petalColors[i % 3],
                opacity: 0.72,
                ['--dur' as string]: `${5.5 + (i % 4) * 1.4}s`,
                ['--delay' as string]: `${(i * 0.7) % 3.5}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* ==================== STAGE 1: INTERACTIVE OPENING COVER ==================== */}
      {isPartingDoubleGate ? (
        /* ROYAL CINEMA PARTING CURTAINS / LACE PALACE DOORS / OLIVE BOTANICAL DOORS */
        <div
          onClick={() => setIsOpened(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setIsOpened(true);
          }}
          aria-label={theme.openingTitle}
          className={`absolute inset-0 z-40 overflow-hidden cursor-pointer transition-opacity duration-700 ${
            isOpened ? 'pointer-events-none opacity-0 delay-300' : 'opacity-100'
          }`}
        >
          {/* Left Gate / Curtain Panel */}
          <div
            className={`absolute inset-y-0 left-0 w-1/2 border-r transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpened ? '-translate-x-full' : 'translate-x-0'
            }`}
            style={{
              borderColor: `${p.accent}99`,
              background:
                theme.openingType === 'olive-curtain-garden'
                  ? 'repeating-linear-gradient(90deg, #5C6D4B 0px, #687A55 14px, #526142 26px)'
                  : theme.openingType === 'peony-silk-curtains'
                    ? 'repeating-linear-gradient(90deg, #EBC5CC 0px, #F5DADF 16px, #DFB3BC 28px)'
                    : theme.openingType === 'lace-palace-doors'
                      ? 'linear-gradient(160deg, #FBF8F1 0%, #ECE6D8 100%)'
                      : theme.openingType === 'sunset-darbar-arch'
                        ? 'linear-gradient(160deg, #C78946 0%, #8C4724 100%)'
                        : 'linear-gradient(160deg, #FAF8F3 0%, #EAE3D5 100%)',
            }}
          >
            {/* Architectural decorative filigree / botanical emboss lines */}
            <div
              className="absolute inset-3 border-2 rounded-tl-[80px] opacity-40 pointer-events-none"
              style={{ borderColor: p.accent }}
            />
            {theme.backdropImage && (
              <img
                src={theme.backdropImage}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-multiply pointer-events-none"
              />
            )}
          </div>

          {/* Right Gate / Curtain Panel */}
          <div
            className={`absolute inset-y-0 right-0 w-1/2 border-l transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpened ? 'translate-x-full' : 'translate-x-0'
            }`}
            style={{
              borderColor: `${p.accent}99`,
              background:
                theme.openingType === 'olive-curtain-garden'
                  ? 'repeating-linear-gradient(90deg, #526142 0px, #687A55 14px, #5C6D4B 26px)'
                  : theme.openingType === 'peony-silk-curtains'
                    ? 'repeating-linear-gradient(90deg, #DFB3BC 0px, #F5DADF 16px, #EBC5CC 28px)'
                    : theme.openingType === 'lace-palace-doors'
                      ? 'linear-gradient(200deg, #FBF8F1 0%, #ECE6D8 100%)'
                      : theme.openingType === 'sunset-darbar-arch'
                        ? 'linear-gradient(200deg, #C78946 0%, #8C4724 100%)'
                        : 'linear-gradient(200deg, #FAF8F3 0%, #EAE3D5 100%)',
            }}
          >
            <div
              className="absolute inset-3 border-2 rounded-tr-[80px] opacity-40 pointer-events-none"
              style={{ borderColor: p.accent }}
            />
            {theme.backdropImage && (
              <img
                src={theme.backdropImage}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-multiply pointer-events-none"
              />
            )}
          </div>

          {/* Center Wax / Lace Medallion Seal */}
          <div
            className={`relative z-20 h-full flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ${
              isOpened ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
            }`}
          >
            {couple.previewGuestName.trim() && (
              <div
                className="mb-5 px-4 py-1.5 rounded-full backdrop-blur-md border shadow-xs"
                style={{
                  background: 'rgba(255,252,246,0.88)',
                  borderColor: `${p.accent}88`,
                }}
              >
                <span className="text-[9px] uppercase tracking-[0.16em] block" style={{ color: p.accent }}>
                  {copy.warmInvitePrefix}
                </span>
                <span className="font-display text-xs font-semibold" style={{ color: p.primary }}>
                  {couple.previewGuestName}
                </span>
              </div>
            )}

            {/* Hanging Golden Tassel String above Medallion */}
            <div className="w-[2px] h-10 mb-[-4px]" style={{ background: p.accent }} />

            <div
              className="w-44 h-52 rounded-[999px] border-2 flex flex-col items-center justify-center px-4 shadow-2xl transition-transform duration-300 hover:scale-[1.03]"
              style={{
                background: 'linear-gradient(160deg, #FFFDF8 0%, #F3E9D6 100%)',
                borderColor: p.accent,
              }}
            >
              <MotifEmblem type={theme.headerEmblem} color={p.accent} size={38} />
              <p className="font-display text-lg font-semibold mt-2 leading-tight" style={{ color: p.primary }}>
                {theme.coverHeading}
              </p>
              <span
                className="mt-2 px-3 py-1 rounded-full text-[9px] font-semibold tracking-[0.16em] uppercase"
                style={{ background: p.primary, color: '#FFFDF8' }}
              >
                {theme.openingActionLabel}
              </span>
            </div>

            <p
              className="mt-5 text-[11px] font-medium tracking-[0.14em] uppercase px-3 py-1 rounded-full"
              style={{
                background: 'rgba(255,252,246,0.82)',
                color: p.primary,
              }}
            >
              {theme.openingTitle}
            </p>
          </div>
        </div>
      ) : theme.openingType === 'satin-ribbon-box' ? (
        /* ROYAL CINEMA SATIN RIBBON KEEPSAKE BOX */
        <div
          onClick={() => setIsOpened(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setIsOpened(true);
          }}
          aria-label={theme.openingTitle}
          className={`absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer transition-all duration-700 ${
            isOpened ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
          }`}
          style={{
            background: 'radial-gradient(circle at 50% 40%, #FFF9FA 0%, #F1DEE1 100%)',
          }}
        >
          {/* Crossed Sage Satin Ribbons */}
          <div
            className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 shadow-md transition-transform duration-700 ${
              isOpened ? '-translate-y-full' : ''
            }`}
            style={{ background: 'linear-gradient(90deg, #6A7E64, #8EA388, #6A7E64)' }}
          />
          <div
            className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 shadow-md transition-transform duration-700 ${
              isOpened ? 'translate-x-full' : ''
            }`}
            style={{ background: 'linear-gradient(180deg, #6A7E64, #8EA388, #6A7E64)' }}
          />

          <div
            className="relative z-20 w-52 h-52 rounded-full border-2 flex flex-col items-center justify-center text-center px-5 shadow-2xl"
            style={{
              background: 'linear-gradient(155deg, #FFFFFF 0%, #FAF0F2 100%)',
              borderColor: p.accent,
            }}
          >
            <MotifEmblem type={theme.headerEmblem} color={p.accent} size={40} />
            <h2 className="font-display text-xl font-semibold mt-2" style={{ color: p.primary }}>
              {theme.coverHeading}
            </h2>
            <span
              className="mt-2.5 px-3.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase"
              style={{ background: '#7A8E74', color: '#FFFFFF' }}
            >
              {theme.openingActionLabel}
            </span>
          </div>
          <p className="relative z-20 mt-8 text-[11px] font-medium tracking-[0.14em] uppercase" style={{ color: p.primary }}>
            {theme.openingTitle}
          </p>
        </div>
      ) : (
        /* CLASSIC 30 STUDIO OPENERS — UPGRADED WITH PAINTED ARCHITECTURAL COVERS */
        <div
          onClick={() => setIsOpened(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setIsOpened(true);
          }}
          aria-label={theme.openingTitle}
          className={`absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer overflow-hidden transition-all duration-700 ${
            isOpened ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
          }`}
          style={{
            background: `radial-gradient(circle at 50% 35%, ${p.bgSecondary}, ${p.bg})`,
          }}
        >
          {theme.backdropImage && (
            <>
              <img
                src={theme.backdropImage}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: p.isDark
                    ? `linear-gradient(180deg, ${p.bg}73 0%, ${p.bg}3D 46%, ${p.bg}B8 100%)`
                    : 'linear-gradient(180deg, rgba(255,252,246,0.28) 0%, rgba(255,252,246,0.12) 50%, rgba(24,20,16,0.46) 100%)',
                }}
              />
            </>
          )}

          {(theme.openingType === 'marigold-curtain' || theme.openingType === 'dholki-canopy') && (
            <div className="absolute inset-x-0 top-0 bottom-0 flex justify-between px-3 pointer-events-none opacity-85 z-10">
              {[0, 1, 2, 3].map((col) => (
                <div
                  key={col}
                  className={`flex flex-col justify-around py-10 animate-sway transition-transform duration-700 ${
                    isOpened ? (col < 2 ? '-translate-x-24' : 'translate-x-24') : ''
                  }`}
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((dot) => (
                    <span
                      key={dot}
                      className="w-4 h-4 rounded-full shadow-xs"
                      style={{ background: p.petalColors[(dot + col) % 2] }}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          {couple.previewGuestName.trim() && (
            <div
              className="relative z-20 mb-4 text-center px-4 py-1.5 rounded-full backdrop-blur-md border shadow-xs"
              style={{
                background: p.isDark ? 'rgba(14,17,24,0.82)' : 'rgba(255,252,246,0.88)',
                borderColor: `${p.accent}88`,
              }}
            >
              <p className="text-[9px] tracking-[0.16em] uppercase" style={{ color: p.accent }}>
                {copy.warmInvitePrefix}
              </p>
              <p
                className="font-display text-xs font-semibold mt-0.5"
                style={{ color: p.isDark ? '#FAF5EB' : p.primary }}
              >
                {couple.previewGuestName}
              </p>
            </div>
          )}

          <div
            className={`relative z-20 w-[240px] ${
              theme.openingType === 'shagun-box' ||
              theme.openingType === 'noir-envelope' ||
              theme.openingType === 'crescent-envelope'
                ? 'h-[200px] rounded-xl'
                : theme.openingType === 'camera-iris' ||
                    theme.openingType === 'botanical-wreath' ||
                    theme.openingType === 'rangoli-draw' ||
                    theme.openingType === 'oyster-pearl' ||
                    theme.openingType === 'moon-clouds'
                  ? 'h-[240px] rounded-full'
                  : 'h-[305px] rounded-t-[125px] rounded-b-2xl'
            } border-2 flex flex-col items-center justify-center px-5 text-center shadow-2xl backdrop-blur-md overflow-hidden transition-transform duration-500 hover:scale-[1.02]`}
            style={{
              background: p.isDark
                ? 'rgba(14,17,24,0.82)'
                : theme.openingType === 'rose-doors' ||
                    theme.openingType === 'velvet-curtain' ||
                    theme.openingType === 'zardozi-curtain'
                  ? `${p.primary}D9`
                  : 'rgba(252,250,245,0.88)',
              borderColor: p.accent,
            }}
          >
            {(theme.openingType === 'rose-doors' ||
              theme.openingType === 'jharokha-shutters' ||
              theme.openingType === 'marble-doors' ||
              theme.openingType === 'mughal-jali' ||
              theme.openingType === 'mashrabiya-doors' ||
              theme.openingType === 'velvet-curtain' ||
              theme.openingType === 'zardozi-curtain') && (
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px opacity-50"
                style={{ background: p.accent }}
              />
            )}
            <div
              className="absolute inset-2.5 border opacity-45 pointer-events-none"
              style={{ borderColor: p.accent, borderRadius: 'inherit' }}
            />

            <MotifEmblem type={theme.headerEmblem} color={p.accent} size={46} />
            <h2
              className="font-display text-2xl font-semibold mt-3 leading-tight relative z-10"
              style={{
                color:
                  p.isDark ||
                  theme.openingType === 'rose-doors' ||
                  theme.openingType === 'velvet-curtain' ||
                  theme.openingType === 'zardozi-curtain'
                    ? '#FAF5EC'
                    : p.primary,
              }}
            >
              {theme.coverHeading}
            </h2>
            <p
              className="text-[10px] tracking-[0.2em] mt-1.5 relative z-10"
              style={{
                color:
                  p.isDark ||
                  theme.openingType === 'rose-doors' ||
                  theme.openingType === 'velvet-curtain' ||
                  theme.openingType === 'zardozi-curtain'
                    ? '#F3DFC1'
                    : p.textMuted,
              }}
            >
              {theme.coverSubheading}
            </p>
            <span
              className="mt-3 px-3.5 py-1 rounded-full text-[9px] font-semibold tracking-[0.16em] uppercase relative z-10"
              style={{
                background: p.isDark ? p.accent : p.primary,
                color: p.isDark ? '#141418' : '#FFFDF8',
              }}
            >
              {theme.openingActionLabel}
            </span>
          </div>

          <div className="relative z-20 mt-6 flex flex-col items-center gap-2">
            <p
              className="text-[10px] font-medium tracking-[0.14em] uppercase text-center px-3.5 py-1 rounded-full backdrop-blur-md"
              style={{
                background: p.isDark ? 'rgba(14,17,24,0.82)' : 'rgba(255,252,246,0.85)',
                color: p.isDark ? '#F5E7CE' : p.primary,
              }}
            >
              {theme.openingTitle}
            </p>
          </div>
        </div>
      )}

      {/* ==================== STAGE 2+: CONTINUOUS SCROLL INVITATION ==================== */}
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto studio-scroll scroll-smooth"
        style={{ background: p.bg }}
      >
        {/* 1. HERO SCREEN */}
        <section
          className={`${
            fullScreenMode ? 'min-h-[100svh]' : 'min-h-[670px]'
          } px-4 pt-16 pb-8 flex flex-col items-center justify-center relative`}
        >
          <div
            className="relative w-full rounded-t-[150px] rounded-b-2xl border overflow-hidden px-5 pt-9 pb-7 text-center shadow-lg"
            style={{ borderColor: p.accent, background: p.surface }}
          >
            {/* Hand-Painted Architectural Backdrop OR Ken-Burns Couple Photo */}
            {theme.backdropImage ? (
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  src={theme.backdropImage}
                  alt={theme.name}
                  className={`w-full h-full object-cover animate-kenburns ${
                    p.isDark ? 'opacity-65' : 'opacity-90'
                  }`}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: p.isDark
                      ? `linear-gradient(180deg, ${p.bg}BF 0%, ${p.bg}D4 48%, ${p.bg}C4 100%)`
                      : 'linear-gradient(180deg, rgba(255,252,246,0.68) 0%, rgba(255,252,246,0.80) 48%, rgba(255,252,246,0.52) 100%)',
                  }}
                />
              </div>
            ) : (
              heroPhoto && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <img
                    src={heroPhoto}
                    alt={`${couple.groomName} and ${couple.brideName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover animate-kenburns opacity-30 blur-[2px]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: p.isDark
                        ? `linear-gradient(180deg, ${p.bg}CC 0%, ${p.bg}99 45%, ${p.bg}E6 100%)`
                        : `linear-gradient(180deg, ${p.surface}D9 0%, ${p.surface}B8 50%, ${p.surface}EB 100%)`,
                    }}
                  />
                </div>
              )
            )}

            <div className="relative z-10 flex flex-col items-center">
              <MotifEmblem type={theme.headerEmblem} color={p.accent} size={42} />

              <p
                className={`mt-2.5 text-xs ${isMuslim ? 'font-arabic text-base' : 'font-hindi'}`}
                style={{ color: p.accent }}
              >
                {copy.bismillahOrMantra}
              </p>

              {couple.previewGuestName.trim() && (
                <div
                  className="mt-2.5 px-3 py-1.5 rounded-lg border text-center"
                  style={{
                    borderColor: `${p.accent}66`,
                    background: p.isDark ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.82)',
                  }}
                >
                  <span className="block text-[9px] tracking-[0.14em] uppercase" style={{ color: p.accent }}>
                    {copy.warmInvitePrefix}
                  </span>
                  <span className="font-display text-xs font-semibold" style={{ color: p.text }}>
                    {couple.previewGuestName}
                  </span>
                </div>
              )}

              <p
                className="mt-4 text-[10px] tracking-[0.16em] uppercase"
                style={{ color: p.textMuted }}
              >
                {copy.togetherWith}
              </p>

              <h1
                className="font-display italic text-3xl font-semibold mt-2.5 leading-none"
                style={{ color: p.primary }}
              >
                {couple.groomName}
              </h1>
              <p className="text-[11px] mt-1.5 leading-snug" style={{ color: p.textMuted }}>
                {copy.sonOf} {couple.groomParents}
              </p>

              <span className="font-display italic text-xl my-1.5" style={{ color: p.accent }}>
                &amp;
              </span>

              <h1
                className="font-display italic text-3xl font-semibold leading-none"
                style={{ color: p.primary }}
              >
                {couple.brideName}
              </h1>
              <p className="text-[11px] mt-1.5 leading-snug" style={{ color: p.textMuted }}>
                {copy.daughterOf} {couple.brideParents}
              </p>

              <p
                className="mt-4 text-[11px] leading-relaxed max-w-[235px]"
                style={{ color: p.text }}
              >
                {copy.inviteLine}
              </p>

              <div className="mt-5 flex flex-col items-center gap-0.5 animate-float">
                <span className="text-[9px] tracking-[0.16em] uppercase" style={{ color: p.textMuted }}>
                  {copy.scrollHint}
                </span>
                <ChevronDown className="w-3.5 h-3.5" style={{ color: p.accent }} />
              </div>
            </div>
          </div>
        </section>

        {/* 2. SAVE THE DATE — TACTILE INTERACTIVE REVEAL */}
        <section className="px-4 py-8 text-center">
          <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
            {copy.saveTheDate}
          </p>
          <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: p.primary }}>
            {theme.revealTitle}
          </h2>

          {theme.revealType === 'heart-scratch' || theme.revealType === 'scratch-foil' ? (
            <HeartScratchReveal
              theme={theme}
              couple={couple}
              copy={copy}
              countdown={countdown}
              isRevealed={isRevealed}
              showBurst={showBurst}
              onComplete={triggerRevealComplete}
              onDownloadIcs={handleDownloadIcs}
            />
          ) : theme.revealType === 'pull-scroll' ? (
            <PullScrollReveal
              theme={theme}
              couple={couple}
              copy={copy}
              countdown={countdown}
              isRevealed={isRevealed}
              showBurst={showBurst}
              onComplete={triggerRevealComplete}
              onDownloadIcs={handleDownloadIcs}
            />
          ) : (
            <div
              onClick={handleRevealInteract}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleRevealInteract();
              }}
              className="relative mt-4 rounded-t-[130px] rounded-b-2xl border p-6 overflow-hidden cursor-pointer transition-all duration-300"
              style={{
                borderColor: p.accent,
                background: isRevealed
                  ? p.surface
                  : theme.revealType === 'spotlight-dark' || theme.revealType === 'light-diya'
                    ? '#11181F'
                    : p.bgSecondary,
              }}
            >
              {showBurst && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => {
                    const angle = (idx / 12) * Math.PI * 2;
                    const tx = Math.round(Math.cos(angle) * 95);
                    const ty = Math.round(Math.sin(angle) * 95);
                    return (
                      <span
                        key={idx}
                        className="animate-burst absolute w-2.5 h-2.5 rounded-full"
                        style={{
                          background: p.petalColors[idx % 3],
                          ['--tx' as string]: `${tx}px`,
                          ['--ty' as string]: `${ty}px`,
                          ['--rot' as string]: `${idx * 45}deg`,
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {!isRevealed ? (
                <div className="py-6 flex flex-col items-center justify-center min-h-[185px]">
                  <div
                    className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-3 transition-transform active:scale-95"
                    style={{
                      borderColor: p.accent,
                      background:
                        theme.revealType === 'break-seal'
                          ? '#9F1239'
                          : theme.revealType === 'light-diya'
                            ? '#D97706'
                            : `${p.primary}22`,
                    }}
                  >
                    <MotifEmblem
                      type={theme.headerEmblem}
                      color={
                        theme.revealType === 'break-seal' || theme.revealType === 'light-diya'
                          ? '#FFF4D6'
                          : p.accent
                      }
                      size={32}
                    />
                  </div>
                  <p
                    className="text-xs font-medium max-w-[210px] leading-snug"
                    style={{
                      color:
                        theme.revealType === 'spotlight-dark' || theme.revealType === 'light-diya'
                          ? '#F5EFE2'
                          : p.text,
                    }}
                  >
                    {theme.revealHint}
                  </p>
                  {revealProgress > 0 && (
                    <div className="w-36 h-1.5 rounded-full bg-black/15 mt-3 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${revealProgress}%`, background: p.accent }}
                      />
                    </div>
                  )}
                  <span
                    className="mt-4 inline-block px-4 py-1.5 rounded-full text-[11px] font-semibold"
                    style={{
                      background: p.primary,
                      color: p.isDark ? '#141416' : '#FFFFFF',
                    }}
                  >
                    {revealProgress > 0 ? 'Tap Again' : 'Interact to Reveal'}
                  </span>
                </div>
              ) : (
                <div className="py-3 flex flex-col items-center">
                  <MotifEmblem type={theme.headerEmblem} color={p.accent} size={34} />
                  <p className="font-display text-2xl font-semibold mt-2" style={{ color: p.primary }}>
                    {couple.ceremonyDateDisplay}
                  </p>
                  <p className="text-xs mt-1" style={{ color: p.textMuted }}>
                    {couple.ceremonyTime} · {couple.venueName}
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-3 tabular-nums">
                    {(
                      [
                        { val: countdown.d, lbl: copy.days },
                        { val: countdown.h, lbl: copy.hrs },
                        { val: countdown.m, lbl: copy.min },
                        { val: countdown.s, lbl: copy.sec },
                      ] as const
                    ).map((unit) => (
                      <div key={unit.lbl} className="text-center min-w-[44px]">
                        <span className="block font-display text-lg font-bold" style={{ color: p.primary }}>
                          {unit.val}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider" style={{ color: p.textMuted }}>
                          {unit.lbl}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadIcs();
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-[11px] font-medium cursor-pointer"
                    style={{ borderColor: p.accent, color: p.text }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" style={{ color: p.accent }} />
                    {copy.addToCalendar}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 3. WEDDING FESTIVITIES */}
        <section className="px-4 py-8">
          <div className="text-center mb-4">
            <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
              {copy.festivitiesKicker}
            </p>
            <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: p.primary }}>
              {copy.festivitiesTitle}
            </h2>
          </div>

          {theme.festivitiesLayout === 'flip-grid' || theme.festivitiesLayout === 'pocket-envelopes' ? (
            <div className="grid grid-cols-2 gap-2.5">
              {couple.functions.slice(0, 4).map((fn) => {
                const isFlipped = !!flippedIds[fn.id];
                return (
                  <button
                    key={fn.id}
                    type="button"
                    onClick={() =>
                      setFlippedIds((prev) => ({ ...prev, [fn.id]: !prev[fn.id] }))
                    }
                    className="rounded-xl border p-3 text-left transition-all min-h-[132px] flex flex-col justify-between cursor-pointer"
                    style={{
                      borderColor: `${p.accent}66`,
                      background: isFlipped
                        ? p.surface
                        : `linear-gradient(150deg, ${fn.colorHex}40, ${p.bgSecondary})`,
                    }}
                  >
                    {!isFlipped ? (
                      <>
                        <span className="w-3 h-3 rounded-full" style={{ background: fn.colorHex }} />
                        <div>
                          <p className="text-[10px]" style={{ color: p.textMuted }}>
                            {fn.dayDate}
                          </p>
                          <p className="font-display text-sm font-semibold" style={{ color: p.primary }}>
                            {fn.name}
                          </p>
                          <p className="text-[9px] mt-1 opacity-70" style={{ color: p.text }}>
                            {theme.festivitiesLayout === 'pocket-envelopes'
                              ? 'Tap envelope'
                              : 'Tap to flip'}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div>
                        <p className="font-display text-xs font-semibold" style={{ color: p.primary }}>
                          {fn.name}
                        </p>
                        <p className="text-[10px] mt-1" style={{ color: p.textMuted }}>
                          {fn.time}
                        </p>
                        <p className="text-[10px] mt-0.5 leading-snug" style={{ color: p.text }}>
                          {fn.place}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ background: fn.colorHex }} />
                          <span className="text-[9px] truncate" style={{ color: p.textMuted }}>
                            {fn.dressCode}
                          </span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : theme.festivitiesLayout === 'day-tabs' ? (
            <div>
              <div className="flex items-center justify-center gap-1.5 mb-3 flex-wrap">
                {dayGroups.map(([dayLabel], idx) => (
                  <button
                    key={dayLabel}
                    type="button"
                    onClick={() => setActiveDayIdx(idx)}
                    className="px-3 py-1 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer"
                    style={{
                      background: activeDayIdx === idx ? p.primary : 'transparent',
                      color: activeDayIdx === idx ? (p.isDark ? '#111' : '#FFF') : p.textMuted,
                      borderColor: `${p.accent}77`,
                    }}
                  >
                    Day {idx + 1} · {dayLabel}
                  </button>
                ))}
              </div>
              <div className="space-y-2.5">
                {(dayGroups[activeDayIdx]?.[1] || couple.functions).map((fn) => (
                  <div
                    key={fn.id}
                    className="rounded-xl border p-3.5"
                    style={{ borderColor: `${p.accent}55`, background: p.surface }}
                  >
                    <div className="flex items-center justify-between text-[10px]" style={{ color: p.accent }}>
                      <span>{fn.dayDate}</span>
                      <span>{fn.time}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold mt-1" style={{ color: p.primary }}>
                      {fn.name}
                    </h3>
                    <p className="text-[11px] mt-0.5" style={{ color: p.textMuted }}>
                      {fn.place}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2 text-[10px]">
                      <span className="w-3.5 h-3.5 rounded-xs" style={{ background: fn.colorHex }} />
                      <span style={{ color: p.text }}>{fn.dressCode}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : theme.festivitiesLayout === 'accordion' ? (
            <div className="space-y-2">
              {couple.functions.map((fn) => {
                const expanded = openAccordionId === fn.id;
                return (
                  <div
                    key={fn.id}
                    className="rounded-xl border overflow-hidden"
                    style={{ borderColor: `${p.accent}55`, background: p.surface }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenAccordionId(expanded ? '' : fn.id)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div>
                        <span className="font-display text-sm font-semibold block" style={{ color: p.primary }}>
                          {fn.name}
                        </span>
                        <span className="text-[10px]" style={{ color: p.textMuted }}>
                          {fn.dayDate} · {fn.time}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        style={{ color: p.accent }}
                      />
                    </button>
                    {expanded && (
                      <div className="px-3.5 pb-3 pt-1 border-t" style={{ borderColor: `${p.accent}33` }}>
                        <p className="text-[11px]" style={{ color: p.text }}>
                          {fn.place}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[10px]">
                          <span className="w-3.5 h-3.5 rounded-xs" style={{ background: fn.colorHex }} />
                          <span style={{ color: p.textMuted }}>
                            {copy.dressCodeLabel}: {fn.dressCode}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : theme.festivitiesLayout === 'ticket-list' || theme.festivitiesLayout === 'stacked-cards' ? (
            <div className="space-y-2.5">
              {couple.functions.map((fn) => (
                <div
                  key={fn.id}
                  className="rounded-xl border p-3 flex items-center justify-between gap-3"
                  style={{ borderColor: `${p.accent}55`, background: p.surface }}
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-semibold truncate" style={{ color: p.primary }}>
                      {fn.name}
                    </h3>
                    <p className="text-[10px] truncate mt-0.5" style={{ color: p.textMuted }}>
                      {fn.place}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                      <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ background: fn.colorHex }} />
                      <span className="truncate" style={{ color: p.text }}>
                        {fn.dressCode}
                      </span>
                    </div>
                  </div>
                  <div
                    className="pl-3 border-l border-dashed text-right shrink-0"
                    style={{ borderColor: `${p.accent}66` }}
                  >
                    <span className="block text-[10px] font-semibold" style={{ color: p.primary }}>
                      {fn.dayDate}
                    </span>
                    <span className="block text-[10px] mt-0.5" style={{ color: p.textMuted }}>
                      {fn.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              {theme.festivitiesLayout === 'medallion-bar' && (
                <div className="flex items-center justify-center gap-1.5 mb-3 flex-wrap">
                  {couple.functions.map((fn, idx) => (
                    <button
                      key={fn.id}
                      type="button"
                      onClick={() => setActiveEventIdx(idx)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-medium border cursor-pointer"
                      style={{
                        borderColor: activeEventIdx === idx ? p.primary : `${p.accent}55`,
                        background: activeEventIdx === idx ? p.primary : p.surface,
                        color: activeEventIdx === idx ? (p.isDark ? '#111' : '#fff') : p.text,
                      }}
                    >
                      {fn.name}
                    </button>
                  ))}
                </div>
              )}

              {couple.functions[activeEventIdx] && (
                <div
                  className="rounded-t-[90px] rounded-b-2xl border overflow-hidden shadow-md"
                  style={{ borderColor: p.accent, background: p.surface }}
                >
                  <div
                    className="h-24 flex flex-col items-center justify-center relative"
                    style={{
                      background: `linear-gradient(155deg, ${couple.functions[activeEventIdx].colorHex}55, ${p.bgSecondary})`,
                    }}
                  >
                    <span
                      className="w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-xs"
                      style={{ background: p.surface, borderColor: p.accent }}
                    >
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ background: couple.functions[activeEventIdx].colorHex }}
                      />
                    </span>
                  </div>
                  <div className="p-4 text-center">
                    <p className="text-[10px] tracking-[0.14em] uppercase" style={{ color: p.accent }}>
                      {couple.functions[activeEventIdx].dayDate} · {couple.functions[activeEventIdx].time}
                    </p>
                    <h3 className="font-display text-xl font-semibold mt-1" style={{ color: p.primary }}>
                      {couple.functions[activeEventIdx].name}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: p.textMuted }}>
                      {couple.functions[activeEventIdx].place}
                    </p>
                    <div
                      className="mt-3.5 px-3 py-2 rounded-xl flex items-center justify-center gap-2 text-xs"
                      style={{ background: p.bgSecondary }}
                    >
                      <span
                        className="w-4 h-4 rounded-xs border border-black/10 shrink-0"
                        style={{ background: couple.functions[activeEventIdx].colorHex }}
                      />
                      <span style={{ color: p.text }}>
                        {copy.dressCodeLabel}: {couple.functions[activeEventIdx].dressCode}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveEventIdx((prev) =>
                      prev === 0 ? couple.functions.length - 1 : prev - 1
                    )
                  }
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: `${p.accent}77`, color: p.text }}
                  aria-label="Previous event"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  {couple.functions.map((fn, idx) => (
                    <button
                      key={fn.id}
                      type="button"
                      onClick={() => setActiveEventIdx(idx)}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        width: activeEventIdx === idx ? '18px' : '6px',
                        background: activeEventIdx === idx ? p.accent : `${p.textMuted}55`,
                      }}
                      aria-label={`View ${fn.name}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveEventIdx((prev) => (prev + 1) % couple.functions.length)
                  }
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: `${p.accent}77`, color: p.text }}
                  aria-label="Next event"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 4. MEN & WOMEN DRESS CODE */}
        {(couple.dressCodeWomen.trim() || couple.dressCodeMen.trim()) && (
          <section className="px-4 py-6 text-center">
            <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
              {copy.attireKicker}
            </p>
            <h2 className="font-display text-2xl font-semibold mt-1 mb-4" style={{ color: p.primary }}>
              {copy.attireTitle}
            </h2>

            <div
              className="rounded-2xl border p-4 space-y-3.5"
              style={{ borderColor: `${p.accent}66`, background: p.surface }}
            >
              <div className="flex items-center justify-center gap-2">
                {(couple.dressPalette || [p.bgSecondary, p.primary, p.accent, p.petalColors[0]]).map(
                  (swatch, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                      style={{ background: swatch }}
                      title={swatch}
                    />
                  )
                )}
              </div>

              {couple.dressCodeWomen.trim() && (
                <div className="pt-2 border-t text-center" style={{ borderColor: `${p.accent}33` }}>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: p.primary }}>
                    <Sparkles className="w-3 h-3" style={{ color: p.accent }} />
                    {copy.womenLabel}
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.textMuted }}>
                    {couple.dressCodeWomen}
                  </p>
                </div>
              )}

              {couple.dressCodeMen.trim() && (
                <div className="pt-2.5 border-t text-center" style={{ borderColor: `${p.accent}33` }}>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: p.primary }}>
                    <Shirt className="w-3 h-3" style={{ color: p.accent }} />
                    {copy.menLabel}
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.textMuted }}>
                    {couple.dressCodeMen}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 5. OUR STORY PHOTO CAROUSEL */}
        <section className="px-4 py-8 text-center">
          <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
            {copy.storyKicker}
          </p>
          <h2 className="font-display text-2xl font-semibold mt-1 mb-4" style={{ color: p.primary }}>
            {copy.storyTitle}
          </h2>

          {couple.storyPhotos[activeStoryIdx] && (
            <div className="flex flex-col items-center">
              <div
                className={`w-full mx-auto overflow-hidden border-2 shadow-md ${storyRadiusClass}`}
                style={{ borderColor: p.accent }}
              >
                {couple.storyPhotos[activeStoryIdx].url ? (
                  <img
                    src={couple.storyPhotos[activeStoryIdx].url}
                    alt={couple.storyPhotos[activeStoryIdx].caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center p-4"
                    style={{ background: p.bgSecondary }}
                  >
                    <MotifEmblem type={theme.headerEmblem} color={p.accent} size={46} />
                  </div>
                )}
              </div>
              <p className="font-display italic text-sm mt-3 px-4" style={{ color: p.text }}>
                "{couple.storyPhotos[activeStoryIdx].caption}"
              </p>
              <div className="mt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveStoryIdx((prev) =>
                      prev === 0 ? couple.storyPhotos.length - 1 : prev - 1
                    )
                  }
                  className="w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: `${p.accent}77`, color: p.text }}
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <div className="flex items-center gap-1.5">
                  {couple.storyPhotos.map((ph, idx) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setActiveStoryIdx(idx)}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        width: activeStoryIdx === idx ? '16px' : '6px',
                        background: activeStoryIdx === idx ? p.accent : `${p.textMuted}55`,
                      }}
                      aria-label={`Story photo ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveStoryIdx((prev) => (prev + 1) % couple.storyPhotos.length)
                  }
                  className="w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: `${p.accent}77`, color: p.text }}
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 6. GRAND RECEPTION / DAWAT-E-WALIMA */}
        <section className="px-4 py-6">
          <div
            className="rounded-2xl border p-6 text-center shadow-md"
            style={{
              background: p.isDark ? p.bgSecondary : p.primary,
              borderColor: p.accent,
              color: '#FAF6EE',
            }}
          >
            <p className="text-[10px] tracking-[0.18em] uppercase opacity-80">
              {copy.receptionKicker}
            </p>
            <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: p.accent }}>
              {couple.receptionTitle}
            </h2>
            <p className="text-xs font-semibold mt-3">{couple.receptionDate}</p>
            <p className="text-[11px] opacity-85 mt-1">{couple.receptionTime}</p>
            <p className="text-[11px] opacity-85 mt-0.5">{couple.receptionPlace}</p>
            <p
              className="mt-3 pt-2.5 border-t text-[10px] tracking-[0.1em] uppercase"
              style={{ borderColor: `${p.accent}44`, color: p.accent }}
            >
              {couple.receptionDressCode}
            </p>
          </div>
        </section>

        {/* 7. LOCATION & DIRECTIONS */}
        <section className="px-4 py-6 text-center">
          <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
            {copy.locationKicker}
          </p>
          <h2 className="font-display text-2xl font-semibold mt-1 mb-3" style={{ color: p.primary }}>
            {copy.locationTitle}
          </h2>

          <div
            className="rounded-2xl border p-4"
            style={{ borderColor: `${p.accent}66`, background: p.surface }}
          >
            <div
              className="h-20 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden"
              style={{ background: p.bgSecondary }}
            >
              <svg viewBox="0 0 260 70" className="w-full h-full opacity-55">
                <path
                  d="M15 55 Q 85 10, 140 40 T 245 20"
                  stroke={p.accent}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  fill="none"
                />
              </svg>
              <div
                className="absolute w-8 h-8 rounded-full flex items-center justify-center shadow-sm"
                style={{ background: p.primary, color: p.isDark ? '#111' : '#fff' }}
              >
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            <h3 className="font-display text-base font-semibold" style={{ color: p.primary }}>
              {couple.venueName}
            </h3>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.textMuted }}>
              {couple.venueAddress}
            </p>
            <div className="mt-3.5 flex items-center justify-center gap-2">
              <a
                href={couple.mapsLink}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold"
                style={{ background: p.primary, color: p.isDark ? '#111' : '#fff' }}
              >
                {copy.getDirections}
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-medium cursor-pointer"
                style={{ borderColor: p.accent, color: p.text }}
              >
                {copiedAddr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedAddr ? copy.copiedLabel : copy.copyAddress}
              </button>
            </div>
          </div>
        </section>

        {/* 8. TRANSPORTATION & HOTEL ACCOMMODATION */}
        {(couple.transportationInfo.trim() || couple.accommodationInfo.trim()) && (
          <section className="px-4 py-6 text-center">
            <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
              {copy.travelKicker}
            </p>
            <h2 className="font-display text-2xl font-semibold mt-1 mb-4" style={{ color: p.primary }}>
              {copy.travelTitle}
            </h2>

            <div className="space-y-3">
              {couple.transportationInfo.trim() && (
                <div
                  className="rounded-2xl border p-4 text-center"
                  style={{ borderColor: `${p.accent}55`, background: p.surface }}
                >
                  <Car className="w-4 h-4 mx-auto mb-1.5" style={{ color: p.accent }} />
                  <h3 className="font-display text-sm font-semibold" style={{ color: p.primary }}>
                    {copy.transportLabel}
                  </h3>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.textMuted }}>
                    {couple.transportationInfo}
                  </p>
                </div>
              )}

              {couple.accommodationInfo.trim() && (
                <div
                  className="rounded-2xl border p-4 text-center"
                  style={{ borderColor: `${p.accent}55`, background: p.surface }}
                >
                  <Building2 className="w-4 h-4 mx-auto mb-1.5" style={{ color: p.accent }} />
                  <h3 className="font-display text-sm font-semibold" style={{ color: p.primary }}>
                    {copy.stayLabel}
                  </h3>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: p.textMuted }}>
                    {couple.accommodationInfo}
                  </p>
                  {couple.hotelBookingCode.trim() && (
                    <button
                      type="button"
                      onClick={handleCopyHotelCode}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono-code cursor-pointer"
                      style={{ borderColor: p.accent, color: p.primary, background: p.bgSecondary }}
                    >
                      <span>
                        {copy.bookingCodeLabel}: {couple.hotelBookingCode}
                      </span>
                      {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 9. BUILT-IN GUEST RSVP FORM & LIVE BLESSINGS WALL */}
        {couple.enableRsvp && (
          <section className="px-4 py-7">
            <div className="text-center mb-4">
              <p className="text-[10px] tracking-[0.18em] uppercase" style={{ color: p.accent }}>
                {copy.rsvpKicker}
              </p>
              <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: p.primary }}>
                {copy.rsvpTitle}
              </h2>
              <p className="text-[11px] mt-1 max-w-[240px] mx-auto" style={{ color: p.textMuted }}>
                {copy.rsvpSubtitle}
              </p>
            </div>

            <div
              className="rounded-2xl border p-4"
              style={{ borderColor: `${p.accent}66`, background: p.surface }}
            >
              {submittedRsvp ? (
                <div className="text-center py-2 space-y-3">
                  <div
                    className="w-10 h-10 rounded-full mx-auto flex items-center justify-center"
                    style={{ background: `${p.accent}26`, color: p.primary }}
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </div>
                  <p className="font-display text-base font-semibold" style={{ color: p.primary }}>
                    {copy.rsvpThanks}
                  </p>
                  <p className="text-[11px]" style={{ color: p.textMuted }}>
                    {submittedRsvp.guestName} ·{' '}
                    {submittedRsvp.attending === 'yes'
                      ? `Attending (${submittedRsvp.guestCount} guest${submittedRsvp.guestCount > 1 ? 's' : ''})`
                      : 'Sending Wishes'}
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    <a
                      href={buildWhatsappRsvpLink(
                        couple.rsvpWhatsappNumber || brand.whatsappNumber,
                        `${couple.groomName} & ${couple.brideName}`,
                        submittedRsvp
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold"
                      style={{ background: '#1F7A4D', color: '#FFFFFF' }}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Also Send RSVP via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRsvp(null)}
                      className="text-[10px] underline opacity-75 cursor-pointer"
                      style={{ color: p.textMuted }}
                    >
                      Submit another guest response
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-3 text-left">
                  <div>
                    <label className="block text-[10px] font-medium mb-1" style={{ color: p.textMuted }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none"
                      style={{
                        borderColor: `${p.accent}66`,
                        background: p.bg,
                        color: p.text,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpAttending('yes')}
                      className="px-2.5 py-2 rounded-lg border text-[10px] font-semibold text-center transition-colors cursor-pointer"
                      style={{
                        borderColor: rsvpAttending === 'yes' ? p.primary : `${p.accent}55`,
                        background: rsvpAttending === 'yes' ? p.primary : p.bg,
                        color: rsvpAttending === 'yes' ? (p.isDark ? '#111' : '#FFF') : p.text,
                      }}
                    >
                      {copy.rsvpAttendingYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpAttending('no')}
                      className="px-2.5 py-2 rounded-lg border text-[10px] font-semibold text-center transition-colors cursor-pointer"
                      style={{
                        borderColor: rsvpAttending === 'no' ? p.primary : `${p.accent}55`,
                        background: rsvpAttending === 'no' ? p.primary : p.bg,
                        color: rsvpAttending === 'no' ? (p.isDark ? '#111' : '#FFF') : p.text,
                      }}
                    >
                      {copy.rsvpAttendingNo}
                    </button>
                  </div>

                  {rsvpAttending === 'yes' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-medium mb-1" style={{ color: p.textMuted }}>
                          Guests Attending
                        </label>
                        <select
                          value={rsvpCount}
                          onChange={(e) => setRsvpCount(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-xs rounded-lg border focus:outline-none"
                          style={{
                            borderColor: `${p.accent}66`,
                            background: p.bg,
                            color: p.text,
                          }}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Guest' : 'Guests'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium mb-1" style={{ color: p.textMuted }}>
                          Phone / Email (Optional)
                        </label>
                        <input
                          type="text"
                          value={rsvpContact}
                          onChange={(e) => setRsvpContact(e.target.value)}
                          placeholder="+91..."
                          className="w-full px-2.5 py-2 text-xs rounded-lg border focus:outline-none"
                          style={{
                            borderColor: `${p.accent}66`,
                            background: p.bg,
                            color: p.text,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-medium mb-1" style={{ color: p.textMuted }}>
                      {isMuslim ? 'Heartfelt Dua / Message' : 'Wedding Wish / Blessing'}
                    </label>
                    <textarea
                      rows={2}
                      value={rsvpMessage}
                      onChange={(e) => setRsvpMessage(e.target.value)}
                      placeholder={
                        isMuslim
                          ? 'Barakallahu Lakuma! Write a dua for the couple...'
                          : 'Write your heartfelt wishes for the couple...'
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none resize-none"
                      style={{
                        borderColor: `${p.accent}66`,
                        background: p.bg,
                        color: p.text,
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                    style={{
                      background: p.primary,
                      color: p.isDark ? '#141416' : '#FFFFFF',
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {copy.rsvpSubmit}
                  </button>
                </form>
              )}
            </div>

            {/* LIVE BLESSINGS & DUAS WALL */}
            {couple.enableBlessingsWall && starterBlessings.length > 0 && (
              <div className="mt-5">
                <p
                  className="text-center text-[10px] tracking-[0.16em] uppercase mb-2.5"
                  style={{ color: p.accent }}
                >
                  {copy.blessingsTitle}
                </p>
                <div className="space-y-2">
                  {starterBlessings.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      className="rounded-xl border px-3.5 py-2.5 text-left"
                      style={{ borderColor: `${p.accent}44`, background: p.surface }}
                    >
                      <p className="font-display italic text-xs leading-relaxed" style={{ color: p.text }}>
                        "{b.message}"
                      </p>
                      <p className="text-[10px] font-medium mt-1" style={{ color: p.accent }}>
                        — {b.guestName}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 10. CLOSING BLESSING & STUDIO COPYRIGHT */}
        <footer className="px-5 pt-6 pb-12 text-center flex flex-col items-center">
          <MotifEmblem type={theme.headerEmblem} color={p.accent} size={36} />
          <p className="font-display text-base mt-3 leading-snug" style={{ color: p.primary }}>
            {copy.closingLine}
          </p>
          <p className="text-xs mt-1.5" style={{ color: p.textMuted }}>
            {couple.closingFamily}
          </p>
          {brand.includeCreditInFooter && (
            <p className="mt-5 text-[10px] opacity-65" style={{ color: p.textMuted }}>
              © {new Date().getFullYear()} {brand.copyrightOwner}
              {brand.websiteOrHandle ? ` · ${brand.websiteOrHandle}` : ''}
            </p>
          )}
        </footer>
      </div>
    </div>
  );

  if (fullScreenMode) {
    return (
      <div className="min-h-[100svh] w-full flex justify-center bg-[#141312]">
        <div className="w-full max-w-[440px] h-[100svh] shadow-2xl overflow-hidden">
          {screenContent}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* Phone Control Ribbon */}
      <div className="w-full max-w-[356px] flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1 p-0.5 bg-[#ECE8DF] rounded-lg">
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
              previewLang === 'en' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#57534E]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLang(altLang)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
              previewLang === altLang ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#57534E]'
            }`}
          >
            {altLangLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpened(false);
            setIsRevealed(false);
            setRevealProgress(0);
            if (scrollRef.current) scrollRef.current.scrollTop = 0;
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#57534E] hover:text-[#7A1F33] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay Opening
        </button>
      </div>

      {/* 9:16 Luxury Phone Bezel */}
      <div className="relative w-[346px] sm:w-[356px] h-[690px] rounded-[42px] p-[10px] bg-[#18181B] shadow-[0_24px_70px_-15px_rgba(24,24,27,0.35)] border border-[#2D2D32]">
        <div className="absolute top-[16px] left-1/2 -translate-x-1/2 w-24 h-5 rounded-full bg-[#09090B] z-50 pointer-events-none" />
        {screenContent}
      </div>
    </div>
  );
};
