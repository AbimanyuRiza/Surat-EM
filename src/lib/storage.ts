import { BIDANG_OPTIONS } from "@/lib/letter-utils";
import type { BidangCode, SifatCode } from "@/types/letter";

const STORAGE_KEY_LAST_PJ = "surat-em26:last-pj";
const STORAGE_KEY_DRAFT = "surat-em26:form-draft";

const VALID_BIDANG = new Set<string>(BIDANG_OPTIONS.map((opt) => opt.value));

export interface SavedFormDraft {
  perihal: string;
  bidang: BidangCode;
  sifat: SifatCode;
  tujuanBulk: string;
  updatedAt: string;
}

export function loadLastPj(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_LAST_PJ);
    return raw ? raw.trim() : "";
  } catch (error) {
    console.warn("[storage] Tidak dapat membaca nama PJ dari localStorage:", error);
    return "";
  }
}

export function saveLastPj(name: string): void {
  if (typeof window === "undefined") return;
  const trimmed = name.trim();
  if (!trimmed) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_LAST_PJ, trimmed);
  } catch (error) {
    console.warn("[storage] Tidak dapat menyimpan nama PJ ke localStorage:", error);
  }
}

export function loadFormDraft(): SavedFormDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_DRAFT);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const candidate = parsed as Record<string, unknown>;
    const bidang =
      typeof candidate.bidang === "string" && VALID_BIDANG.has(candidate.bidang)
        ? (candidate.bidang as BidangCode)
        : "SB";
    const sifat: SifatCode = candidate.sifat === "02" ? "02" : "01";

    const draft: SavedFormDraft = {
      perihal: typeof candidate.perihal === "string" ? candidate.perihal : "",
      bidang,
      sifat,
      tujuanBulk:
        typeof candidate.tujuanBulk === "string" ? candidate.tujuanBulk : "",
      updatedAt:
        typeof candidate.updatedAt === "string"
          ? candidate.updatedAt
          : new Date().toISOString(),
    };

    return hasMeaningfulDraft(draft) ? draft : null;
  } catch (error) {
    console.warn("[storage] Gagal membaca draft form dari localStorage:", error);
    return null;
  }
}

export function saveFormDraft(draft: Omit<SavedFormDraft, "updatedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: SavedFormDraft = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    if (!hasMeaningfulDraft(payload)) {
      window.localStorage.removeItem(STORAGE_KEY_DRAFT);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY_DRAFT, JSON.stringify(payload));
  } catch (error) {
    console.warn("[storage] Gagal menyimpan draft form ke localStorage:", error);
  }
}

export function clearFormDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_DRAFT);
  } catch (error) {
    console.warn("[storage] Gagal menghapus draft form dari localStorage:", error);
  }
}

export function hasMeaningfulDraft(
  draft: Pick<SavedFormDraft, "perihal" | "tujuanBulk"> | null
): boolean {
  if (!draft) return false;
  return draft.perihal.trim().length > 0 || draft.tujuanBulk.trim().length > 0;
}

export function countDraftRecipients(tujuanBulk: string): number {
  return tujuanBulk
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean).length;
}

export function formatDraftClock(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
}
