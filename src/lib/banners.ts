// Preset banner backgrounds for the profile header. `profiles.banner_style` stores the key;
// an uploaded image (`profiles.banner_url`) takes priority over the preset.

export type BannerPreset = { key: string; label: string; background: string };

export const BANNERS: BannerPreset[] = [
  { key: "flame", label: "Flame", background: "linear-gradient(103deg,#ff4d00 0%,#ff7a33 48%,#c6f53c 100%)" },
  { key: "ocean", label: "Ocean", background: "linear-gradient(103deg,#0b3d91 0%,#1e88e5 52%,#5ee7df 100%)" },
  { key: "forest", label: "Forest", background: "linear-gradient(103deg,#0b3d2e 0%,#1f8a4c 52%,#c6f53c 100%)" },
  { key: "sunset", label: "Sunset", background: "linear-gradient(103deg,#6a1b9a 0%,#e91e63 50%,#ffb74d 100%)" },
  { key: "rose", label: "Rose", background: "linear-gradient(103deg,#b3123f 0%,#ff5c8a 55%,#ffd1dc 100%)" },
  { key: "gold", label: "Gold", background: "linear-gradient(103deg,#3a2a00 0%,#b8860b 50%,#f5d77a 100%)" },
  { key: "midnight", label: "Midnight", background: "linear-gradient(103deg,#0a0a0b 0%,#1f2440 50%,#4b5bd6 100%)" },
  { key: "mono", label: "Mono", background: "linear-gradient(103deg,#0a0a0b 0%,#3a3a40 55%,#8a8a92 100%)" },
];

export const DEFAULT_BANNER = "flame";

/** Diagonal hairlines drawn over every preset (not over uploaded images). */
export const BANNER_STRIPES = "repeating-linear-gradient(135deg,transparent 0 14px,#0a0a0b 14px 15px)";

export function bannerBackground(key: string | null | undefined): string {
  return (BANNERS.find((b) => b.key === key) ?? BANNERS[0]).background;
}
