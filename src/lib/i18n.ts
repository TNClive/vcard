import type { Profile } from "./types";

// Profile languages. English is the default; Thai and English live in their own columns,
// the rest in the `profiles.i18n` JSON column.

export const LANGS = ["en", "th", "zh", "ja", "ko"] as const;
export type Lang = (typeof LANGS)[number];
export const EXTRA_LANGS = ["zh", "ja", "ko"] as const;
export type ExtraLang = (typeof EXTRA_LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  th: "ไทย",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
};

export type LangText = { first_name: string; last_name: string; title: string; company: string; bio: string };

function raw(p: Profile, lang: Lang): LangText {
  if (lang === "en") {
    return { first_name: p.first_name_en, last_name: p.last_name_en, title: p.title_en, company: p.company_en, bio: p.bio_en };
  }
  if (lang === "th") {
    return { first_name: p.first_name_th, last_name: p.last_name_th, title: p.title_th, company: p.company, bio: p.bio };
  }
  const x = p.i18n?.[lang] ?? {};
  return {
    first_name: x.first_name ?? "",
    last_name: x.last_name ?? "",
    title: x.title ?? "",
    company: x.company ?? "",
    bio: x.bio ?? "",
  };
}

/** Full name in a language's own order: family name first for Chinese, Japanese and Korean. */
export function fullName(p: Profile, lang: Lang): string {
  const { first_name: f, last_name: l } = raw(p, lang);
  if (lang === "zh" || lang === "ko") return `${l.trim()}${f.trim()}`;
  if (lang === "ja") return `${l} ${f}`.trim();
  return `${f} ${l}`.trim();
}

/** Languages the profile has a name in, in display order. */
export function availableLangs(p: Profile): Lang[] {
  return LANGS.filter((l) => fullName(p, l));
}

/** English when the profile has it, otherwise the first language that is filled in. */
export function initialLang(p: Profile): Lang {
  return availableLangs(p)[0] ?? DEFAULT_LANG;
}

function fallbackOrder(lang: Lang): Lang[] {
  return [lang, ...LANGS.filter((l) => l !== lang)];
}

/** Profile text in `lang`; each field falls back to English, then the other languages. */
export function localize(p: Profile, lang: Lang) {
  const order = fallbackOrder(lang);
  const pick = (k: "title" | "company" | "bio") => order.map((l) => raw(p, l)[k]).find(Boolean) ?? "";
  const name = order.map((l) => fullName(p, l)).find(Boolean) ?? "";
  const nameLang = order.find((l) => fullName(p, l)) ?? lang;
  const fields = raw(p, nameLang);
  // one more name underneath, in another language, when the profile has one
  const secondaryName = order.map((l) => fullName(p, l)).find((n) => n && n !== name) ?? "";
  return {
    name,
    secondaryName,
    firstName: fields.first_name,
    lastName: fields.last_name,
    title: pick("title"),
    company: pick("company"),
    bio: pick("bio"),
  };
}

type Strings = {
  save: string; saveShort: string; call: string; email: string; web: string; share: string;
  contact: string; contactH: string; mobile: string; phone: string; email1: string; email2: string; area: string;
  next: string; nextH: string; about: string; aboutH: string; channels: string; channelsH: string;
  qr: string; qrH: string; qrText: string; copy: string; copied: string;
};

export const T: Record<Lang, Strings> = {
  en: { save: "Save contact (vCard)", saveShort: "Save", call: "Call", email: "Email", web: "Website", share: "Share", contact: "Contact", contactH: "Get in touch", mobile: "Mobile", phone: "Phone", email1: "Email", email2: "Alt. email", area: "Location", next: "Next steps", nextH: "What you can do now", about: "About", aboutH: "Get to know me", channels: "Channels", channelsH: "Follow me", qr: "Share card", qrH: "Scan to open this card", qrText: "Let others scan this QR code, or copy the link.", copy: "Copy", copied: "Copied" },
  th: { save: "บันทึกรายชื่อ (vCard)", saveShort: "บันทึก", call: "โทร", email: "อีเมล", web: "เว็บไซต์", share: "แชร์", contact: "ข้อมูลติดต่อ", contactH: "ติดต่อโดยตรง", mobile: "มือถือ", phone: "โทรศัพท์", email1: "อีเมลหลัก", email2: "อีเมลสำรอง", area: "พื้นที่", next: "ดำเนินการต่อ", nextH: "สิ่งที่ทำได้ตอนนี้", about: "เกี่ยวกับ", aboutH: "รู้จักกันมากขึ้น", channels: "ช่องทาง", channelsH: "ติดตามได้ที่", qr: "แชร์การ์ด", qrH: "สแกนเพื่อเปิดการ์ดนี้", qrText: "ให้อีกฝ่ายสแกน QR เพื่อเปิดหน้านี้ หรือกดคัดลอกลิงก์", copy: "คัดลอก", copied: "คัดลอกแล้ว" },
  zh: { save: "儲存聯絡人 (vCard)", saveShort: "儲存", call: "電話", email: "電郵", web: "網站", share: "分享", contact: "聯絡資訊", contactH: "直接聯絡", mobile: "手機", phone: "電話", email1: "主要電郵", email2: "備用電郵", area: "地區", next: "下一步", nextH: "您現在可以", about: "關於", aboutH: "更多認識", channels: "社群", channelsH: "追蹤我", qr: "分享名片", qrH: "掃描開啟此名片", qrText: "請對方掃描 QR 碼開啟此頁，或複製連結。", copy: "複製", copied: "已複製" },
  ja: { save: "連絡先を保存 (vCard)", saveShort: "保存", call: "電話", email: "メール", web: "ウェブサイト", share: "共有", contact: "連絡先", contactH: "お問い合わせ", mobile: "携帯電話", phone: "電話", email1: "メール", email2: "予備メール", area: "所在地", next: "次のステップ", nextH: "今すぐできること", about: "自己紹介", aboutH: "プロフィール", channels: "SNS", channelsH: "フォローする", qr: "カードを共有", qrH: "スキャンしてこのカードを開く", qrText: "QRコードを読み取ってもらうか、リンクをコピーしてください。", copy: "コピー", copied: "コピーしました" },
  ko: { save: "연락처 저장 (vCard)", saveShort: "저장", call: "전화", email: "이메일", web: "웹사이트", share: "공유", contact: "연락처", contactH: "바로 연락하기", mobile: "휴대전화", phone: "전화", email1: "이메일", email2: "보조 이메일", area: "지역", next: "다음 단계", nextH: "지금 할 수 있는 일", about: "소개", aboutH: "더 알아보기", channels: "채널", channelsH: "팔로우하기", qr: "카드 공유", qrH: "스캔하여 이 카드 열기", qrText: "상대방이 QR 코드를 스캔하거나 링크를 복사하세요.", copy: "복사", copied: "복사됨" },
};
