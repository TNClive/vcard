import type { ContactItem } from "./types";

/** Extra phones / emails as stored, minus anything malformed or empty. */
export function cleanItems(v: unknown): ContactItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => ({ label: String(x?.label ?? "").trim(), value: String(x?.value ?? "").trim() }))
    .filter((x) => x.value);
}
