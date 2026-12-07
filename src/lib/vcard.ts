import { DEFAULT_LANG, localize } from "./i18n";
import type { ProfileBundle } from "./types";

// vCard 3.0 — the version iOS and Android contacts both import reliably.

function esc(v: string): string {
  return v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Thai mobile 08x... -> +668x... so the number dials from abroad too. */
export function toE164(mobile: string): string {
  const d = mobile.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  if (d.startsWith("0")) return `+66${d.slice(1)}`;
  return d;
}

/** Contact file in English; a field the profile has no English for falls back to another language. */
export function buildVCard({ profile: p, socials }: ProfileBundle, siteUrl: string): string {
  const t = localize(p, DEFAULT_LANG);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N;CHARSET=UTF-8:${esc(t.lastName)};${esc(t.firstName)};;;`,
    `FN;CHARSET=UTF-8:${esc(t.name)}`,
  ];
  if (p.nickname) lines.push(`NICKNAME;CHARSET=UTF-8:${esc(p.nickname)}`);
  if (t.company) lines.push(`ORG;CHARSET=UTF-8:${esc(t.company)}`);
  if (t.title) lines.push(`TITLE;CHARSET=UTF-8:${esc(t.title)}`);
  if (p.mobile) lines.push(`TEL;TYPE=CELL:${toE164(p.mobile)}`);
  if (p.email_1) lines.push(`EMAIL;TYPE=INTERNET,PREF:${p.email_1}`);
  if (p.email_2) lines.push(`EMAIL;TYPE=INTERNET,WORK:${p.email_2}`);
  // extra entries carry their label as an Apple-style item group, which iOS and Android both show
  let item = 0;
  for (const x of p.phones ?? []) {
    if (!x.label) { lines.push(`TEL;TYPE=VOICE:${toE164(x.value)}`); continue; }
    item++;
    lines.push(`item${item}.TEL:${toE164(x.value)}`, `item${item}.X-ABLabel;CHARSET=UTF-8:${esc(x.label)}`);
  }
  for (const x of p.emails ?? []) {
    if (!x.label) { lines.push(`EMAIL;TYPE=INTERNET:${x.value}`); continue; }
    item++;
    lines.push(`item${item}.EMAIL;TYPE=INTERNET:${x.value}`, `item${item}.X-ABLabel;CHARSET=UTF-8:${esc(x.label)}`);
  }
  if (p.website) lines.push(`URL:${p.website}`);
  lines.push(`URL;TYPE=vcard:${siteUrl}/${p.slug}/`);
  for (const s of socials) lines.push(`X-SOCIALPROFILE;TYPE=${s.kind}:${s.url}`);
  if (t.bio) lines.push(`NOTE;CHARSET=UTF-8:${esc(t.bio)}`);
  if (p.avatar_url?.startsWith("http")) lines.push(`PHOTO;VALUE=URI:${p.avatar_url}`);
  lines.push(`REV:${p.updated_at}`, "END:VCARD");
  return lines.join("\r\n") + "\r\n";
}
