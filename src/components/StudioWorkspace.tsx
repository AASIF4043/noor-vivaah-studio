import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Globe,
  Link2,
  Music,
  Play,
  QrCode,
  Sliders,
  Square,
  Trash2,
  Upload,
  UserRound,
  Users,
} from 'lucide-react';
import {
  AudioMoodVariant,
  CoupleDetails,
  GuestRsvpEntry,
  LanguageCode,
  PresetTrackId,
  PublishedInviteRecord,
  StudioBrand,
  WeddingTheme,
} from '../types';
import {
  AUDIO_MOOD_VARIANTS,
  AmbientSynthPlayer,
  INSTRUMENTAL_TRACKS,
  getMoodById,
  getTrackById,
} from '../utils/ambientAudio';
import {
  deleteGuestRsvp,
  deletePublishedInvite,
  encodePortableInviteUrl,
  exportRsvpsToCsv,
  loadAllRsvps,
  loadPublishedInvites,
} from '../utils/inviteStore';
import { generateMasterPrompt } from '../utils/promptGenerator';
import { MobilePreview } from './MobilePreview';

interface StudioWorkspaceProps {
  themes: WeddingTheme[];
  theme: WeddingTheme;
  couple: CoupleDetails;
  brand: StudioBrand;
  previewLang: LanguageCode;
  publishedVersion: number;
  onChangeLang: (lang: LanguageCode) => void;
  onSelectTheme: (theme: WeddingTheme) => void;
  onUpdateCouple: (updater: (prev: CoupleDetails) => CoupleDetails) => void;
  onOpenPublish: () => void;
  onExportHtml: () => void;
  onBackToCatalog: () => void;
  onOpenFreebies: () => void;
  onNotify: (message: string) => void;
}

type InspectorTab = 'prompt' | 'customize' | 'audio' | 'rsvps' | 'edge';

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  themes,
  theme,
  couple,
  brand,
  previewLang,
  publishedVersion,
  onChangeLang,
  onSelectTheme,
  onUpdateCouple,
  onOpenPublish,
  onExportHtml,
  onBackToCatalog,
  onOpenFreebies,
  onNotify,
}) => {
  const [tab, setTab] = useState<InspectorTab>('prompt');
  const [promptMode, setPromptMode] = useState<'template' | 'filled'>('template');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [auditionId, setAuditionId] = useState<string | null>(null);
  const [mp3TestError, setMp3TestError] = useState<string | null>(null);
  const [rsvps, setRsvps] = useState<GuestRsvpEntry[]>(() => loadAllRsvps());
  const [publishedList, setPublishedList] = useState<PublishedInviteRecord[]>(() =>
    loadPublishedInvites()
  );
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'yes' | 'no'>('all');

  const auditionSynthRef = useRef<AmbientSynthPlayer | null>(null);
  const auditionAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setPublishedList(loadPublishedInvites());
    setRsvps(loadAllRsvps());
  }, [publishedVersion]);

  const stopAudition = () => {
    if (auditionSynthRef.current) auditionSynthRef.current.stop();
    if (auditionAudioRef.current) {
      auditionAudioRef.current.pause();
    }
    setAuditionId(null);
  };

  useEffect(() => {
    return () => {
      if (auditionSynthRef.current) auditionSynthRef.current.stop();
      if (auditionAudioRef.current) {
        auditionAudioRef.current.pause();
        auditionAudioRef.current.src = '';
      }
    };
  }, []);

  const togglePresetAudition = (trackId: PresetTrackId, moodOverride?: AudioMoodVariant) => {
    const targetMood = moodOverride || couple.audioMood || 'original';
    if (auditionId === trackId && !moodOverride) {
      stopAudition();
      return;
    }
    stopAudition();
    setMp3TestError(null);
    if (!auditionSynthRef.current) {
      auditionSynthRef.current = new AmbientSynthPlayer();
    }
    auditionSynthRef.current.start(trackId, targetMood);
    setAuditionId(trackId);
  };

  const toggleCustomMp3Audition = (moodOverride?: AudioMoodVariant) => {
    if (auditionId === 'custom-mp3' && !moodOverride) {
      stopAudition();
      return;
    }
    const url = couple.customAudioUrl.trim();
    if (!url) {
      setMp3TestError('Paste a direct .mp3 URL or upload a local audio file first.');
      return;
    }
    stopAudition();
    setMp3TestError(null);
    const audio = auditionAudioRef.current || new Audio();
    auditionAudioRef.current = audio;
    audio.src = url;
    audio.loop = true;
    audio.playbackRate = getMoodById(moodOverride || couple.audioMood).playbackRate;
    audio.volume = 0.55;
    audio
      .play()
      .then(() => {
        setAuditionId('custom-mp3');
      })
      .catch(() => {
        setMp3TestError(
          'Unable to play this URL. Make sure it is a direct audio link (.mp3 / .m4a / .ogg) allowing browser playback.'
        );
        setAuditionId(null);
      });
  };

  const handleMoodChange = (moodId: AudioMoodVariant) => {
    onUpdateCouple((prev) => ({ ...prev, audioMood: moodId }));
    if (auditionId === 'custom-mp3') {
      if (auditionAudioRef.current) {
        auditionAudioRef.current.playbackRate = getMoodById(moodId).playbackRate;
      }
    } else if (auditionId) {
      togglePresetAudition(auditionId as PresetTrackId, moodId);
    }
    onNotify(`Music mood set to "${getMoodById(moodId).label}"`);
  };

  const handleLocalMp3Upload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopAudition();
    const blobUrl = URL.createObjectURL(file);
    const cleanTitle = file.name.replace(/\.[^.]+$/, '');
    onUpdateCouple((prev) => ({
      ...prev,
      musicMode: 'mp3',
      customAudioUrl: blobUrl,
      customAudioLabel: cleanTitle,
    }));
    setMp3TestError(null);
    onNotify(`Loaded "${cleanTitle}" for live preview`);
    e.target.value = '';
  };

  const currentIndex = themes.findIndex((t) => t.id === theme.id);
  const prevTheme = themes[(currentIndex - 1 + themes.length) % themes.length];
  const nextTheme = themes[(currentIndex + 1) % themes.length];

  const masterPrompt = useMemo(
    () => generateMasterPrompt(theme, couple, brand, { mode: promptMode }),
    [theme, couple, brand, promptMode]
  );

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(masterPrompt);
    setCopiedPrompt(true);
    onNotify(`Copied "${theme.name}" prompt to clipboard`);
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleDownloadPromptTxt = () => {
    const blob = new Blob([masterPrompt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${theme.index}-${theme.id}-prompt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${theme.name} prompt (.txt)`);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const url = reader.result;
          onUpdateCouple((prev) => ({
            ...prev,
            storyPhotos: [
              {
                id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                url,
                caption: 'A cherished moment together',
              },
              ...prev.storyPhotos,
            ].slice(0, 6),
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    onNotify('Added client photo to hero & Our Story');
    e.target.value = '';
  };

  const sufiTracks = useMemo(
    () => INSTRUMENTAL_TRACKS.filter((t) => t.category === 'sufi-nasheed'),
    []
  );
  const indianTracks = useMemo(
    () => INSTRUMENTAL_TRACKS.filter((t) => t.category === 'indian-romantic'),
    []
  );

  const rsvpMetrics = useMemo(() => {
    const attending = rsvps.filter((r) => r.attending === 'yes');
    const declined = rsvps.filter((r) => r.attending === 'no');
    const totalHeadcount = attending.reduce((sum, r) => sum + (r.guestCount || 1), 0);
    return {
      totalResponses: rsvps.length,
      confirmedGuests: totalHeadcount,
      declinedCount: declined.length,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    if (rsvpFilter === 'all') return rsvps;
    return rsvps.filter((r) => r.attending === rsvpFilter);
  }, [rsvps, rsvpFilter]);

  return (
    <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-7">
      {/* Breadcrumb & Quick Theme Switcher Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All {themes.length} Themes
          </button>
          <span className="text-[#D6D0C4]" aria-hidden="true">/</span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#78716C] tabular-nums">
              <span>Theme {theme.index}</span>
              <span aria-hidden="true">·</span>
              <span>
                {theme.isRoyalCinema
                  ? 'Royal Cinema Edition'
                  : theme.collection === 'muslim'
                    ? 'Muslim Nikah Edition'
                    : 'Indian Heritage Edition'}
              </span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#18181B] truncate">
              {theme.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTheme(prevTheme)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#E6E2DA] rounded-lg text-[#18181B] hover:border-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev ({prevTheme.index})
          </button>
          <button
            type="button"
            onClick={() => onSelectTheme(nextTheme)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#E6E2DA] rounded-lg text-[#18181B] hover:border-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Next ({nextTheme.index})
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Two-Column Split: Phone Stage + Studio Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-7 items-start">
        {/* LEFT STAGE: Live 9:16 Interactive Mobile Preview */}
        <div className="lg:col-span-5 flex flex-col items-center lg:sticky lg:top-20">
          <div className="w-full rounded-2xl bg-[#F2EFE9] border border-[#E6E2DA] p-5 sm:p-6 flex flex-col items-center">
            <MobilePreview
              theme={theme}
              couple={couple}
              brand={brand}
              previewLang={previewLang}
              onChangeLang={onChangeLang}
              onRsvpSubmitted={(entry) => {
                setRsvps((prev) => [entry, ...prev]);
                onNotify(`Saved RSVP from ${entry.guestName}`);
              }}
            />

            {/* Live ?guest= Personalization Tester + Active Audio Shortcut */}
            <div className="w-full max-w-[356px] mt-5 pt-4 border-t border-[#E2DDD3] space-y-3">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#57534E] mb-1.5">
                  <UserRound className="w-3.5 h-3.5 text-[#7A1F33]" />
                  Test Personalized Guest Link (?guest=...)
                </label>
                <input
                  type="text"
                  value={couple.previewGuestName}
                  onChange={(e) =>
                    onUpdateCouple((prev) => ({ ...prev, previewGuestName: e.target.value }))
                  }
                  placeholder="e.g. Dr. Farhan & Family"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#DCD6CB] rounded-lg text-[#18181B] focus:outline-none focus:border-[#7A1F33]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#57534E] truncate">
                  <Music className="w-3.5 h-3.5 text-[#B58E4C] shrink-0" />
                  <span className="truncate">
                    {couple.musicMode === 'mp3' && couple.customAudioUrl.trim()
                      ? couple.customAudioLabel.trim() || 'Custom MP3 URL'
                      : couple.musicMode === 'youtube'
                        ? 'YouTube Song Link'
                        : `${getTrackById(couple.presetTrackId).name} · ${getMoodById(couple.audioMood).label}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setTab('audio')}
                  className="text-[#7A1F33] font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Change Music
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT INSPECTOR */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Segmented Inspector Tabs & Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg">
              {(
                [
                  { id: 'prompt', label: 'Master Prompt' },
                  { id: 'customize', label: 'Couple & Logistics' },
                  { id: 'audio', label: 'Music & Variants' },
                  { id: 'rsvps', label: `RSVPs (${rsvps.length})` },
                  { id: 'edge', label: 'Unique Edge' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === t.id
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenPublish}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#7A1F33]" />
                Publish Link
              </button>
              <button
                type="button"
                onClick={onExportHtml}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#7A1F33] text-white rounded-lg hover:bg-[#621728] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                Export HTML
              </button>
            </div>
          </div>

          {/* TAB 1: MASTER PROMPT */}
          {tab === 'prompt' && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#EFECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#18181B]">
                    Copyright-Free Master Prompt — {theme.name}
                  </h2>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    {theme.openingTitle} · {theme.revealTitle} · {theme.festivitiesLabel}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center p-0.5 bg-[#F2EFE9] rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPromptMode('template')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                        promptMode === 'template' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#57534E]'
                      }`}
                    >
                      Blank Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromptMode('filled')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                        promptMode === 'filled' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#57534E]'
                      }`}
                    >
                      Filled Client Data
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-[#FCFBF9]">
                <pre className="font-mono-code text-[12px] leading-relaxed text-[#27272A] whitespace-pre-wrap max-h-[540px] overflow-y-auto studio-scroll pr-2 select-all">
                  {masterPrompt}
                </pre>
              </div>

              <div className="px-4 sm:px-5 py-3.5 bg-white border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#78716C]">
                  Stamped for <strong className="text-[#18181B] font-medium">{brand.copyrightOwner}</strong> · Zero competitor copy
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPromptTxt}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .txt
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
                  >
                    {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedPrompt ? 'Copied Prompt' : 'Copy Full Prompt'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOMIZE COUPLE, DRESS CODE, TRAVEL & RSVP */}
          {tab === 'customize' && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#18181B]">
                  Couple, Dress Code &amp; Guest Logistics
                </h2>
                <p className="text-xs text-[#78716C] mt-0.5">
                  Updates Live Phone Preview, Published Link, Filled Prompt, HTML Export, and QR Cards instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Groom Name</label>
                  <input
                    type="text"
                    value={couple.groomName}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, groomName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Groom Parents</label>
                  <input
                    type="text"
                    value={couple.groomParents}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, groomParents: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Bride Name</label>
                  <input
                    type="text"
                    value={couple.brideName}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, brideName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Bride Parents</label>
                  <input
                    type="text"
                    value={couple.brideParents}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, brideParents: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFECE6] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Ceremony Date (Countdown)
                  </label>
                  <input
                    type="date"
                    value={couple.ceremonyDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      const formatted = val
                        ? new Date(`${val}T12:00:00`).toLocaleDateString('en-GB', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : couple.ceremonyDateDisplay;
                      onUpdateCouple((p) => ({
                        ...p,
                        ceremonyDate: val,
                        ceremonyDateDisplay: formatted,
                      }));
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    {theme.collection === 'muslim' ? 'Nikah Time' : 'Pheras Time'}
                  </label>
                  <input
                    type="text"
                    value={couple.ceremonyTime}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, ceremonyTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Venue Name</label>
                  <input
                    type="text"
                    value={couple.venueName}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, venueName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Full Address</label>
                  <input
                    type="text"
                    value={couple.venueAddress}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, venueAddress: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Google Maps Link</label>
                  <input
                    type="url"
                    value={couple.mapsLink}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, mapsLink: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Closing Family Line</label>
                  <input
                    type="text"
                    value={couple.closingFamily}
                    onChange={(e) => onUpdateCouple((p) => ({ ...p, closingFamily: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                  />
                </div>
              </div>

              {/* Dress Code (Women & Men) */}
              <div className="pt-4 border-t border-[#EFECE6] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#18181B]">
                    Dress Code (Women &amp; Men)
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {(couple.dressPalette || ['#F3E2C6', '#D9A1A8', '#7A1F33', '#C59A4B']).map(
                      (col, idx) => (
                        <input
                          key={idx}
                          type="color"
                          value={col}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateCouple((prev) => {
                              const nextPal = [...(prev.dressPalette || ['#F3E2C6', '#D9A1A8', '#7A1F33', '#C59A4B'])] as [
                                string,
                                string,
                                string,
                                string,
                              ];
                              nextPal[idx] = val;
                              return { ...prev, dressPalette: nextPal };
                            });
                          }}
                          className="w-6 h-6 rounded-full cursor-pointer border border-[#DCD6CB] bg-white p-0.5"
                          aria-label={`Dress palette swatch ${idx + 1}`}
                        />
                      )
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Women Attire</label>
                    <textarea
                      rows={2}
                      value={couple.dressCodeWomen}
                      onChange={(e) => onUpdateCouple((p) => ({ ...p, dressCodeWomen: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Men Attire</label>
                    <textarea
                      rows={2}
                      value={couple.dressCodeMen}
                      onChange={(e) => onUpdateCouple((p) => ({ ...p, dressCodeMen: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33] resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Transportation & Accommodation */}
              <div className="pt-4 border-t border-[#EFECE6] space-y-3">
                <h3 className="text-sm font-semibold text-[#18181B]">
                  Transportation &amp; Hotel Accommodation
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Shuttle / Transportation Note
                    </label>
                    <textarea
                      rows={2}
                      value={couple.transportationInfo}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, transportationInfo: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Hotel Stay / Accommodation Info
                    </label>
                    <textarea
                      rows={2}
                      value={couple.accommodationInfo}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, accommodationInfo: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33] resize-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Hotel Group Booking Code
                    </label>
                    <input
                      type="text"
                      value={couple.hotelBookingCode}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, hotelBookingCode: e.target.value }))
                      }
                      placeholder="e.g. WEDDING2027"
                      className="w-full px-3 py-2 text-xs font-mono-code border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Host WhatsApp Number (for Guest RSVP)
                    </label>
                    <input
                      type="text"
                      value={couple.rsvpWhatsappNumber}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, rsvpWhatsappNumber: e.target.value }))
                      }
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-xs font-mono-code border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#57534E]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={couple.enableRsvp}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, enableRsvp: e.target.checked }))
                      }
                      className="accent-[#7A1F33] w-4 h-4"
                    />
                    Include Built-in Guest RSVP Form
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={couple.enableBlessingsWall}
                      onChange={(e) =>
                        onUpdateCouple((p) => ({ ...p, enableBlessingsWall: e.target.checked }))
                      }
                      className="accent-[#7A1F33] w-4 h-4"
                    />
                    Show Live Duas &amp; Blessings Wall
                  </label>
                </div>
              </div>

              {/* Client Photo Upload */}
              <div className="pt-4 border-t border-[#EFECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#18181B]">Couple Photos (Hero &amp; Story)</h3>
                  <p className="text-xs text-[#78716C]">
                    Upload your client&apos;s real pre-wedding photo to preview inside the phone immediately.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5 text-[#7A1F33]" />
                  Upload Client Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              {/* Functions Quick Editor */}
              <div className="pt-4 border-t border-[#EFECE6]">
                <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                  {theme.collection === 'muslim' ? 'Ceremonies Schedule' : 'Wedding Functions'}
                </h3>
                <div className="space-y-2.5">
                  {couple.functions.map((fn, index) => (
                    <div
                      key={fn.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-[#FAF9F6] border border-[#EFECE6]"
                    >
                      <input
                        type="text"
                        value={fn.name}
                        onChange={(e) =>
                          onUpdateCouple((prev) => ({
                            ...prev,
                            functions: prev.functions.map((item, i) =>
                              i === index ? { ...item, name: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-[#E6E2DA] rounded-md"
                        placeholder="Function name"
                      />
                      <input
                        type="text"
                        value={fn.dayDate}
                        onChange={(e) =>
                          onUpdateCouple((prev) => ({
                            ...prev,
                            functions: prev.functions.map((item, i) =>
                              i === index ? { ...item, dayDate: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E6E2DA] rounded-md"
                        placeholder="Day & Date"
                      />
                      <input
                        type="text"
                        value={fn.time}
                        onChange={(e) =>
                          onUpdateCouple((prev) => ({
                            ...prev,
                            functions: prev.functions.map((item, i) =>
                              i === index ? { ...item, time: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E6E2DA] rounded-md"
                        placeholder="Time"
                      />
                      <input
                        type="text"
                        value={fn.dressCode}
                        onChange={(e) =>
                          onUpdateCouple((prev) => ({
                            ...prev,
                            functions: prev.functions.map((item, i) =>
                              i === index ? { ...item, dressCode: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-[#E6E2DA] rounded-md"
                        placeholder="Dress code"
                      />
                      <input
                        type="color"
                        value={fn.colorHex}
                        onChange={(e) =>
                          onUpdateCouple((prev) => ({
                            ...prev,
                            functions: prev.functions.map((item, i) =>
                              i === index ? { ...item, colorHex: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-1 w-full h-7 rounded cursor-pointer border border-[#E6E2DA] bg-white p-0.5"
                        aria-label={`${fn.name} dress color`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MUSIC & SONG VARIANTS (8 TRACKS × 4 MOODS + CUSTOM MP3 + YOUTUBE) */}
          {tab === 'audio' && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#18181B]">
                  Song &amp; Background Music Variants
                </h2>
                <p className="text-xs text-[#78716C] mt-1">
                  Pick from 8 cultural instrumental tracks across Sufi, Qawwali, Islamic Nasheed,
                  Shehnai &amp; Sitar—then switch real-time mood variants (Slowed + Reverb, Acoustic,
                  Festive) or attach your own MP3 song.
                </p>
              </div>

              {/* 3-Way Audio Source Switcher */}
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg">
                {(
                  [
                    { id: 'preset', label: '8 Instrumental Variants' },
                    { id: 'mp3', label: 'Custom MP3 / Upload' },
                    { id: 'youtube', label: 'YouTube Song Link' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      stopAudition();
                      setMp3TestError(null);
                      onUpdateCouple((prev) => ({ ...prev, musicMode: mode.id }));
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      couple.musicMode === mode.id
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#57534E] hover:text-[#18181B]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* 4 LIVE MOOD VARIANTS (Applies to Presets + Custom MP3) */}
              {couple.musicMode !== 'youtube' && (
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E6E2DA] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#18181B]">
                    <Sliders className="w-3.5 h-3.5 text-[#7A1F33]" />
                    Sound Mood Variant (Live DSP)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {AUDIO_MOOD_VARIANTS.map((mood) => {
                      const active = (couple.audioMood || 'original') === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => handleMoodChange(mood.id)}
                          className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#7A1F33] bg-white shadow-xs'
                              : 'border-[#E6E2DA] bg-white/60 hover:border-[#B58E4C]'
                          }`}
                        >
                          <p
                            className={`text-xs font-semibold ${
                              active ? 'text-[#7A1F33]' : 'text-[#18181B]'
                            }`}
                          >
                            {mood.label}
                          </p>
                          <p className="text-[10px] text-[#78716C] mt-0.5 leading-snug">
                            {mood.tagline}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MODE A: 8 ROYALTY-FREE INSTRUMENTAL PRESETS IN 2 COLLECTIONS */}
              {couple.musicMode === 'preset' && (
                <div className="space-y-5">
                  {[
                    {
                      title: 'Sufi, Qawwali & Islamic Nasheed Variants',
                      tracks: sufiTracks,
                    },
                    {
                      title: 'Shehnai, Sitar & Romantic Instrumental Variants',
                      tracks: indianTracks,
                    },
                  ].map((group) => (
                    <div key={group.title} className="space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                        {group.title}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.tracks.map((track) => {
                          const selected = couple.presetTrackId === track.id;
                          const isPlaying = auditionId === track.id;
                          return (
                            <div
                              key={track.id}
                              className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                                selected
                                  ? 'border-[#7A1F33] bg-[#7A1F33]/[0.03]'
                                  : 'border-[#E6E2DA] hover:border-[#B58E4C]'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-sm font-semibold text-[#18181B]">{track.name}</p>
                                  {selected && (
                                    <span className="text-[11px] font-medium text-[#7A1F33]">
                                      Active
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#78716C] mt-0.5">{track.subtitle}</p>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFECE6]">
                                <button
                                  type="button"
                                  onClick={() => togglePresetAudition(track.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] transition-colors cursor-pointer"
                                >
                                  {isPlaying ? (
                                    <>
                                      <Square className="w-3 h-3 text-[#7A1F33] fill-current" />
                                      Stop
                                    </>
                                  ) : (
                                    <>
                                      <Play className="w-3 h-3 text-[#7A1F33] fill-current" />
                                      Preview
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateCouple((prev) => ({
                                      ...prev,
                                      musicMode: 'preset',
                                      presetTrackId: track.id,
                                    }));
                                    onNotify(`Selected "${track.name}"`);
                                  }}
                                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-[#7A1F33] text-white'
                                      : 'text-[#57534E] hover:text-[#18181B]'
                                  }`}
                                >
                                  {selected ? 'Selected' : 'Use Track'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* MODE B: CUSTOM MP3 URL OR LOCAL FILE */}
              {couple.musicMode === 'mp3' && (
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-[#57534E] mb-1.5">
                      <Link2 className="w-3.5 h-3.5 text-[#7A1F33]" />
                      Direct MP3 / Audio File URL
                    </label>
                    <input
                      type="url"
                      value={couple.customAudioUrl}
                      onChange={(e) => {
                        setMp3TestError(null);
                        onUpdateCouple((prev) => ({ ...prev, customAudioUrl: e.target.value }));
                      }}
                      placeholder="https://your-cdn.com/wedding-song.mp3"
                      className="w-full px-3.5 py-2.5 text-sm font-mono-code border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                    <p className="text-[11px] text-[#78716C] mt-1.5">
                      Paste a direct <code className="font-mono-code">.mp3</code>,{' '}
                      <code className="font-mono-code">.m4a</code>, or{' '}
                      <code className="font-mono-code">.ogg</code> URL so exported HTML and live
                      links stream it with your selected playback mood.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                      Track Display Name
                    </label>
                    <input
                      type="text"
                      value={couple.customAudioLabel}
                      onChange={(e) =>
                        onUpdateCouple((prev) => ({ ...prev, customAudioLabel: e.target.value }))
                      }
                      placeholder={
                        theme.collection === 'muslim'
                          ? 'e.g. Kun Faya Kun (Slowed + Reverb)'
                          : 'e.g. Din Shagna Da Acoustic'
                      }
                      className="w-full px-3.5 py-2 text-sm border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>

                  {mp3TestError && (
                    <p className="text-xs text-[#9F1239] bg-[#FDF2F4] border border-[#F5D0D8] rounded-lg px-3.5 py-2">
                      {mp3TestError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleCustomMp3Audition()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
                    >
                      {auditionId === 'custom-mp3' ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          Stop Audio Test
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Test MP3 Audio
                        </>
                      )}
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#FAF9F6] border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#7A1F33]" />
                      Upload Local .MP3 for Preview
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleLocalMp3Upload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* MODE C: YOUTUBE SONG LINK */}
              {couple.musicMode === 'youtube' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                      YouTube Wedding Song / Nasheed URL
                    </label>
                    <input
                      type="url"
                      value={couple.youtubeLink}
                      onChange={(e) =>
                        onUpdateCouple((prev) => ({ ...prev, youtubeLink: e.target.value }))
                      }
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3.5 py-2.5 text-sm font-mono-code border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#7A1F33]"
                    />
                  </div>
                  <p className="text-xs text-[#78716C] leading-relaxed">
                    Displays a floating{' '}
                    <strong className="text-[#18181B]">
                      &quot;{theme.collection === 'muslim' ? 'Our Melody' : 'Our Song'}&quot;
                    </strong>{' '}
                    button in the top corner that opens this YouTube song in a new tab.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PUBLISHED LINKS & LIVE RSVP DASHBOARD */}
          {tab === 'rsvps' && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#18181B]">
                    Published Links &amp; Guest RSVP Dashboard
                  </h2>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    Test submitting an RSVP inside the phone preview on the left to see responses
                    land here in real time.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenPublish}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#7A1F33] text-white rounded-lg hover:bg-[#621728] cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Publish Current
                  </button>
                  {rsvps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        exportRsvpsToCsv(rsvps);
                        onNotify('Exported Guest RSVPs (.csv)');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#DCD6CB] rounded-lg text-[#18181B] hover:border-[#7A1F33] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  )}
                </div>
              </div>

              {/* Clean KPI Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-[11px] text-[#78716C]">Total RSVPs</p>
                  <p className="font-display text-2xl font-semibold text-[#18181B] tabular-nums mt-0.5">
                    {rsvpMetrics.totalResponses}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-[11px] text-[#78716C]">Confirmed Headcount</p>
                  <p className="font-display text-2xl font-semibold text-[#2E6F5E] tabular-nums mt-0.5">
                    {rsvpMetrics.confirmedGuests}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-[11px] text-[#78716C]">Published Links</p>
                  <p className="font-display text-2xl font-semibold text-[#7A1F33] tabular-nums mt-0.5">
                    {publishedList.length}
                  </p>
                </div>
              </div>

              {/* Published Invites List */}
              {publishedList.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                    Your Published Invitation Links
                  </h3>
                  <div className="space-y-2">
                    {publishedList.map((rec) => {
                      const liveUrl = encodePortableInviteUrl(
                        rec.slug,
                        rec.themeId,
                        rec.couple,
                        rec.brand
                      );
                      return (
                        <div
                          key={rec.slug}
                          className="p-3 rounded-xl border border-[#EFECE6] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#18181B] truncate">
                              {rec.couple.groomName} &amp; {rec.couple.brideName}{' '}
                              <span className="font-mono-code font-normal text-[#78716C]">
                                (?invite={rec.slug})
                              </span>
                            </p>
                            <p className="text-[11px] text-[#78716C] tabular-nums mt-0.5">
                              {rec.viewCount || 1} views · Updated{' '}
                              {new Date(rec.updatedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(liveUrl);
                                onNotify(`Copied link for ${rec.slug}`);
                              }}
                              className="px-2.5 py-1 text-[11px] font-medium bg-white border border-[#DCD6CB] rounded-md hover:border-[#7A1F33] cursor-pointer"
                            >
                              Copy Link
                            </button>
                            <a
                              href={liveUrl}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#7A1F33] text-white rounded-md hover:bg-[#621728]"
                            >
                              Open
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                deletePublishedInvite(rec.slug);
                                setPublishedList(loadPublishedInvites());
                                onNotify('Removed published link');
                              }}
                              className="p-1.5 text-[#78716C] hover:text-[#9F1239] cursor-pointer"
                              aria-label={`Delete ${rec.slug}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Guest RSVPs & Blessings Table */}
              <div className="space-y-3 pt-2 border-t border-[#EFECE6]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                    Guest Responses &amp; Blessings
                  </h3>
                  <div className="inline-flex items-center gap-1 p-0.5 bg-[#EFECE5] rounded-md text-[11px]">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'yes', label: 'Attending' },
                        { id: 'no', label: 'Declined' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setRsvpFilter(f.id)}
                        className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                          rsvpFilter === f.id ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#57534E]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredRsvps.length === 0 ? (
                  <div className="py-10 text-center rounded-xl border border-dashed border-[#DCD6CB] bg-[#FAF9F6]">
                    <Users className="w-5 h-5 text-[#B58E4C] mx-auto mb-2" />
                    <p className="text-xs font-medium text-[#18181B]">No guest RSVPs recorded yet</p>
                    <p className="text-[11px] text-[#78716C] mt-1 max-w-xs mx-auto">
                      Scroll to the bottom of the live phone preview and submit a test RSVP &amp;
                      blessing—it will appear here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto studio-scroll pr-1">
                    {filteredRsvps.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-xl border border-[#EFECE6] bg-[#FCFBF9] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[#18181B]">{entry.guestName}</span>
                            <span
                              className={`text-[11px] font-medium ${
                                entry.attending === 'yes' ? 'text-[#2E6F5E]' : 'text-[#78716C]'
                              }`}
                            >
                              {entry.attending === 'yes'
                                ? `Attending · ${entry.guestCount} guest${entry.guestCount > 1 ? 's' : ''}`
                                : 'Unable to Attend'}
                            </span>
                            {entry.contactInfo && (
                              <span className="text-[11px] font-mono-code text-[#78716C]">
                                · {entry.contactInfo}
                              </span>
                            )}
                          </div>
                          {entry.message && (
                            <p className="text-xs italic text-[#57534E] leading-relaxed">
                              &quot;{entry.message}&quot;
                            </p>
                          )}
                          <p className="text-[10px] text-[#A8A29E] tabular-nums">
                            {new Date(entry.createdAt).toLocaleString()} · {entry.inviteSlug}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGuestRsvp(entry.id);
                            setRsvps(loadAllRsvps());
                          }}
                          className="p-1.5 text-[#A8A29E] hover:text-[#9F1239] cursor-pointer shrink-0"
                          aria-label="Delete RSVP entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: COMPETITOR-BEATING UNIQUE EDGE */}
          {tab === 'edge' && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#18181B]">
                  How &quot;{theme.name}&quot; Outperforms Standard Invites
                </h2>
                <p className="text-xs text-[#78716C] mt-1">
                  Built-in royal features you can pitch to Indian &amp; Muslim wedding families to
                  command premium pricing while keeping 100% original copyright.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-xs font-semibold text-[#7A1F33]">
                    01. Royal Cinema Entrances &amp; Tactile Reveals
                  </p>
                  <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                    Parting olive botanical doors, ivory lace palace gates, satin ribbon boxes, real
                    finger-scratch metallic hearts, and draggable golden silk scrolls deliver an
                    unforgettable first WOW.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-xs font-semibold text-[#7A1F33]">
                    02. 32 Cultural Music &amp; Mood Combinations
                  </p>
                  <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                    Choose from Sufi Oud, Qawwali Harmonium, Serene Daf Nasheed, Shehnai, Sitar, or
                    your own MP3—and transform any track with Slowed + Reverb, Acoustic, or Festive
                    mood processing.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-xs font-semibold text-[#7A1F33]">
                    03. Men &amp; Women Dress Code, Travel &amp; Built-in RSVP
                  </p>
                  <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                    Every invitation now includes curated attire styling for Women &amp; Men,
                    shuttle/hotel booking codes, a live Guest RSVP + Blessings Wall, and 1-tap
                    WhatsApp RSVP delivery.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-xs font-semibold text-[#7A1F33]">
                    04. Personalized ?guest= Links + Free Printable QR Cards
                  </p>
                  <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                    Greet every VIP family by name on the cover, toggle English / Hindi / Urdu live,
                    publish portable links, and gift couples matching high-resolution QR venue &amp;
                    photo upload cards.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#57534E]">
                  <span className="font-medium text-[#18181B]">Signature Twist:</span>{' '}
                  {theme.uniqueTwist}
                </div>
                <button
                  type="button"
                  onClick={onOpenFreebies}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Generate Free Client QR Card
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
