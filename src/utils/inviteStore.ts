import {
  CoupleDetails,
  GuestRsvpEntry,
  PublishedInviteRecord,
  StudioBrand,
} from '../types';

const INVITES_KEY = 'noor_vivaah_published_invites_v2';
const RSVPS_KEY = 'noor_vivaah_guest_rsvps_v2';

export function slugifyCouple(groom: string, bride: string): string {
  const raw = `${groom}-and-${bride}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return raw || 'royal-wedding';
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function loadPublishedInvites(): PublishedInviteRecord[] {
  try {
    const raw = localStorage.getItem(INVITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePublishedInvites(records: PublishedInviteRecord[]) {
  try {
    localStorage.setItem(INVITES_KEY, JSON.stringify(records));
  } catch {
    // storage quota fallback
  }
}

export function getPublishedInviteBySlug(slug: string): PublishedInviteRecord | null {
  const clean = sanitizeSlug(slug);
  return loadPublishedInvites().find((r) => r.slug === clean) || null;
}

export function publishInviteLocally(
  slug: string,
  themeId: string,
  couple: CoupleDetails,
  brand: StudioBrand
): PublishedInviteRecord {
  const clean = sanitizeSlug(slug) || slugifyCouple(couple.groomName, couple.brideName);
  const all = loadPublishedInvites();
  const existing = all.find((r) => r.slug === clean);
  const now = new Date().toISOString();

  // Avoid storing giant blob URLs in localStorage
  const safeCouple: CoupleDetails = {
    ...couple,
    customAudioUrl: couple.customAudioUrl.startsWith('blob:') ? '' : couple.customAudioUrl,
  };

  const record: PublishedInviteRecord = {
    slug: clean,
    themeId,
    couple: safeCouple,
    brand,
    viewCount: existing ? existing.viewCount : 1,
    publishedAt: existing ? existing.publishedAt : now,
    updatedAt: now,
  };

  const next = [record, ...all.filter((r) => r.slug !== clean)].slice(0, 40);
  savePublishedInvites(next);
  return record;
}

export function incrementInviteView(slug: string): number {
  const clean = sanitizeSlug(slug);
  const all = loadPublishedInvites();
  let updatedCount = 1;
  const next = all.map((r) => {
    if (r.slug === clean) {
      updatedCount = (r.viewCount || 0) + 1;
      return { ...r, viewCount: updatedCount };
    }
    return r;
  });
  savePublishedInvites(next);
  return updatedCount;
}

export function deletePublishedInvite(slug: string) {
  const clean = sanitizeSlug(slug);
  savePublishedInvites(loadPublishedInvites().filter((r) => r.slug !== clean));
}

// ==================== PORTABLE URL-HASH SHAREABLE PAYLOAD ====================
// Encodes compact invite config into URL hash (#inv=...) so links work even on another device!
export interface PortableInvitePayload {
  v: 2;
  slug: string;
  themeId: string;
  couple: CoupleDetails;
  brand: StudioBrand;
}

export function encodePortableInviteUrl(
  slug: string,
  themeId: string,
  couple: CoupleDetails,
  brand: StudioBrand,
  guestName?: string
): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const cleanSlug = sanitizeSlug(slug) || slugifyCouple(couple.groomName, couple.brideName);

  // Strip local data: or blob: URLs to keep URL compact and portable
  const compactCouple: CoupleDetails = {
    ...couple,
    customAudioUrl: couple.customAudioUrl.startsWith('blob:') ? '' : couple.customAudioUrl,
    storyPhotos: couple.storyPhotos.map((ph) => ({
      ...ph,
      url: ph.url.startsWith('data:') ? '' : ph.url,
    })),
  };

  const payload: PortableInvitePayload = {
    v: 2,
    slug: cleanSlug,
    themeId,
    couple: compactCouple,
    brand,
  };

  const params = new URLSearchParams();
  params.set('invite', cleanSlug);
  if (guestName && guestName.trim()) {
    params.set('guest', guestName.trim());
  }

  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${base}?${params.toString()}#inv=${encoded}`;
  } catch {
    return `${base}?${params.toString()}`;
  }
}

export function decodePortableInviteFromHash(): PortableInvitePayload | null {
  try {
    const hash = window.location.hash || '';
    const match = hash.match(/inv=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    let b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as PortableInvitePayload;
    if (parsed && parsed.themeId && parsed.couple) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

// ==================== GUEST RSVP & BLESSINGS STORE ====================

export function loadAllRsvps(): GuestRsvpEntry[] {
  try {
    const raw = localStorage.getItem(RSVPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadRsvpsForSlug(slug: string): GuestRsvpEntry[] {
  const clean = sanitizeSlug(slug);
  return loadAllRsvps().filter((entry) => entry.inviteSlug === clean);
}

export function addGuestRsvp(
  entry: Omit<GuestRsvpEntry, 'id' | 'createdAt'>
): GuestRsvpEntry {
  const cleanSlug = sanitizeSlug(entry.inviteSlug) || 'studio-preview';
  const record: GuestRsvpEntry = {
    ...entry,
    inviteSlug: cleanSlug,
    guestName: entry.guestName.trim().slice(0, 80),
    contactInfo: entry.contactInfo.trim().slice(0, 100),
    message: entry.message.trim().slice(0, 360),
    guestCount: Math.max(1, Math.min(15, Math.round(entry.guestCount || 1))),
    id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const all = loadAllRsvps();
  try {
    localStorage.setItem(RSVPS_KEY, JSON.stringify([record, ...all].slice(0, 400)));
  } catch {
    // ignore storage limits
  }
  return record;
}

export function deleteGuestRsvp(id: string) {
  const next = loadAllRsvps().filter((item) => item.id !== id);
  try {
    localStorage.setItem(RSVPS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function buildWhatsappRsvpLink(
  hostPhone: string,
  coupleNames: string,
  rsvp: Pick<GuestRsvpEntry, 'guestName' | 'attending' | 'guestCount' | 'message'>
): string {
  const digits = hostPhone.replace(/[^\d]/g, '');
  const statusLine =
    rsvp.attending === 'yes'
      ? `Joyfully Attending (${rsvp.guestCount} guest${rsvp.guestCount > 1 ? 's' : ''})`
      : 'Sending warm wishes from afar';
  const lines = [
    `RSVP for ${coupleNames}`,
    `Guest: ${rsvp.guestName}`,
    `Response: ${statusLine}`,
    rsvp.message ? `Blessing: "${rsvp.message}"` : '',
  ].filter(Boolean);
  const text = encodeURIComponent(lines.join('\n'));
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function exportRsvpsToCsv(entries: GuestRsvpEntry[], filenamePrefix = 'wedding-rsvps') {
  const headers = ['Guest Name', 'Status', 'Guests Count', 'Contact', 'Blessing / Message', 'Submitted At', 'Invite Slug'];
  const esc = (val: string | number) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = [
    headers.join(','),
    ...entries.map((e) =>
      [
        esc(e.guestName),
        esc(e.attending === 'yes' ? 'Attending' : 'Declined'),
        esc(e.guestCount),
        esc(e.contactInfo),
        esc(e.message),
        esc(new Date(e.createdAt).toLocaleString()),
        esc(e.inviteSlug),
      ].join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
