import { INVITE_COPY } from '../data/defaults';
import { CoupleDetails, StudioBrand, WeddingTheme } from '../types';
import { getMoodById, getTrackById } from './ambientAudio';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateStandaloneInviteHtml(
  theme: WeddingTheme,
  couple: CoupleDetails,
  brand: StudioBrand
): string {
  const isMuslim = theme.collection === 'muslim';
  const p = theme.palette;
  const copyEn = INVITE_COPY[theme.collection].en;
  const copyAlt = INVITE_COPY[theme.collection][isMuslim ? 'ur' : 'hi'];
  const altLangCode = isMuslim ? 'ur' : 'hi';
  const altLangLabel = isMuslim ? 'اردو' : 'हिन्दी';
  const track = getTrackById(couple.presetTrackId);
  const mood = getMoodById(couple.audioMood);
  const isHeartScratch = theme.revealType === 'heart-scratch' || theme.revealType === 'scratch-foil';
  const isPullScroll = theme.revealType === 'pull-scroll';
  const isPartingGate =
    theme.openingType === 'lace-palace-doors' ||
    theme.openingType === 'olive-curtain-garden' ||
    theme.openingType === 'peony-silk-curtains' ||
    theme.openingType === 'white-jali-arch' ||
    theme.openingType === 'sunset-darbar-arch';

  const hasCustomMp3 =
    couple.musicMode === 'mp3' &&
    couple.customAudioUrl.trim().length > 0 &&
    !couple.customAudioUrl.startsWith('blob:');

  const whatsappHostDigits = (couple.rsvpWhatsappNumber || brand.whatsappNumber || '').replace(
    /[^\d]/g,
    ''
  );

  const emblemSvg = isMuslim
    ? `<svg viewBox="0 0 80 80" width="46" height="46" fill="none" aria-label="Hilal Crescent Emblem">
         <circle cx="40" cy="40" r="34" stroke="${p.accent}" stroke-width="1.2" opacity="0.65"/>
         <path d="M46 21a19 19 0 1 0 14 31.5A15.5 15.5 0 1 1 46 21Z" fill="${p.accent}"/>
         <path d="M54 27l1.8 4.2 4.2 1.8-4.2 1.8L54 39l-1.8-4.2L48 33l4.2-1.8L54 27Z" fill="${p.accent}"/>
       </svg>`
    : `<svg viewBox="0 0 80 80" width="46" height="46" fill="none" aria-label="Ganesh Emblem">
         <circle cx="40" cy="40" r="34" stroke="${p.accent}" stroke-width="1.2" opacity="0.65"/>
         <path d="M40 16c-5 0-9 4-9 9 0 3 2 5 4 6-6 2-11 8-11 15 0 6 4 11 10 12m6-42c5 0 9 4 9 9 0 3-2 5-4 6 6 2 11 8 11 15 0 6-4 11-10 12" stroke="${p.accent}" stroke-width="1.8" stroke-linecap="round"/>
         <path d="M40 31c0 10-1 18 4 21 3 2 7 1 7-2 0-2-2-3-4-2" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/>
         <circle cx="40" cy="23" r="2" fill="${p.accent}"/>
       </svg>`;

  const functionsHtml = couple.functions
    .map(
      (fn) => `
      <article class="event-card">
        <div class="event-top" style="background: linear-gradient(135deg, ${fn.colorHex}33, ${p.primary}22);">
          <span class="event-dot" style="background:${fn.colorHex};"></span>
          <span class="event-date">${escapeHtml(fn.dayDate)} · ${escapeHtml(fn.time)}</span>
        </div>
        <div class="event-body">
          <h3>${escapeHtml(fn.name)}</h3>
          <p class="event-place">${escapeHtml(fn.place)}</p>
          <div class="dress-row">
            <span class="swatch" style="background:${fn.colorHex};"></span>
            <div>
              <small data-i18n="dressCodeLabel">${escapeHtml(copyEn.dressCodeLabel)}</small>
              <strong>${escapeHtml(fn.dressCode)}</strong>
            </div>
          </div>
        </div>
      </article>`
    )
    .join('\n');

  const storyHtml = couple.storyPhotos
    .map(
      (photo, idx) => `
      <figure class="story-card">
        <div class="story-visual" style="background: linear-gradient(160deg, ${p.primary}44, ${p.accent}33);">
          <span class="story-num">0${idx + 1}</span>
          <p class="story-note">${escapeHtml(photo.caption)}</p>
        </div>
      </figure>`
    )
    .join('\n');

  const paletteSwatchesHtml = (couple.dressPalette || [p.bgSecondary, p.primary, p.accent, p.petalColors[0]])
    .map((c) => `<span class="pal-dot" style="background:${escapeHtml(c)};"></span>`)
    .join('');

  const dressCodeHtml =
    couple.dressCodeWomen.trim() || couple.dressCodeMen.trim()
      ? `<section>
          <div class="section-head">
            <p class="kicker" data-i18n="attireKicker">${escapeHtml(copyEn.attireKicker)}</p>
            <h2 class="serif" data-i18n="attireTitle">${escapeHtml(copyEn.attireTitle)}</h2>
          </div>
          <div class="info-card">
            <div class="pal-row">${paletteSwatchesHtml}</div>
            ${
              couple.dressCodeWomen.trim()
                ? `<div class="info-block"><h3 data-i18n="womenLabel">${escapeHtml(copyEn.womenLabel)}</h3><p>${escapeHtml(couple.dressCodeWomen)}</p></div>`
                : ''
            }
            ${
              couple.dressCodeMen.trim()
                ? `<div class="info-block"><h3 data-i18n="menLabel">${escapeHtml(copyEn.menLabel)}</h3><p>${escapeHtml(couple.dressCodeMen)}</p></div>`
                : ''
            }
          </div>
        </section>`
      : '';

  const travelHtml =
    couple.transportationInfo.trim() || couple.accommodationInfo.trim()
      ? `<section>
          <div class="section-head">
            <p class="kicker" data-i18n="travelKicker">${escapeHtml(copyEn.travelKicker)}</p>
            <h2 class="serif" data-i18n="travelTitle">${escapeHtml(copyEn.travelTitle)}</h2>
          </div>
          <div class="info-card">
            ${
              couple.transportationInfo.trim()
                ? `<div class="info-block"><h3 data-i18n="transportLabel">${escapeHtml(copyEn.transportLabel)}</h3><p>${escapeHtml(couple.transportationInfo)}</p></div>`
                : ''
            }
            ${
              couple.accommodationInfo.trim()
                ? `<div class="info-block"><h3 data-i18n="stayLabel">${escapeHtml(copyEn.stayLabel)}</h3><p>${escapeHtml(couple.accommodationInfo)}</p>${
                    couple.hotelBookingCode.trim()
                      ? `<button type="button" class="code-pill" id="copyCodeBtn">${escapeHtml(copyEn.bookingCodeLabel)}: ${escapeHtml(couple.hotelBookingCode)}</button>`
                      : ''
                  }</div>`
                : ''
            }
          </div>
        </section>`
      : '';

  const rsvpHtml = couple.enableRsvp
    ? `<section>
        <div class="section-head">
          <p class="kicker" data-i18n="rsvpKicker">${escapeHtml(copyEn.rsvpKicker)}</p>
          <h2 class="serif" data-i18n="rsvpTitle">${escapeHtml(copyEn.rsvpTitle)}</h2>
          <p class="sub-note" data-i18n="rsvpSubtitle">${escapeHtml(copyEn.rsvpSubtitle)}</p>
        </div>
        <div class="info-card" style="text-align:left;">
          <form id="rsvpForm" class="rsvp-form">
            <label>Full Name *</label>
            <input type="text" id="rsvpName" required placeholder="Your full name" />
            <label>Will you be attending?</label>
            <select id="rsvpAttending">
              <option value="yes">${escapeHtml(copyEn.rsvpAttendingYes)}</option>
              <option value="no">${escapeHtml(copyEn.rsvpAttendingNo)}</option>
            </select>
            <label>Number of Guests</label>
            <select id="rsvpGuests">
              <option value="1">1 Guest</option>
              <option value="2" selected>2 Guests</option>
              <option value="3">3 Guests</option>
              <option value="4">4 Guests</option>
              <option value="5">5+ Guests</option>
            </select>
            <label>${isMuslim ? 'Heartfelt Dua / Wishes' : 'Wedding Wish / Blessing'}</label>
            <textarea id="rsvpMsg" rows="3" placeholder="Write your heartfelt wishes..."></textarea>
            <button type="submit" class="btn-solid" style="width:100%;" data-i18n="rsvpSubmit">${escapeHtml(copyEn.rsvpSubmit)}</button>
          </form>
          <div id="rsvpDone" style="display:none;text-align:center;padding:12px 4px;">
            <p class="serif" style="font-size:19px;color:var(--primary);" data-i18n="rsvpThanks">${escapeHtml(copyEn.rsvpThanks)}</p>
            <a id="waRsvpBtn" class="btn-solid" style="background:#1F7A4D;color:#fff;margin-top:14px;" target="_blank" rel="noopener">Send RSVP on WhatsApp</a>
          </div>
        </div>
        ${
          couple.enableBlessingsWall
            ? `<div id="blessingsWall" class="blessings-wall"></div>`
            : ''
        }
      </section>`
    : '';

  const creditHtml = brand.includeCreditInFooter
    ? `<p class="studio-credit">© ${new Date().getFullYear()} ${escapeHtml(brand.copyrightOwner)}${
        brand.websiteOrHandle ? ` · ${escapeHtml(brand.websiteOrHandle)}` : ''
      }</p>`
    : '';

  const revealSectionBody = isHeartScratch
    ? `<div class="reveal-box" id="revealBox">
        <p class="serif" style="font-style:italic;font-size:15px;color:var(--muted);margin-bottom:10px;">Scratch the Heart to Reveal</p>
        <div class="heart-wrap">
          <div class="heart-date">
            <small style="letter-spacing:0.16em;text-transform:uppercase;color:var(--accent);font-size:10px;">${escapeHtml(couple.ceremonyLabel)}</small>
            <h3 class="serif" style="font-size:22px;color:var(--primary);margin-top:4px;">${escapeHtml(couple.ceremonyDateDisplay)}</h3>
            <p style="font-size:11px;color:var(--muted);margin-top:3px;">${escapeHtml(couple.ceremonyTime)}</p>
          </div>
          <canvas id="heartCanvas" width="230" height="210"></canvas>
        </div>
        <button type="button" id="instantScratchBtn" class="link-btn">Or tap here to reveal</button>
        <div class="reveal-open" id="scratchAfter">
          <div class="countdown" id="countdown">
            <div><strong id="cd-d">--</strong><span data-i18n="days">${escapeHtml(copyEn.days)}</span></div>
            <div><strong id="cd-h">--</strong><span data-i18n="hrs">${escapeHtml(copyEn.hrs)}</span></div>
            <div><strong id="cd-m">--</strong><span data-i18n="min">${escapeHtml(copyEn.min)}</span></div>
            <div><strong id="cd-s">--</strong><span data-i18n="sec">${escapeHtml(copyEn.sec)}</span></div>
          </div>
          <button type="button" class="btn-outline" id="icsBtn" data-i18n="addToCalendar">${escapeHtml(copyEn.addToCalendar)}</button>
        </div>
      </div>`
    : isPullScroll
      ? `<div class="scroll-wrap" id="revealBox">
          <div class="gold-rod"></div>
          <div class="scroll-paper" id="scrollPaper">
            ${emblemSvg}
            <h3 class="big-date serif">${escapeHtml(couple.ceremonyDateDisplay)}</h3>
            <p style="font-size:13px;color:var(--muted);">${escapeHtml(couple.ceremonyTime)} · ${escapeHtml(couple.venueName)}</p>
            <div class="countdown" id="countdown">
              <div><strong id="cd-d">--</strong><span data-i18n="days">${escapeHtml(copyEn.days)}</span></div>
              <div><strong id="cd-h">--</strong><span data-i18n="hrs">${escapeHtml(copyEn.hrs)}</span></div>
              <div><strong id="cd-m">--</strong><span data-i18n="min">${escapeHtml(copyEn.min)}</span></div>
              <div><strong id="cd-s">--</strong><span data-i18n="sec">${escapeHtml(copyEn.sec)}</span></div>
            </div>
            <button type="button" class="btn-outline" id="icsBtn" data-i18n="addToCalendar">${escapeHtml(copyEn.addToCalendar)}</button>
          </div>
          <div class="gold-rod"></div>
          <div class="tassel-handle" id="tasselHandle" role="button" tabindex="0">
            <div class="tassel-cord"></div>
            <div class="tassel-knot"></div>
            <span class="tassel-label">Pull tassel down or tap to unroll</span>
          </div>
        </div>`
      : `<div class="reveal-box" id="revealBox">
          <div class="reveal-sealed">
            ${emblemSvg}
            <p>${escapeHtml(theme.revealHint)}</p>
            <span class="tap-cta" style="margin-top:16px;">Tap to Reveal</span>
          </div>
          <div class="reveal-open">
            ${emblemSvg}
            <h3 class="big-date serif">${escapeHtml(couple.ceremonyDateDisplay)}</h3>
            <p style="font-size:13px;color:var(--muted);">${escapeHtml(couple.ceremonyTime)} · ${escapeHtml(couple.venueName)}</p>
            <div class="countdown" id="countdown">
              <div><strong id="cd-d">--</strong><span data-i18n="days">${escapeHtml(copyEn.days)}</span></div>
              <div><strong id="cd-h">--</strong><span data-i18n="hrs">${escapeHtml(copyEn.hrs)}</span></div>
              <div><strong id="cd-m">--</strong><span data-i18n="min">${escapeHtml(copyEn.min)}</span></div>
              <div><strong id="cd-s">--</strong><span data-i18n="sec">${escapeHtml(copyEn.sec)}</span></div>
            </div>
            <button type="button" class="btn-outline" id="icsBtn" data-i18n="addToCalendar">${escapeHtml(copyEn.addToCalendar)}</button>
          </div>
        </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${escapeHtml(couple.groomName)} & ${escapeHtml(couple.brideName)} — ${escapeHtml(theme.coverHeading)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Sans+Devanagari:wght@400;600&family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${p.bg};
      --bg2: ${p.bgSecondary};
      --surface: ${p.surface};
      --primary: ${p.primary};
      --accent: ${p.accent};
      --text: ${p.text};
      --muted: ${p.textMuted};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #111;
      color: var(--text);
      font-family: 'Plus Jakarta Sans', 'Noto Sans Devanagari', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .phone-wrap {
      max-width: 440px;
      min-height: 100svh;
      margin: 0 auto;
      background: var(--bg);
      position: relative;
      overflow-x: hidden;
      box-shadow: 0 24px 80px rgba(0,0,0,0.45);
    }
    .serif { font-family: 'Playfair Display', 'Amiri', Georgia, serif; }
    .arabic { font-family: 'Amiri', Georgia, serif; }
    .top-bar {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      width: min(412px, calc(100% - 28px));
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 60;
      pointer-events: none;
    }
    .ctrl-btn {
      pointer-events: auto;
      background: ${p.isDark ? 'rgba(15,15,20,0.72)' : 'rgba(255,255,255,0.88)'};
      color: var(--text);
      border: 1px solid ${p.accent}66;
      backdrop-filter: blur(10px);
      padding: 7px 13px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
    }
    #cover {
      position: fixed;
      inset: 0;
      z-index: 80;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 35%, var(--bg2), var(--bg));
      transition: opacity 0.85s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1);
      overflow: hidden;
    }
    #cover.opened { opacity: 0; pointer-events: none; }
    .gate-left, .gate-right {
      position: absolute;
      top: 0; bottom: 0; width: 50%;
      background: repeating-linear-gradient(90deg, var(--bg2) 0px, var(--surface) 16px, var(--bg2) 30px);
      border-color: var(--accent);
      transition: transform 0.95s cubic-bezier(0.22,1,0.36,1);
    }
    .gate-left { left: 0; border-right: 1.5px solid var(--accent); }
    .gate-right { right: 0; border-left: 1.5px solid var(--accent); }
    #cover.opened .gate-left { transform: translateX(-105%); }
    #cover.opened .gate-right { transform: translateX(105%); }
    .cover-arch {
      position: relative;
      z-index: 2;
      width: min(310px, 82vw);
      padding: 38px 24px 32px;
      border-radius: 160px 160px 20px 20px;
      border: 1.5px solid var(--accent);
      background: var(--surface);
      text-align: center;
      box-shadow: 0 24px 60px rgba(0,0,0,0.22);
      cursor: pointer;
      transition: transform 0.35s ease, opacity 0.45s ease;
    }
    #cover.opened .cover-arch { opacity: 0; transform: scale(0.86); }
    .guest-banner { display: none; margin-bottom: 14px; font-size: 12px; color: var(--accent); letter-spacing: 0.04em; }
    .guest-banner strong { display: block; font-size: 15px; color: var(--text); margin-top: 2px; }
    .cover-title { font-size: 28px; color: var(--primary); margin: 14px 0 6px; }
    .cover-sub { font-size: 11px; letter-spacing: 0.22em; color: var(--muted); }
    .tap-cta {
      margin-top: 22px;
      display: inline-block;
      padding: 11px 22px;
      border-radius: 999px;
      background: var(--primary);
      color: ${p.isDark ? '#111' : '#fff'};
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.06em;
    }
    .petals { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 40; }
    .petal {
      position: absolute; top: -20px; width: 11px; height: 15px;
      border-radius: 65% 35% 65% 35%; opacity: 0.78;
      animation: fall var(--d) linear infinite; animation-delay: var(--dl);
    }
    @keyframes fall {
      0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 0; }
      12% { opacity: 0.85; }
      90% { opacity: 0.7; }
      100% { transform: translate3d(28px, 105vh, 0) rotate(280deg); opacity: 0; }
    }
    section { padding: 48px 22px; position: relative; z-index: 10; }
    .hero { min-height: 100svh; display: flex; align-items: center; justify-content: center; padding: 72px 18px 40px; }
    .hero-arch {
      width: 100%; padding: 36px 22px 30px;
      border-radius: 170px 170px 24px 24px;
      border: 1.5px solid var(--accent);
      background: linear-gradient(180deg, var(--surface), var(--bg2));
      text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.08);
    }
    .mantra { font-size: 14px; color: var(--accent); margin-bottom: 10px; }
    .kicker { font-size: 11px; letter-spacing: 0.16em; color: var(--muted); text-transform: uppercase; margin: 10px 0 6px; }
    .sub-note { font-size: 12px; color: var(--muted); margin-top: 6px; }
    .couple-name { font-size: 40px; line-height: 1.12; color: var(--primary); font-weight: 600; }
    .parent-line { font-size: 12px; color: var(--muted); margin: 4px 0 10px; }
    .amp { font-size: 24px; color: var(--accent); margin: 4px 0; font-style: italic; }
    .invite-line { font-size: 13px; color: var(--text); opacity: 0.86; line-height: 1.6; max-width: 280px; margin: 14px auto 0; }
    .scroll-cue { margin-top: 22px; font-size: 11px; color: var(--muted); letter-spacing: 0.1em; }
    .section-head { text-align: center; margin-bottom: 20px; }
    .section-head h2 { font-size: 28px; color: var(--primary); margin-top: 4px; }
    .reveal-box {
      border: 1.5px solid var(--accent);
      border-radius: 140px 140px 22px 22px;
      background: var(--surface);
      padding: 28px 18px;
      text-align: center;
      cursor: pointer;
    }
    .reveal-sealed p { font-size: 13px; color: var(--muted); margin-top: 10px; }
    .reveal-open { display: none; }
    .reveal-box.is-open .reveal-sealed { display: none; }
    .reveal-box.is-open .reveal-open { display: block; animation: popIn 0.55s cubic-bezier(0.16,1,0.3,1); }
    @keyframes popIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
    .heart-wrap { position: relative; width: 230px; height: 210px; margin: 0 auto; display: flex; align-items: center; justify-content: center; }
    .heart-date { position: relative; z-index: 1; padding: 0 24px; pointer-events: none; }
    #heartCanvas { position: absolute; inset: 0; z-index: 2; touch-action: none; cursor: crosshair; }
    .link-btn { background: none; border: none; color: var(--primary); text-decoration: underline; font-size: 11px; margin-top: 8px; cursor: pointer; }
    .scroll-wrap { text-align: center; }
    .gold-rod { height: 10px; border-radius: 99px; background: linear-gradient(180deg, #F8E2A8, var(--accent), #8A6524); }
    .scroll-paper {
      width: 90%; margin: 0 auto; border-left: 1.5px solid var(--accent); border-right: 1.5px solid var(--accent);
      background: var(--surface); overflow: hidden; max-height: 44px; padding: 20px 16px;
      transition: max-height 0.55s cubic-bezier(0.22,1,0.36,1);
    }
    .scroll-wrap.is-open .scroll-paper { max-height: 420px; }
    .scroll-wrap.is-open .tassel-handle { display: none; }
    .tassel-handle { display: flex; flex-direction: column; align-items: center; cursor: grab; touch-action: none; padding: 4px 0 10px; }
    .tassel-cord { width: 2px; height: 28px; background: var(--accent); }
    .tassel-knot { width: 22px; height: 22px; border-radius: 50%; background: var(--accent); border: 2px solid var(--primary); }
    .tassel-label { margin-top: 8px; font-size: 11px; color: var(--primary); font-weight: 600; }
    .big-date { font-size: 30px; color: var(--primary); margin: 10px 0 6px; }
    .countdown { display: flex; justify-content: center; gap: 14px; margin-top: 18px; font-variant-numeric: tabular-nums; font-size: 13px; color: var(--text); }
    .countdown strong { font-size: 20px; color: var(--primary); display: block; }
    .btn-outline {
      display: inline-block; margin-top: 16px; padding: 10px 20px; border-radius: 999px;
      border: 1px solid var(--accent); background: transparent; color: var(--text);
      font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: none;
    }
    .btn-solid {
      display: inline-block; padding: 11px 20px; border-radius: 999px; border: none;
      background: var(--primary); color: ${p.isDark ? '#111' : '#fff'};
      font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: none; text-align: center;
    }
    .h-scroll { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 10px; }
    .event-card { flex: 0 0 82%; scroll-snap-align: center; border: 1px solid ${p.accent}55; border-radius: 22px; background: var(--surface); overflow: hidden; }
    .event-top { padding: 16px; display: flex; align-items: center; gap: 10px; font-size: 12px; font-weight: 600; }
    .event-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .event-body { padding: 18px 16px 20px; }
    .event-body h3 { font-family: 'Playfair Display', serif; font-size: 22px; color: var(--primary); }
    .event-place { font-size: 13px; color: var(--muted); margin: 6px 0 14px; }
    .dress-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: var(--bg2); }
    .swatch { width: 22px; height: 22px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.12); flex-shrink: 0; }
    .dress-row small { display: block; font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .dress-row strong { font-size: 12px; color: var(--text); }
    .info-card { border-radius: 22px; padding: 22px 18px; background: var(--surface); border: 1px solid ${p.accent}66; text-align: center; }
    .pal-row { display: flex; justify-content: center; gap: 10px; margin-bottom: 14px; }
    .pal-dot { width: 24px; height: 24px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.12); }
    .info-block { padding: 12px 0; border-top: 1px solid ${p.accent}33; }
    .info-block:first-child { border-top: none; padding-top: 0; }
    .info-block h3 { font-family: 'Playfair Display', serif; font-size: 17px; color: var(--primary); margin-bottom: 5px; }
    .info-block p { font-size: 13px; color: var(--muted); line-height: 1.55; }
    .code-pill { margin-top: 10px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--accent); background: var(--bg2); color: var(--primary); font-size: 11px; font-weight: 600; cursor: pointer; }
    .rsvp-form { display: flex; flex-direction: column; gap: 10px; }
    .rsvp-form label { font-size: 11px; color: var(--muted); font-weight: 600; }
    .rsvp-form input, .rsvp-form select, .rsvp-form textarea {
      width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid ${p.accent}66;
      background: var(--bg); color: var(--text); font-size: 13px; font-family: inherit;
    }
    .blessings-wall { margin-top: 16px; display: flex; flex-direction: column; gap: 10px; }
    .blessing-item { border-radius: 14px; border: 1px solid ${p.accent}44; background: var(--surface); padding: 12px 14px; }
    .blessing-item p { font-family: 'Playfair Display', serif; font-style: italic; font-size: 14px; color: var(--text); }
    .blessing-item small { display: block; margin-top: 5px; font-size: 11px; color: var(--accent); font-weight: 600; }
    .story-card { flex: 0 0 76%; scroll-snap-align: center; border: 1px solid var(--accent); border-radius: 22px; overflow: hidden; background: var(--surface); }
    .story-visual { height: 220px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; }
    .story-num { font-size: 12px; letter-spacing: 0.14em; color: var(--accent); font-weight: 600; }
    .story-note { font-family: 'Playfair Display', serif; font-size: 19px; color: var(--text); }
    .reception-card { border-radius: 24px; padding: 36px 22px; text-align: center; background: ${p.isDark ? p.bgSecondary : p.primary}; color: #FAF6EE; border: 1.5px solid var(--accent); }
    .reception-card h2 { font-size: 30px; color: ${p.accent}; margin: 8px 0 12px; }
    .reception-card p { font-size: 13px; opacity: 0.9; margin: 5px 0; }
    .venue-card { border-radius: 22px; padding: 26px 20px; background: var(--surface); border: 1px solid ${p.accent}66; text-align: center; }
    .venue-actions { display: flex; gap: 10px; justify-content: center; margin-top: 18px; flex-wrap: wrap; }
    footer { text-align: center; padding: 36px 22px 54px; }
    .closing { font-size: 20px; color: var(--primary); margin: 12px 0 8px; }
    .families { font-size: 13px; color: var(--muted); }
    .studio-credit { margin-top: 24px; font-size: 11px; color: var(--muted); opacity: 0.75; }
  </style>
</head>
<body>
  <div class="phone-wrap">
    <div class="top-bar">
      <button id="langToggle" class="ctrl-btn" type="button">${altLangLabel}</button>
      ${
        couple.musicMode === 'youtube'
          ? `<a class="ctrl-btn" href="${escapeHtml(couple.youtubeLink)}" target="_blank" rel="noopener">♪ ${isMuslim ? 'Our Melody' : 'Our Song'}</a>`
          : `<button id="audioBtn" class="ctrl-btn" type="button">♪ Music On</button>`
      }
    </div>
    ${
      hasCustomMp3
        ? `<audio id="bgAudio" loop preload="auto" src="${escapeHtml(couple.customAudioUrl.trim())}"></audio>`
        : ''
    }

    <div id="cover" role="button" tabindex="0" aria-label="Open Invitation">
      ${isPartingGate ? '<div class="gate-left"></div><div class="gate-right"></div>' : ''}
      <div class="cover-arch" id="openTrigger">
        ${emblemSvg}
        <div class="guest-banner" id="coverGuest">
          <span data-i18n="warmInvitePrefix">${escapeHtml(copyEn.warmInvitePrefix)}</span>
          <strong class="guest-name-slot"></strong>
        </div>
        <h1 class="cover-title serif">${escapeHtml(theme.coverHeading)}</h1>
        <p class="cover-sub">${escapeHtml(theme.coverSubheading)}</p>
        <span class="tap-cta">${escapeHtml(theme.openingActionLabel)}</span>
      </div>
    </div>

    <div class="petals" id="petals" aria-hidden="true"></div>

    <section class="hero">
      <div class="hero-arch">
        ${emblemSvg}
        <p class="mantra ${isMuslim ? 'arabic' : ''}" data-i18n="bismillahOrMantra">${escapeHtml(copyEn.bismillahOrMantra)}</p>
        <div class="guest-banner" id="heroGuest">
          <span data-i18n="warmInvitePrefix">${escapeHtml(copyEn.warmInvitePrefix)}</span>
          <strong class="guest-name-slot"></strong>
        </div>
        <p class="kicker" data-i18n="togetherWith">${escapeHtml(copyEn.togetherWith)}</p>
        <h2 class="couple-name serif">${escapeHtml(couple.groomName)}</h2>
        <p class="parent-line"><span data-i18n="sonOf">${escapeHtml(copyEn.sonOf)}</span> ${escapeHtml(couple.groomParents)}</p>
        <div class="amp serif">&amp;</div>
        <h2 class="couple-name serif">${escapeHtml(couple.brideName)}</h2>
        <p class="parent-line"><span data-i18n="daughterOf">${escapeHtml(copyEn.daughterOf)}</span> ${escapeHtml(couple.brideParents)}</p>
        <p class="invite-line" data-i18n="inviteLine">${escapeHtml(copyEn.inviteLine)}</p>
        <p class="scroll-cue" data-i18n="scrollHint">↓ ${escapeHtml(copyEn.scrollHint)}</p>
      </div>
    </section>

    <section>
      <div class="section-head">
        <p class="kicker" data-i18n="saveTheDate">${escapeHtml(copyEn.saveTheDate)}</p>
        <h2 class="serif">${escapeHtml(theme.revealTitle)}</h2>
      </div>
      ${revealSectionBody}
    </section>

    <section>
      <div class="section-head">
        <p class="kicker" data-i18n="festivitiesKicker">${escapeHtml(copyEn.festivitiesKicker)}</p>
        <h2 class="serif" data-i18n="festivitiesTitle">${escapeHtml(copyEn.festivitiesTitle)}</h2>
      </div>
      <div class="h-scroll">${functionsHtml}</div>
    </section>

    ${dressCodeHtml}

    <section>
      <div class="section-head">
        <p class="kicker" data-i18n="storyKicker">${escapeHtml(copyEn.storyKicker)}</p>
        <h2 class="serif" data-i18n="storyTitle">${escapeHtml(copyEn.storyTitle)}</h2>
      </div>
      <div class="h-scroll">${storyHtml}</div>
    </section>

    <section>
      <div class="reception-card">
        <p class="kicker" style="color:rgba(255,255,255,0.72);" data-i18n="receptionKicker">${escapeHtml(copyEn.receptionKicker)}</p>
        <h2 class="serif">${escapeHtml(couple.receptionTitle)}</h2>
        <p><strong>${escapeHtml(couple.receptionDate)}</strong></p>
        <p>${escapeHtml(couple.receptionTime)}</p>
        <p>${escapeHtml(couple.receptionPlace)}</p>
        <p style="margin-top:12px;font-size:12px;letter-spacing:0.08em;color:${p.accent};">${escapeHtml(couple.receptionDressCode)}</p>
      </div>
    </section>

    <section>
      <div class="section-head">
        <p class="kicker" data-i18n="locationKicker">${escapeHtml(copyEn.locationKicker)}</p>
        <h2 class="serif" data-i18n="locationTitle">${escapeHtml(copyEn.locationTitle)}</h2>
      </div>
      <div class="venue-card">
        <h3 class="serif" style="font-size:22px;color:var(--primary);">${escapeHtml(couple.venueName)}</h3>
        <p style="font-size:13px;color:var(--muted);margin-top:6px;">${escapeHtml(couple.venueAddress)}</p>
        <div class="venue-actions">
          <a class="btn-solid" href="${escapeHtml(couple.mapsLink)}" target="_blank" rel="noopener" data-i18n="getDirections">${escapeHtml(copyEn.getDirections)}</a>
          <button type="button" class="btn-outline" style="margin-top:0;" id="copyAddrBtn" data-i18n="copyAddress">${escapeHtml(copyEn.copyAddress)}</button>
        </div>
      </div>
    </section>

    ${travelHtml}
    ${rsvpHtml}

    <footer>
      ${emblemSvg}
      <p class="closing serif" data-i18n="closingLine">${escapeHtml(copyEn.closingLine)}</p>
      <p class="families">${escapeHtml(couple.closingFamily)}</p>
      ${creditHtml}
    </footer>
  </div>

  <script>
    (function(){
      var params = new URLSearchParams(window.location.search);
      var guest = params.get('guest');
      if (guest && guest.trim()) {
        document.querySelectorAll('.guest-banner').forEach(function(el){ el.style.display = 'block'; });
        document.querySelectorAll('.guest-name-slot').forEach(function(el){ el.textContent = guest.trim(); });
        var rsvpInput = document.getElementById('rsvpName');
        if (rsvpInput) rsvpInput.value = guest.trim();
      }

      var dict = { en: ${JSON.stringify(copyEn)}, ${altLangCode}: ${JSON.stringify(copyAlt)} };
      var curLang = 'en';
      var langBtn = document.getElementById('langToggle');
      langBtn.addEventListener('click', function(){
        curLang = curLang === 'en' ? '${altLangCode}' : 'en';
        langBtn.textContent = curLang === 'en' ? '${altLangLabel}' : 'English';
        var d = dict[curLang];
        document.querySelectorAll('[data-i18n]').forEach(function(el){
          var k = el.getAttribute('data-i18n');
          if (d[k]) el.textContent = k === 'scrollHint' ? '↓ ' + d[k] : d[k];
        });
      });

      // Multi-variant Audio Engine with Mood DSP
      var audioBtn = document.getElementById('audioBtn');
      var bgAudio = document.getElementById('bgAudio');
      var audioPlaying = false;
      var synthCtx = null, synthTimer = null, synthDrone = null, synthStep = 0;
      var trackCfg = ${JSON.stringify({
        droneHz: track.droneHz,
        notesHz: track.notesHz,
        tempoMs: Math.round(track.tempoMs * mood.tempoMultiplier),
        waveType: couple.audioMood === 'acoustic' ? 'triangle' : track.waveType,
        reverbWet: mood.reverbWet,
        filterHz: mood.filterHz,
        pitchScale: couple.audioMood === 'slowed-reverb' ? 0.94 : 1.0,
        playbackRate: mood.playbackRate,
      })};

      function startAudio(){
        if (audioPlaying) return;
        if (bgAudio) {
          bgAudio.volume = 0.01;
          bgAudio.playbackRate = trackCfg.playbackRate;
          var pr = bgAudio.play();
          if (pr && pr.catch) pr.catch(function(){});
          var v = 0.01;
          var fi = setInterval(function(){
            v = Math.min(0.6, v + 0.04);
            bgAudio.volume = v;
            if (v >= 0.6) clearInterval(fi);
          }, 120);
          audioPlaying = true;
        } else if (audioBtn) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          synthCtx = new AC();
          var master = synthCtx.createGain();
          master.gain.setValueAtTime(0.0001, synthCtx.currentTime);
          master.gain.exponentialRampToValueAtTime(0.22, synthCtx.currentTime + 1.6);
          master.connect(synthCtx.destination);
          var convolver = synthCtx.createConvolver();
          var len = Math.floor(synthCtx.sampleRate * 2.4);
          var buf = synthCtx.createBuffer(2, len, synthCtx.sampleRate);
          for (var ch = 0; ch < 2; ch++) {
            var data = buf.getChannelData(ch);
            for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4) * 0.4;
          }
          convolver.buffer = buf;
          var wet = synthCtx.createGain();
          wet.gain.value = trackCfg.reverbWet;
          convolver.connect(wet); wet.connect(master);

          synthDrone = synthCtx.createOscillator();
          var dg = synthCtx.createGain();
          synthDrone.type = 'sine';
          synthDrone.frequency.value = trackCfg.droneHz * trackCfg.pitchScale;
          dg.gain.value = 0.14;
          synthDrone.connect(dg); dg.connect(master); synthDrone.start();

          function playStep(){
            if (!synthCtx) return;
            var now = synthCtx.currentTime;
            var o = synthCtx.createOscillator();
            var f = synthCtx.createBiquadFilter();
            var g = synthCtx.createGain();
            o.type = trackCfg.waveType;
            o.frequency.setValueAtTime(trackCfg.notesHz[synthStep % trackCfg.notesHz.length] * trackCfg.pitchScale, now);
            synthStep++;
            f.type = 'lowpass';
            f.frequency.setValueAtTime(trackCfg.filterHz, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.2, now + 0.08);
            g.gain.exponentialRampToValueAtTime(0.0008, now + 1.7);
            o.connect(f); f.connect(g); g.connect(master); g.connect(convolver);
            o.start(now); o.stop(now + 1.85);
          }
          playStep();
          synthTimer = setInterval(playStep, trackCfg.tempoMs);
          audioPlaying = true;
        }
        if (audioBtn) audioBtn.textContent = audioPlaying ? '♪ Music On' : '♪ Music Off';
      }
      function stopAudio(){
        audioPlaying = false;
        if (bgAudio) bgAudio.pause();
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (synthDrone) { try { synthDrone.stop(); } catch(e){} synthDrone = null; }
        if (synthCtx) { synthCtx.close().catch(function(){}); synthCtx = null; }
        if (audioBtn) audioBtn.textContent = '♪ Music Off';
      }
      if (audioBtn) audioBtn.addEventListener('click', function(){ if (audioPlaying) stopAudio(); else startAudio(); });

      // Cover Open + Petals
      var cover = document.getElementById('cover');
      var petalsWrap = document.getElementById('petals');
      var colors = ${JSON.stringify(p.petalColors)};
      function spawnPetals(){
        petalsWrap.innerHTML = '';
        for (var i = 0; i < 16; i++) {
          var s = document.createElement('span');
          s.className = 'petal';
          s.style.left = (Math.random() * 100) + '%';
          s.style.background = colors[i % colors.length];
          s.style.setProperty('--d', (6 + Math.random() * 5).toFixed(1) + 's');
          s.style.setProperty('--dl', (Math.random() * 4).toFixed(1) + 's');
          petalsWrap.appendChild(s);
        }
      }
      document.getElementById('openTrigger').addEventListener('click', function(){
        cover.classList.add('opened');
        spawnPetals();
        startAudio();
      });

      // Reveal Logic (Heart Scratch / Pull Scroll / Tap)
      var revealBox = document.getElementById('revealBox');
      var heartCanvas = document.getElementById('heartCanvas');
      var tasselHandle = document.getElementById('tasselHandle');
      if (heartCanvas) {
        var ctx = heartCanvas.getContext('2d');
        var cw = heartCanvas.width, ch = heartCanvas.height, scratching = false, strokes = 0;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cw/2, ch*0.88);
        ctx.bezierCurveTo(cw*0.02, ch*0.62, cw*0.02, ch*0.16, cw/2, ch*0.28);
        ctx.bezierCurveTo(cw*0.98, ch*0.16, cw*0.98, ch*0.62, cw/2, ch*0.88);
        ctx.closePath();
        ctx.clip();
        var gr = ctx.createLinearGradient(0,0,cw,ch);
        gr.addColorStop(0, '${p.primary}'); gr.addColorStop(0.5, '${p.accent}'); gr.addColorStop(1, '${p.primary}');
        ctx.fillStyle = gr; ctx.fillRect(0,0,cw,ch);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SCRATCH HERE', cw/2, ch*0.52);
        ctx.restore();
        function finishHeart(){
          heartCanvas.style.display = 'none';
          var ib = document.getElementById('instantScratchBtn'); if (ib) ib.style.display = 'none';
          revealBox.classList.add('is-open');
        }
        function doScratch(ev){
          var rect = heartCanvas.getBoundingClientRect();
          var x = ((ev.clientX - rect.left) / rect.width) * cw;
          var y = ((ev.clientY - rect.top) / rect.height) * ch;
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI*2); ctx.fill();
          strokes++; if (strokes > 28) finishHeart();
        }
        heartCanvas.addEventListener('pointerdown', function(e){ scratching = true; doScratch(e); });
        heartCanvas.addEventListener('pointermove', function(e){ if (scratching) doScratch(e); });
        window.addEventListener('pointerup', function(){ scratching = false; });
        var ib = document.getElementById('instantScratchBtn');
        if (ib) ib.addEventListener('click', finishHeart);
      } else if (tasselHandle) {
        var startY = 0, dragging = false;
        tasselHandle.addEventListener('pointerdown', function(e){ dragging = true; startY = e.clientY; });
        window.addEventListener('pointermove', function(e){
          if (!dragging) return;
          if (e.clientY - startY > 40) { dragging = false; revealBox.classList.add('is-open'); }
        });
        window.addEventListener('pointerup', function(){ dragging = false; });
        tasselHandle.addEventListener('click', function(){ revealBox.classList.add('is-open'); });
      } else if (revealBox) {
        revealBox.addEventListener('click', function(){ revealBox.classList.add('is-open'); });
      }

      // Countdown
      var targetTs = new Date('${couple.ceremonyDate}T18:00:00').getTime();
      function tick(){
        var diff = Math.max(0, targetTs - Date.now());
        var d = Math.floor(diff / 86400000);
        var h = Math.floor((diff % 86400000) / 3600000);
        var m = Math.floor((diff % 3600000) / 60000);
        var s = Math.floor((diff % 60000) / 1000);
        var elD = document.getElementById('cd-d');
        if (elD) {
          elD.textContent = String(d).padStart(2, '0');
          document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
          document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
          document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
        }
      }
      tick(); setInterval(tick, 1000);

      // Calendar (.ics)
      var icsBtn = document.getElementById('icsBtn');
      if (icsBtn) {
        icsBtn.addEventListener('click', function(e){
          e.stopPropagation();
          var cleanDate = '${couple.ceremonyDate}'.replace(/-/g, '');
          var ics = [
            'BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT',
            'DTSTART:' + cleanDate + 'T130000Z','DTEND:' + cleanDate + 'T180000Z',
            'SUMMARY:${escapeHtml(couple.groomName)} & ${escapeHtml(couple.brideName)} — ${escapeHtml(theme.coverHeading)}',
            'LOCATION:${escapeHtml(couple.venueName)}, ${escapeHtml(couple.venueAddress)}',
            'END:VEVENT','END:VCALENDAR'
          ].join('\\r\\n');
          var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
          a.download = '${couple.groomName.toLowerCase().replace(/[^a-z0-9]/g, '')}-${couple.brideName.toLowerCase().replace(/[^a-z0-9]/g, '')}-invite.ics';
          a.click();
        });
      }

      // Copy Address & Hotel Code
      var copyBtn = document.getElementById('copyAddrBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function(){
          var addr = ${JSON.stringify(`${couple.venueName}, ${couple.venueAddress}`)};
          if (navigator.clipboard) navigator.clipboard.writeText(addr);
          copyBtn.textContent = dict[curLang].copiedLabel;
          setTimeout(function(){ copyBtn.textContent = dict[curLang].copyAddress; }, 2200);
        });
      }
      var codeBtn = document.getElementById('copyCodeBtn');
      if (codeBtn) {
        codeBtn.addEventListener('click', function(){
          if (navigator.clipboard) navigator.clipboard.writeText(${JSON.stringify(couple.hotelBookingCode)});
          var orig = codeBtn.textContent;
          codeBtn.textContent = 'Code Copied!';
          setTimeout(function(){ codeBtn.textContent = orig; }, 2000);
        });
      }

      // Built-in RSVP Form + WhatsApp Delivery + Blessings Wall
      var rsvpForm = document.getElementById('rsvpForm');
      if (rsvpForm) {
        rsvpForm.addEventListener('submit', function(e){
          e.preventDefault();
          var gName = document.getElementById('rsvpName').value.trim();
          var att = document.getElementById('rsvpAttending').value;
          var cnt = document.getElementById('rsvpGuests').value;
          var msg = document.getElementById('rsvpMsg').value.trim();
          if (!gName) return;
          rsvpForm.style.display = 'none';
          document.getElementById('rsvpDone').style.display = 'block';
          var waText = 'RSVP for ${escapeHtml(couple.groomName)} & ${escapeHtml(couple.brideName)}\\nGuest: ' + gName + '\\nStatus: ' + (att === 'yes' ? 'Attending (' + cnt + ' guests)' : 'Sending wishes') + (msg ? '\\nBlessing: "' + msg + '"' : '');
          var waHref = 'https://wa.me/${whatsappHostDigits}?text=' + encodeURIComponent(waText);
          document.getElementById('waRsvpBtn').setAttribute('href', waHref);
          var wall = document.getElementById('blessingsWall');
          if (wall && msg) {
            var item = document.createElement('div');
            item.className = 'blessing-item';
            var pEl = document.createElement('p'); pEl.textContent = '"' + msg + '"';
            var sEl = document.createElement('small'); sEl.textContent = '— ' + gName;
            item.appendChild(pEl); item.appendChild(sEl);
            wall.prepend(item);
          }
        });
      }
    })();
  </script>
</body>
</html>`;
}
