"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { BANNERS, BANNER_STRIPES, DEFAULT_BANNER, bannerBackground } from "@/lib/banners";
import { EXTRA_LANGS, LANG_NAMES, type ExtraLang } from "@/lib/i18n";
import { getBrowserSupabase, supabaseConfigured } from "@/lib/supabase";
import { cleanItems } from "@/lib/contacts";
import { SOCIAL_KINDS, type ContactItem, type Cta, type I18nText, type Profile, type Social } from "@/lib/types";

type Draft = Omit<Profile, "id" | "user_id" | "updated_at"> & { id?: string };
type SocialDraft = Omit<Social, "id" | "profile_id"> & { id?: string };
type CtaDraft = Omit<Cta, "id" | "profile_id"> & { id?: string };

const EMPTY: Draft = {
  slug: "",
  first_name_th: "",
  last_name_th: "",
  first_name_en: "",
  last_name_en: "",
  nickname: "",
  title_th: "",
  title_en: "",
  company: "",
  company_en: "",
  tagline: "",
  bio: "",
  bio_en: "",
  mobile: "",
  email_1: "",
  email_2: "",
  phones: [],
  emails: [],
  website: "",
  location: "",
  avatar_url: "",
  banner_url: "",
  banner_style: DEFAULT_BANNER,
  i18n: {},
  tags: [],
  published: false,
  show_vcard: true,
  show_lang_toggle: true,
};

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,31}$/;

// Dashboard UI language. English by default; the choice is remembered in this browser.
type UiLang = "en" | "th";
const UI_LANG_KEY = "vcard.dashboardLang";

const UI = {
  en: {
    noSupabase: "Supabase is not configured",
    loading: "Loading…",
    eyebrow: "Dashboard",
    heading: "My card",
    viewCard: "View card",
    signOut: "Sign out",
    gLink: "Link & publishing",
    cardLink: "Card link",
    cardLinkHint: "a-z, 0-9 and - only",
    publish: "Publish card",
    showVcard: "Show the save-contact (vCard) button",
    showLang: "Show the language switch (only languages with a name filled in)",
    gAvatar: "Profile photo",
    gBanner: "Header background",
    bannerColors: "Background colour",
    bannerUpload: "Or upload your own image",
    bannerHint: "JPG / PNG / WebP up to 2 MB, 1600 × 600 px recommended",
    bannerRemove: "Remove image, use a colour",
    gName: "Name & title",
    nameNote: "English is the default language of the profile page and the .vcf file. Other languages appear as a language switch once a name is filled in.",
    firstEn: "First name (English · default)",
    lastEn: "Last name (English)",
    titleEn: "Title (English)",
    companyEn: "Company (English)",
    firstTh: "First name (Thai)",
    lastTh: "Last name (Thai)",
    titleTh: "Title (Thai)",
    companyTh: "Company (Thai)",
    nickname: "Nickname",
    location: "Location",
    tagline: "Tagline (used as the meta description)",
    tags: "Expertise (comma separated)",
    aboutEn: "About (English)",
    aboutTh: "About (Thai)",
    gLangs: "More languages (中文 · 日本語 · 한국어)",
    langsNote: "Optional. A language without a name is not shown on the card; these three languages show the family name first.",
    first: "First name",
    last: "Last name",
    title: "Title",
    company: "Company",
    about: "About",
    gContact: "Contact details",
    mobile: "Mobile",
    website: "Website",
    email1: "Primary email",
    email2: "Alt. email",
    morePhones: "More phone numbers",
    moreEmails: "More email addresses",
    addPhone: "+ Add phone",
    addEmail: "+ Add email",
    labelPh: "Label (e.g. Office)",
    phonePh: "+66 2 000 0000",
    emailPh: "name@example.com",
    gSocial: "Social media",
    addChannel: "+ Add channel",
    gCta: "Call-to-action buttons",
    ctaLabel: "Button text",
    addCta: "+ Add button",
    save: "Save",
    saving: "Saving…",
    up: "Move up",
    down: "Move down",
    remove: "Remove",
    errFileSize: "Images must be 2 MB or smaller",
    errSlug: "The link must be 2-32 characters of a-z, 0-9 or -",
    errSlugTaken: (slug: string) => `vcard.in.th/${slug} is already taken. Try another link.`,
    okPublished: (slug: string) => `Saved. vcard.in.th/${slug} will update within a few minutes.`,
    okDraft: "Saved (not published yet: turn on “Publish card” when you are ready)",
  },
  th: {
    noSupabase: "ยังไม่ได้ตั้งค่า Supabase",
    loading: "กำลังโหลด…",
    eyebrow: "แดชบอร์ด",
    heading: "การ์ดของฉัน",
    viewCard: "ดูการ์ด",
    signOut: "ออกจากระบบ",
    gLink: "ลิงก์และการเผยแพร่",
    cardLink: "ลิงก์การ์ด",
    cardLinkHint: "a-z, 0-9, - เท่านั้น",
    publish: "เผยแพร่การ์ด",
    showVcard: "แสดงปุ่มบันทึกรายชื่อ (vCard)",
    showLang: "แสดงปุ่มสลับภาษา (แสดงเฉพาะภาษาที่กรอกชื่อไว้)",
    gAvatar: "รูปโปรไฟล์",
    gBanner: "พื้นหลังส่วนหัว",
    bannerColors: "สีพื้นหลัง",
    bannerUpload: "หรืออัปโหลดรูปของคุณเอง",
    bannerHint: "JPG / PNG / WebP ไม่เกิน 2 MB แนะนำ 1600 × 600 px",
    bannerRemove: "ลบรูป กลับไปใช้สีพื้นหลัง",
    gName: "ชื่อและตำแหน่ง",
    nameNote: "ภาษาอังกฤษเป็นภาษาเริ่มต้นของหน้าโปรไฟล์และไฟล์ .vcf ภาษาอื่นจะแสดงเป็นปุ่มสลับภาษาเมื่อกรอกชื่อในภาษานั้น",
    firstEn: "First name (English · ภาษาเริ่มต้น)",
    lastEn: "Last name (English)",
    titleEn: "Title (English)",
    companyEn: "Company (English)",
    firstTh: "ชื่อ (ไทย)",
    lastTh: "นามสกุล (ไทย)",
    titleTh: "ตำแหน่ง (ไทย)",
    companyTh: "บริษัท (ไทย)",
    nickname: "ชื่อเล่น",
    location: "พื้นที่",
    tagline: "Tagline (ใช้เป็น meta description)",
    tags: "ความเชี่ยวชาญ (คั่นด้วย ,)",
    aboutEn: "About (English)",
    aboutTh: "เกี่ยวกับฉัน (ไทย)",
    gLangs: "ภาษาเพิ่มเติม (中文 · 日本語 · 한국어)",
    langsNote: "ไม่บังคับ เว้นว่างได้ ภาษาที่ไม่ได้กรอกชื่อจะไม่แสดงบนการ์ด และการ์ดจะเรียงนามสกุลก่อนชื่อตามธรรมเนียมของสามภาษานี้",
    first: "ชื่อ",
    last: "นามสกุล",
    title: "ตำแหน่ง",
    company: "บริษัท",
    about: "เกี่ยวกับฉัน",
    gContact: "ข้อมูลติดต่อ",
    mobile: "มือถือ",
    website: "เว็บไซต์",
    email1: "อีเมลหลัก",
    email2: "อีเมลสำรอง",
    morePhones: "เบอร์โทรเพิ่มเติม",
    moreEmails: "อีเมลเพิ่มเติม",
    addPhone: "+ เพิ่มเบอร์โทร",
    addEmail: "+ เพิ่มอีเมล",
    labelPh: "ชื่อเรียก (เช่น ออฟฟิศ)",
    phonePh: "02 000 0000",
    emailPh: "name@example.com",
    gSocial: "โซเชียลมีเดีย",
    addChannel: "+ เพิ่มช่องทาง",
    gCta: "ปุ่ม Call-to-Action",
    ctaLabel: "ข้อความบนปุ่ม",
    addCta: "+ เพิ่มปุ่ม",
    save: "บันทึก",
    saving: "กำลังบันทึก…",
    up: "ขึ้น",
    down: "ลง",
    remove: "ลบ",
    errFileSize: "ไฟล์รูปต้องไม่เกิน 2 MB",
    errSlug: "ลิงก์ต้องเป็นตัวอักษร a-z, 0-9 หรือ - ยาว 2-32 ตัว",
    errSlugTaken: (slug: string) => `ลิงก์ /${slug} มีคนใช้แล้ว ลองชื่ออื่นนะคะ`,
    okPublished: (slug: string) => `บันทึกแล้ว การ์ดจะอัปเดตที่ vcard.in.th/${slug} ภายในไม่กี่นาที`,
    okDraft: "บันทึกแล้ว (ยังไม่เผยแพร่ เปิด “เผยแพร่การ์ด” เมื่อพร้อม)",
  },
};
type UiText = (typeof UI)["en"];

export default function DashboardPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [socials, setSocials] = useState<SocialDraft[]>([]);
  const [ctas, setCtas] = useState<CtaDraft[]>([]);
  const [tagsText, setTagsText] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [openLangs, setOpenLangs] = useState<ExtraLang[]>([]);
  const [ui, setUi] = useState<UiLang>("en");
  const t = UI[ui];
  const switchUi = (l: UiLang) => {
    setUi(l);
    localStorage.setItem(UI_LANG_KEY, l);
  };
  const toggleLang = (l: ExtraLang, open: boolean) =>
    setOpenLangs((cur) => (open ? [...new Set([...cur, l])] : cur.filter((x) => x !== l)));

  const load = useCallback(async (s: Session) => {
    const sb = getBrowserSupabase();
    const { data: p, error } = await sb.from("profiles").select("*").eq("user_id", s.user.id).maybeSingle();
    if (error) {
      setMsg({ kind: "err", text: error.message });
    } else if (p) {
      // rows saved before migration 0002 have neither column
      // rows saved before migration 0003 have no phones / emails
      setDraft({
        ...(p as Profile),
        i18n: p.i18n ?? {},
        banner_style: p.banner_style || DEFAULT_BANNER,
        phones: cleanItems(p.phones),
        emails: cleanItems(p.emails),
      });
      setOpenLangs(EXTRA_LANGS.filter((l) => p.i18n?.[l]?.first_name || p.i18n?.[l]?.last_name));
      setTagsText((p as Profile).tags.join(", "));
      const [so, ct] = await Promise.all([
        sb.from("socials").select("*").eq("profile_id", p.id).order("sort_order"),
        sb.from("ctas").select("*").eq("profile_id", p.id).order("sort_order"),
      ]);
      setSocials((so.data ?? []) as Social[]);
      setCtas((ct.data ?? []) as Cta[]);
    } else {
      setDraft({ ...EMPTY, email_1: s.user.email ?? "" });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = getBrowserSupabase();
    sb.auth.getSession().then(({ data }) => {
      // read after hydration so the prerendered HTML (English) matches the first render
      if (localStorage.getItem(UI_LANG_KEY) === "th") setUi("th");
      setSession(data.session);
      if (data.session) load(data.session);
      else window.location.replace("/login/");
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const setI18n = (lang: ExtraLang, k: keyof I18nText, v: string) =>
    setDraft((d) => ({ ...d, i18n: { ...d.i18n, [lang]: { ...d.i18n[lang], [k]: v } } }));

  const uploadImage = async (kind: "avatar" | "banner", file: File) => {
    if (!session) return;
    if (file.size > 2 * 1024 * 1024) {
      setMsg({ kind: "err", text: t.errFileSize });
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${session.user.id}/${kind}-${Date.now()}.${ext}`;
    const sb = getBrowserSupabase();
    const { error } = await sb.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
    if (error) {
      setMsg({ kind: "err", text: error.message });
      return;
    }
    set(kind === "avatar" ? "avatar_url" : "banner_url", sb.storage.from("avatars").getPublicUrl(path).data.publicUrl);
  };

  const save = async () => {
    if (!session) return;
    const slug = draft.slug.trim().toLowerCase();
    if (!SLUG_RE.test(slug)) {
      setMsg({ kind: "err", text: t.errSlug });
      return;
    }
    setSaving(true);
    setMsg(null);
    const sb = getBrowserSupabase();
    const tags = tagsText.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12);
    // keep only the languages and fields that were actually filled in
    const i18n: Profile["i18n"] = {};
    for (const l of EXTRA_LANGS) {
      const filled = Object.entries(draft.i18n[l] ?? {})
        .map(([k, v]) => [k, (v ?? "").trim()])
        .filter(([, v]) => v);
      if (filled.length) i18n[l] = Object.fromEntries(filled);
    }
    const row = {
      ...draft,
      slug,
      tags,
      i18n,
      phones: cleanItems(draft.phones),
      emails: cleanItems(draft.emails),
      user_id: session.user.id,
    };
    delete (row as Partial<Profile>).updated_at;

    const { data: saved, error } = await sb.from("profiles").upsert(row, { onConflict: "user_id" }).select().single();
    if (error) {
      setSaving(false);
      setMsg({
        kind: "err",
        text: error.code === "23505" ? t.errSlugTaken(slug) : error.message,
      });
      return;
    }
    const pid = (saved as Profile).id;

    // replace child rows: simplest correct approach for small lists
    const writeChildren = async (table: "socials" | "ctas", rows: (SocialDraft | CtaDraft)[]) => {
      const del = await sb.from(table).delete().eq("profile_id", pid);
      if (del.error) throw del.error;
      const clean = rows
        .filter((r) => r.url.trim())
        .map((r, i) => {
          const { id: _id, ...rest } = r;
          void _id;
          return { ...rest, profile_id: pid, sort_order: i + 1 };
        });
      if (clean.length) {
        const ins = await sb.from(table).insert(clean);
        if (ins.error) throw ins.error;
      }
    };
    try {
      await writeChildren("socials", socials);
      await writeChildren("ctas", ctas);
      const sp = saved as Profile;
      setDraft({ ...sp, phones: cleanItems(sp.phones), emails: cleanItems(sp.emails) });
      setMsg({ kind: "ok", text: draft.published ? t.okPublished(slug) : t.okDraft });
    } catch (e) {
      setMsg({ kind: "err", text: (e as Error).message });
    }
    setSaving(false);
  };

  const signOut = async () => {
    await getBrowserSupabase().auth.signOut();
    window.location.replace("/");
  };

  if (!supabaseConfigured) {
    return <Shell><p>{t.noSupabase}</p></Shell>;
  }
  if (loading || !session) {
    return <Shell><p className="text-muted">{t.loading}</p></Shell>;
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="text-2xl">{t.heading}</h1>
          <p className="text-[13px] text-muted">{session.user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex" role="group" aria-label="Language">
            {(["en", "th"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={ui === l}
                onClick={() => switchUi(l)}
                className={`border px-3 py-1.5 font-mono text-[12px] font-semibold first:rounded-l-[2px] last:rounded-r-[2px] last:border-l-0 ${ui === l ? "border-ink bg-ink text-paper" : "border-line-soft bg-white text-ink-3 hover:border-ink"}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {draft.id && draft.published && (
            <Link href={`/${draft.slug}/`} target="_blank" className="btn-ghost text-[14px]">
              {t.viewCard}
            </Link>
          )}
          <button type="button" onClick={signOut} className="btn-ghost text-[14px]">
            {t.signOut}
          </button>
        </div>
      </div>

      <Group title={t.gLink}>
        <Field label={t.cardLink} hint={t.cardLinkHint}>
          <div className="flex items-center">
            <span className="rounded-l-[2px] border border-r-0 border-line-soft bg-paper px-2 py-[0.55rem] font-mono text-[13px] text-muted">vcard.in.th/</span>
            <input className="field rounded-l-none font-mono" value={draft.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} placeholder="yourname" />
          </div>
        </Field>
        <Toggle label={t.publish} checked={draft.published} onChange={(v) => set("published", v)} />
        <Toggle label={t.showVcard} checked={draft.show_vcard} onChange={(v) => set("show_vcard", v)} />
        <Toggle label={t.showLang} checked={draft.show_lang_toggle} onChange={(v) => set("show_lang_toggle", v)} />
      </Group>

      <Group title={t.gAvatar}>
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {draft.avatar_url && <img src={draft.avatar_url} alt="" className="h-full w-full object-cover" />}
          </div>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && uploadImage("avatar", e.target.files[0])} className="text-[13px]" />
        </div>
      </Group>

      <Group title={t.gBanner}>
        <div
          className="relative h-24 w-full overflow-hidden rounded-[2px] border border-line-soft"
          style={
            draft.banner_url
              ? { backgroundImage: `url(${draft.banner_url})`, backgroundSize: "cover", backgroundPosition: "center" }
              : { background: bannerBackground(draft.banner_style) }
          }
        >
          {!draft.banner_url && <div className="absolute inset-0 opacity-20" style={{ backgroundImage: BANNER_STRIPES }} />}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="radiogroup" aria-label={t.bannerColors}>
          {BANNERS.map((b) => {
            const active = !draft.banner_url && draft.banner_style === b.key;
            return (
              <button
                key={b.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setDraft((d) => ({ ...d, banner_style: b.key, banner_url: "" }))}
                className={`flex flex-col gap-1 rounded-[2px] border p-1 text-[11px] font-semibold ${active ? "border-ink ring-2 ring-flame" : "border-line-soft hover:border-ink"}`}
              >
                <span className="block h-8 w-full rounded-[1px]" style={{ background: b.background }} />
                {b.label}
              </button>
            );
          })}
        </div>
        <Field label={t.bannerUpload} hint={t.bannerHint}>
          <div className="flex flex-wrap items-center gap-3">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && uploadImage("banner", e.target.files[0])} className="text-[13px]" />
            {draft.banner_url && (
              <button type="button" className="btn-ghost px-3 py-1.5 text-[13px]" onClick={() => set("banner_url", "")}>
                {t.bannerRemove}
              </button>
            )}
          </div>
        </Field>
      </Group>

      <Group title={t.gName}>
        <p className="text-[13px] text-muted">{t.nameNote}</p>
        <Two>
          <Text label={t.firstEn} v={draft.first_name_en} on={(v) => set("first_name_en", v)} />
          <Text label={t.lastEn} v={draft.last_name_en} on={(v) => set("last_name_en", v)} />
          <Text label={t.titleEn} v={draft.title_en} on={(v) => set("title_en", v)} />
          <Text label={t.companyEn} v={draft.company_en} on={(v) => set("company_en", v)} />
          <Text label={t.firstTh} v={draft.first_name_th} on={(v) => set("first_name_th", v)} />
          <Text label={t.lastTh} v={draft.last_name_th} on={(v) => set("last_name_th", v)} />
          <Text label={t.titleTh} v={draft.title_th} on={(v) => set("title_th", v)} />
          <Text label={t.companyTh} v={draft.company} on={(v) => set("company", v)} />
          <Text label={t.nickname} v={draft.nickname} on={(v) => set("nickname", v)} />
          <Text label={t.location} v={draft.location} on={(v) => set("location", v)} placeholder="Bangkok · Thailand" />
        </Two>
        <Text label={t.tagline} v={draft.tagline} on={(v) => set("tagline", v)} />
        <Field label={t.tags}>
          <input className="field" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="SEO, Google Ads, WordPress" />
        </Field>
        <Field label={t.aboutEn}>
          <textarea className="field min-h-24" value={draft.bio_en} onChange={(e) => set("bio_en", e.target.value)} />
        </Field>
        <Field label={t.aboutTh}>
          <textarea className="field min-h-24" value={draft.bio} onChange={(e) => set("bio", e.target.value)} />
        </Field>
      </Group>

      <Group title={t.gLangs}>
        <p className="text-[13px] text-muted">{t.langsNote}</p>
        {EXTRA_LANGS.map((l) => {
          const x = draft.i18n[l] ?? {};
          const code = l.toUpperCase();
          return (
            <details key={l} open={openLangs.includes(l)} onToggle={(e) => toggleLang(l, e.currentTarget.open)} className="rounded-[2px] border border-line-soft bg-white">
              <summary className="cursor-pointer px-3 py-2.5 text-[14px] font-semibold">
                {LANG_NAMES[l]} <span className="font-mono text-[11px] font-normal text-muted">{code}</span>
              </summary>
              <div className="flex flex-col gap-3 border-t border-line-soft p-3" lang={l}>
                <Two>
                  <Text label={`${t.first} (${code})`} v={x.first_name ?? ""} on={(v) => setI18n(l, "first_name", v)} />
                  <Text label={`${t.last} (${code})`} v={x.last_name ?? ""} on={(v) => setI18n(l, "last_name", v)} />
                  <Text label={`${t.title} (${code})`} v={x.title ?? ""} on={(v) => setI18n(l, "title", v)} />
                  <Text label={`${t.company} (${code})`} v={x.company ?? ""} on={(v) => setI18n(l, "company", v)} />
                </Two>
                <Field label={`${t.about} (${code})`}>
                  <textarea className="field min-h-20" value={x.bio ?? ""} onChange={(e) => setI18n(l, "bio", e.target.value)} />
                </Field>
              </div>
            </details>
          );
        })}
      </Group>

      <Group title={t.gContact}>
        <Two>
          <Text label={t.mobile} v={draft.mobile} on={(v) => set("mobile", v)} placeholder="0812345678" type="tel" />
          <Text label={t.website} v={draft.website} on={(v) => set("website", v)} placeholder="https://" type="url" />
          <Text label={t.email1} v={draft.email_1} on={(v) => set("email_1", v)} type="email" />
          <Text label={t.email2} v={draft.email_2} on={(v) => set("email_2", v)} type="email" />
        </Two>
        <ContactList
          title={t.morePhones}
          items={draft.phones}
          onChange={(v) => set("phones", v)}
          addLabel={t.addPhone}
          type="tel"
          valuePh={t.phonePh}
          t={t}
        />
        <ContactList
          title={t.moreEmails}
          items={draft.emails}
          onChange={(v) => set("emails", v)}
          addLabel={t.addEmail}
          type="email"
          valuePh={t.emailPh}
          t={t}
        />
      </Group>

      <Group title={t.gSocial}>
        {socials.map((s, i) => (
          <div key={i} className="grid grid-cols-[110px_1fr_auto] gap-2 sm:grid-cols-[120px_1fr_140px_auto]">
            <select className="field" value={s.kind} onChange={(e) => setSocials(upd(socials, i, { kind: e.target.value }))}>
              {SOCIAL_KINDS.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            <input className="field" placeholder="https://" value={s.url} onChange={(e) => setSocials(upd(socials, i, { url: e.target.value }))} />
            <input className="field hidden sm:block" placeholder="handle" value={s.handle} onChange={(e) => setSocials(upd(socials, i, { handle: e.target.value }))} />
            <RowTools i={i} list={socials} setList={setSocials} t={t} />
          </div>
        ))}
        <button type="button" className="btn-ghost self-start text-[13px]" onClick={() => setSocials([...socials, { kind: "facebook", label: "", handle: "", url: "", sort_order: socials.length + 1, is_active: true }])}>
          {t.addChannel}
        </button>
      </Group>

      <Group title={t.gCta}>
        {ctas.map((c, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input className="field" placeholder={t.ctaLabel} value={c.label} onChange={(e) => setCtas(upd(ctas, i, { label: e.target.value }))} />
            <input className="field" placeholder="https://" value={c.url} onChange={(e) => setCtas(upd(ctas, i, { url: e.target.value }))} />
            <RowTools i={i} list={ctas} setList={setCtas} t={t} />
          </div>
        ))}
        <button type="button" className="btn-ghost self-start text-[13px]" onClick={() => setCtas([...ctas, { label: "", url: "", sort_order: ctas.length + 1, is_active: true }])}>
          {t.addCta}
        </button>
      </Group>

      <div className="sticky bottom-0 -mx-5 mt-8 flex flex-wrap items-center gap-3 border-t border-line-soft bg-paper/95 px-5 py-3 backdrop-blur">
        <button type="button" onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? t.saving : t.save}
        </button>
        {msg && <p className={`text-[13px] ${msg.kind === "ok" ? "text-ink-3" : "text-flame"}`}>{msg.text}</p>}
      </div>
    </Shell>
  );
}

function upd<T>(list: T[], i: number, patch: Partial<T>): T[] {
  return list.map((x, j) => (j === i ? { ...x, ...patch } : x));
}

function ContactList({
  title,
  items,
  onChange,
  addLabel,
  type,
  valuePh,
  t,
}: {
  title: string;
  items: ContactItem[];
  onChange: (v: ContactItem[]) => void;
  addLabel: string;
  type: "tel" | "email";
  valuePh: string;
  t: UiText;
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.length > 0 && <span className="text-[13px] font-semibold">{title}</span>}
      {items.map((x, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[180px_1fr_auto]">
          <input
            className="field col-span-2 sm:col-span-1"
            placeholder={t.labelPh}
            aria-label={t.labelPh}
            value={x.label}
            onChange={(e) => onChange(upd(items, i, { label: e.target.value }))}
          />
          <input
            className="field"
            type={type}
            placeholder={valuePh}
            aria-label={title}
            value={x.value}
            onChange={(e) => onChange(upd(items, i, { value: e.target.value }))}
          />
          <RowTools i={i} list={items} setList={onChange} t={t} />
        </div>
      ))}
      <button type="button" className="btn-ghost self-start text-[13px]" onClick={() => onChange([...items, { label: "", value: "" }])}>
        {addLabel}
      </button>
    </div>
  );
}

function RowTools<T>({ i, list, setList, t }: { i: number; list: T[]; setList: (l: T[]) => void; t: UiText }) {
  const move = (d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
  };
  return (
    <div className="flex gap-1">
      <button type="button" aria-label={t.up} className="field w-8 px-0" onClick={() => move(-1)}>↑</button>
      <button type="button" aria-label={t.down} className="field w-8 px-0" onClick={() => move(1)}>↓</button>
      <button type="button" aria-label={t.remove} className="field w-8 px-0 text-flame" onClick={() => setList(list.filter((_, j) => j !== i))}>×</button>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 border-t-2 border-ink pt-3 text-[17px]">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Two({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px] font-semibold">
        {label} {hint && <span className="font-normal text-muted">· {hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Text({ label, v, on, placeholder, type = "text" }: { label: string; v: string; on: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <Field label={label}>
      <input className="field" type={type} value={v} placeholder={placeholder} onChange={(e) => on(e.target.value)} />
    </Field>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-[14px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#ff4d00]" />
      {label}
    </label>
  );
}
