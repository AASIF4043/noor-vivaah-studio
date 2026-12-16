import { AudioMoodVariant, PresetTrackId } from '../types';

export type TrackCategory = 'sufi-nasheed' | 'indian-romantic';

export interface InstrumentalTrack {
  id: PresetTrackId;
  name: string;
  subtitle: string;
  mood: string;
  category: TrackCategory;
  recommendedFor: 'indian' | 'muslim' | 'universal';
  tempoMs: number;
  droneHz: number;
  notesHz: number[];
  waveType: OscillatorType;
  harmonicRatio: number;
  percussionType: 'none' | 'daf' | 'tabla' | 'dholki';
}

export interface MoodVariantMeta {
  id: AudioMoodVariant;
  label: string;
  tagline: string;
  tempoMultiplier: number;
  reverbWet: number;
  filterHz: number;
  playbackRate: number;
}

export const AUDIO_MOOD_VARIANTS: MoodVariantMeta[] = [
  {
    id: 'original',
    label: 'Original Studio',
    tagline: 'Balanced warm arrangement & classic pacing',
    tempoMultiplier: 1.0,
    reverbWet: 0.22,
    filterHz: 1500,
    playbackRate: 1.0,
  },
  {
    id: 'slowed-reverb',
    label: 'Slowed + Reverb',
    tagline: 'Dreamy 0.8× tempo with lush palace hall echo',
    tempoMultiplier: 1.32,
    reverbWet: 0.62,
    filterHz: 960,
    playbackRate: 0.85,
  },
  {
    id: 'acoustic',
    label: 'Acoustic Unplugged',
    tagline: 'Intimate plucked strings & soft velvet warmth',
    tempoMultiplier: 1.08,
    reverbWet: 0.14,
    filterHz: 1220,
    playbackRate: 0.96,
  },
  {
    id: 'festive',
    label: 'Festive Upbeat',
    tagline: 'Lively wedding tempo with rhythmic percussive shimmer',
    tempoMultiplier: 0.82,
    reverbWet: 0.25,
    filterHz: 2100,
    playbackRate: 1.08,
  },
];

export const INSTRUMENTAL_TRACKS: InstrumentalTrack[] = [
  // ==================== SUFI, QAWWALI & ISLAMIC NASHEED ====================
  {
    id: 'oud-nasheed',
    name: 'Sufi Oud & Warm Pad',
    subtitle: 'Hijaz Maqam · Royal Nikah',
    mood: 'Serene Hijaz · Muslim Nikah',
    category: 'sufi-nasheed',
    recommendedFor: 'muslim',
    tempoMs: 1240,
    droneHz: 130.81, // C3
    notesHz: [261.63, 277.18, 329.63, 349.23, 392.0, 349.23, 329.63, 277.18],
    waveType: 'triangle',
    harmonicRatio: 2,
    percussionType: 'daf',
  },
  {
    id: 'qawwali-harmonium',
    name: 'Qawwali Harmonium & Tabla',
    subtitle: 'Sufi Mehfil · Soulful Pulse',
    mood: 'Sufi Qawwali · Mehfil Night',
    category: 'sufi-nasheed',
    recommendedFor: 'muslim',
    tempoMs: 920,
    droneHz: 146.83, // D3
    notesHz: [293.66, 329.63, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66],
    waveType: 'sawtooth',
    harmonicRatio: 1.5,
    percussionType: 'tabla',
  },
  {
    id: 'daf-nasheed',
    name: 'Serene Daf & Vocal Nasheed',
    subtitle: 'Warm Choir Pad · Nikah Entrance',
    mood: 'Peaceful Daf · Islamic Nikah',
    category: 'sufi-nasheed',
    recommendedFor: 'muslim',
    tempoMs: 1180,
    droneHz: 164.81, // E3
    notesHz: [329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66],
    waveType: 'sine',
    harmonicRatio: 2,
    percussionType: 'daf',
  },
  {
    id: 'midnight-rabab',
    name: 'Midnight Persian Rabab',
    subtitle: 'Velvet Strings · Walima Dusk',
    mood: 'Deep Oud & Rabab · Walima',
    category: 'sufi-nasheed',
    recommendedFor: 'muslim',
    tempoMs: 1340,
    droneHz: 123.47, // B2
    notesHz: [246.94, 293.66, 329.63, 369.99, 329.63, 293.66, 277.18, 246.94],
    waveType: 'triangle',
    harmonicRatio: 2,
    percussionType: 'none',
  },

  // ==================== SHEHNAI, SITAR & ROMANTIC INSTRUMENTAL ====================
  {
    id: 'shehnai-sitar',
    name: 'Royal Sitar & Tanpura',
    subtitle: 'Raag Yaman · Heritage Palace',
    mood: 'Raag Yaman · Indian Heritage',
    category: 'indian-romantic',
    recommendedFor: 'indian',
    tempoMs: 1120,
    droneHz: 146.83, // D3
    notesHz: [293.66, 329.63, 369.99, 440.0, 493.88, 554.37, 440.0, 369.99],
    waveType: 'triangle',
    harmonicRatio: 2,
    percussionType: 'tabla',
  },
  {
    id: 'festive-shehnai',
    name: 'Festive Shehnai & Dholki',
    subtitle: 'Mangal Dhvani · Baraat & Pheras',
    mood: 'Celebratory Shehnai · Shubh Vivaah',
    category: 'indian-romantic',
    recommendedFor: 'indian',
    tempoMs: 860,
    droneHz: 196.0, // G3
    notesHz: [392.0, 440.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0],
    waveType: 'sawtooth',
    harmonicRatio: 2,
    percussionType: 'dholki',
  },
  {
    id: 'piano-strings',
    name: 'Romantic Grand Piano',
    subtitle: 'Soft Felt Chords · Reception',
    mood: 'Soft Felt Piano · Reception',
    category: 'indian-romantic',
    recommendedFor: 'universal',
    tempoMs: 1360,
    droneHz: 174.61, // F3
    notesHz: [349.23, 440.0, 523.25, 493.88, 392.0, 329.63, 440.0, 392.0],
    waveType: 'sine',
    harmonicRatio: 2,
    percussionType: 'none',
  },
  {
    id: 'flute-garden',
    name: 'Bansuri Twilight Breeze',
    subtitle: 'Pastel Garden · Daytime',
    mood: 'Serene Bansuri · Garden Invite',
    category: 'indian-romantic',
    recommendedFor: 'universal',
    tempoMs: 1180,
    droneHz: 164.81, // E3
    notesHz: [329.63, 392.0, 440.0, 493.88, 587.33, 493.88, 440.0, 392.0],
    waveType: 'sine',
    harmonicRatio: 2,
    percussionType: 'none',
  },
];

export function getTrackById(id: PresetTrackId): InstrumentalTrack {
  return INSTRUMENTAL_TRACKS.find((t) => t.id === id) || INSTRUMENTAL_TRACKS[0];
}

export function getMoodById(id: AudioMoodVariant | undefined): MoodVariantMeta {
  return AUDIO_MOOD_VARIANTS.find((m) => m.id === id) || AUDIO_MOOD_VARIANTS[0];
}

function createHallImpulse(ctx: AudioContext, durationSec = 2.6, decay = 2.8): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * durationSec);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
  }
  return impulse;
}

/**
 * 100% copyright-free Web Audio API multi-variant cultural music engine
 * supporting 8 Indian/Sufi/Nasheed tracks × 4 real-time DSP moods (including Slowed + Reverb).
 */
export class AmbientSynthPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private activeKey: string | null = null;

  public start(trackId: PresetTrackId, moodId: AudioMoodVariant = 'original') {
    const key = `${trackId}::${moodId}`;
    if (this.activeKey === key && this.ctx && this.ctx.state === 'running') {
      return;
    }
    this.stop();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const track = getTrackById(trackId);
    const mood = getMoodById(moodId);

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 1.6);
    masterGain.connect(ctx.destination);

    // Parallel Dry + Synthetic Stereo Hall Reverb Convolver Bus
    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(1 - mood.reverbWet * 0.4, ctx.currentTime);
    dryBus.connect(masterGain);

    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(mood.reverbWet, ctx.currentTime);
    const convolver = ctx.createConvolver();
    convolver.buffer = createHallImpulse(
      ctx,
      moodId === 'slowed-reverb' ? 3.4 : 2.1,
      moodId === 'slowed-reverb' ? 2.1 : 3.0
    );
    convolver.connect(wetBus);
    wetBus.connect(masterGain);

    // Subtle warm harmonic drone (softer in Acoustic mood)
    const droneOsc = ctx.createOscillator();
    const droneGain = ctx.createGain();
    const droneFilter = ctx.createBiquadFilter();
    droneOsc.type = 'sine';
    const pitchScale = moodId === 'slowed-reverb' ? 0.94 : 1.0;
    droneOsc.frequency.setValueAtTime(track.droneHz * pitchScale, ctx.currentTime);
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(moodId === 'acoustic' ? 320 : 440, ctx.currentTime);
    droneGain.gain.setValueAtTime(moodId === 'acoustic' ? 0.09 : 0.16, ctx.currentTime);
    droneOsc.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(dryBus);
    droneGain.connect(convolver);
    droneOsc.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryBus = dryBus;
    this.wetBus = wetBus;
    this.droneOsc = droneOsc;
    this.droneGain = droneGain;
    this.step = 0;
    this.activeKey = key;

    const triggerPercussion = (now: number) => {
      if (!this.ctx || !this.dryBus) return;
      const shouldPlay =
        moodId === 'festive' ||
        (track.percussionType !== 'none' && moodId !== 'acoustic' && this.step % 2 === 0);
      if (!shouldPlay) return;

      const drumOsc = this.ctx.createOscillator();
      const drumGain = this.ctx.createGain();
      const baseFreq =
        track.percussionType === 'tabla'
          ? 165
          : track.percussionType === 'dholki'
            ? 140
            : 112;
      drumOsc.type = 'sine';
      drumOsc.frequency.setValueAtTime(baseFreq * (this.step % 2 === 0 ? 1 : 1.25), now);
      drumOsc.frequency.exponentialRampToValueAtTime(52, now + 0.14);

      drumGain.gain.setValueAtTime(0.001, now);
      drumGain.gain.linearRampToValueAtTime(moodId === 'festive' ? 0.16 : 0.1, now + 0.01);
      drumGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);

      drumOsc.connect(drumGain);
      drumGain.connect(this.dryBus);
      drumOsc.start(now);
      drumOsc.stop(now + 0.21);
    };

    const playNote = () => {
      if (!this.ctx || !this.dryBus || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const baseFreq = track.notesHz[this.step % track.notesHz.length] * pitchScale;
      triggerPercussion(now);
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = moodId === 'acoustic' ? 'triangle' : track.waveType;
      osc.frequency.setValueAtTime(baseFreq, now);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(baseFreq * track.harmonicRatio, now);

      const decayDuration =
        moodId === 'slowed-reverb' ? 2.4 : moodId === 'festive' ? 1.15 : 1.65;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(mood.filterHz, now);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(360, mood.filterHz * 0.34),
        now + decayDuration
      );

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(
        track.waveType === 'sawtooth' ? 0.14 : 0.22,
        now + (moodId === 'slowed-reverb' ? 0.14 : 0.06)
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + decayDuration);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.setValueAtTime(moodId === 'festive' ? 0.08 : 0.045, now);

      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.dryBus);
      noteGain.connect(convolver);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + decayDuration + 0.12);
      harmonic.stop(now + decayDuration + 0.12);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }
    playNote();
    const finalTempoMs = Math.round(track.tempoMs * mood.tempoMultiplier);
    this.intervalId = window.setInterval(playNote, finalTempoMs);
  }

  public stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
      } catch {
        // already stopped
      }
      this.droneOsc.disconnect();
      this.droneOsc = null;
    }
    if (this.droneGain) {
      this.droneGain.disconnect();
      this.droneGain = null;
    }
    if (this.dryBus) {
      this.dryBus.disconnect();
      this.dryBus = null;
    }
    if (this.wetBus) {
      this.wetBus.disconnect();
      this.wetBus = null;
    }
    if (this.masterGain) {
      this.masterGain.disconnect();
      this.masterGain = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.activeKey = null;
  }
}
