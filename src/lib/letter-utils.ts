import type {
  BidangCode,
  BidangOption,
  LetterPayload,
  LetterRecord,
  ParsedLetterCode,
  PreviewLetter,
  SifatCode,
  SifatOption,
} from "@/types/letter";

export const KODE_SV = "UNS27.21";
export const KODE_EM = "V21";

export const ROMAN_MONTHS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
] as const;

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycby389jOT6RI4YwZogbYuRvhbPH4HBb9ficGx5V8MKaxOdKgzMAAa9VLostE7NXfsia5/exec";

export const SCRIPT_URL =
  process.env.NEXT_PUBLIC_SCRIPT_URL || DEFAULT_SCRIPT_URL;

export const BIDANG_OPTIONS: readonly BidangOption[] = [
  {
    value: "SB",
    label: "Sekretaris Bendahara (SB)",
    shortLabel: "Sekben",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  {
    value: "K",
    label: "Ketua Umum (K)",
    shortLabel: "Ketum",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300/80",
  },
  {
    value: "WK",
    label: "Wakil Ketua Umum (WK)",
    shortLabel: "Waketum",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  {
    value: "PO",
    label: "Pengembangan Organisasi (POK)",
    shortLabel: "POK",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200/80",
  },
  {
    value: "JN",
    label: "Jaringan (JN)",
    shortLabel: "Jaringan",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
  },
  {
    value: "LB",
    label: "Litbang (LB)",
    shortLabel: "Litbang",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  {
    value: "MW",
    label: "Kemahasiswaan (MW)",
    shortLabel: "Kemahasiswaan",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  },
] as const;

export const SIFAT_OPTIONS: readonly SifatOption[] = [
  {
    value: "01",
    label: "Internal (01)",
    description: "Lingkup dalam Emailkomp / SV UNS",
  },
  {
    value: "02",
    label: "Eksternal (02)",
    description: "Pihak luar organisasi / instansi eksternal",
  },
] as const;

const VALID_BIDANG_CODES = new Set<string>(BIDANG_OPTIONS.map((b) => b.value));

const ID_SHORT_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const ID_SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

export function getInputDateFromDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayInputDate(): string {
  return getInputDateFromDate(new Date());
}

export function formatRealtimeDateParts(date: Date): {
  fullDate: string;
  shortDate: string;
  timeWithSeconds: string;
  timeShort: string;
} {
  const dayName = ID_SHORT_DAYS[date.getDay()];
  const dayNum = String(date.getDate()).padStart(2, "0");
  const monthName = ID_SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return {
    fullDate: `${dayName}, ${dayNum} ${monthName} ${year}`,
    shortDate: `${dayNum} ${monthName} ${year}`,
    timeWithSeconds: `${hours}:${minutes}:${seconds}`,
    timeShort: `${hours}:${minutes}`,
  };
}

export function parseDateInput(dateStr: string): {
  year: number;
  monthIndex: number;
  day: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, monthIndex: month - 1, day };
}

export function formatLetterDate(dateStr: string): string {
  const parsed = parseDateInput(dateStr);
  if (!parsed) return "";
  return `${String(parsed.day).padStart(2, "0")}/${String(parsed.monthIndex + 1).padStart(2, "0")}/${parsed.year}`;
}

export function buildLetterNumber(params: {
  urut: number;
  bidang: BidangCode;
  sifat: SifatCode;
  monthIndex: number;
  year: number;
}): { noSurat: string; paddedUrut: string; monthRoman: string } {
  const paddedUrut = String(params.urut).padStart(3, "0");
  const monthRoman = ROMAN_MONTHS[params.monthIndex] ?? "I";
  const noSurat = `${paddedUrut}/${KODE_SV}/${KODE_EM}.${params.bidang}${params.sifat}.${monthRoman}/${params.year}`;
  return { noSurat, paddedUrut, monthRoman };
}

export function generatePreviewLetters(params: {
  tujuanBulk: string;
  perihal: string;
  pj: string;
  bidang: BidangCode;
  sifat: SifatCode;
  tanggal: string;
  startNoUrut: number;
}): PreviewLetter[] {
  const parsedDate = parseDateInput(params.tanggal);
  if (!parsedDate) return [];

  const formattedTanggal = `${String(parsedDate.day).padStart(2, "0")}/${String(parsedDate.monthIndex + 1).padStart(2, "0")}/${parsedDate.year}`;
  const rawLines = params.tujuanBulk.split(/\r?\n/);

  const results: PreviewLetter[] = [];
  let offset = 0;

  rawLines.forEach((rawLine, lineIndex) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    const currentUrut = params.startNoUrut + offset;
    offset += 1;

    const { noSurat, paddedUrut, monthRoman } = buildLetterNumber({
      urut: currentUrut,
      bidang: params.bidang,
      sifat: params.sifat,
      monthIndex: parsedDate.monthIndex,
      year: parsedDate.year,
    });

    results.push({
      no: currentUrut,
      noSurat,
      tanggal: formattedTanggal,
      tujuan: trimmed,
      perihal: params.perihal.trim(),
      pj: params.pj.trim(),
      sourceLineIndex: lineIndex,
      bidang: params.bidang,
      sifat: params.sifat,
      monthRoman,
      year: parsedDate.year,
      paddedUrut,
    });
  });

  return results;
}

export function toAppsScriptPayload(letters: PreviewLetter[]): LetterPayload[] {
  return letters.map(({ no, noSurat, tanggal, tujuan, perihal, pj }) => ({
    no,
    noSurat,
    tanggal,
    tujuan,
    perihal,
    pj,
  }));
}

export function getNextSequenceNumber(records: LetterRecord[]): number {
  if (records.length === 0) return 1;
  let maxNo = 0;
  for (const record of records) {
    const parsed = Number.parseInt(String(record.no ?? ""), 10);
    if (!Number.isNaN(parsed) && parsed > maxNo) {
      maxNo = parsed;
    }
  }
  return maxNo + 1;
}

export function parseLetterCodeMetadata(noSurat: string): ParsedLetterCode {
  if (!noSurat) return { bidang: null, sifat: null };
  // Matches e.g. "001/UNS27.21/V21.SB01.XII/2026" -> bidang="SB", sifat="01"
  const match = /\.([A-Z]{1,3})(01|02)\./i.exec(noSurat);
  if (!match) return { bidang: null, sifat: null };

  const rawBidang = match[1].toUpperCase();
  const rawSifat = match[2] as SifatCode;
  const bidang = VALID_BIDANG_CODES.has(rawBidang)
    ? (rawBidang as BidangCode)
    : null;

  return { bidang, sifat: rawSifat };
}

export function getBidangOption(code: BidangCode | null): BidangOption | null {
  if (!code) return null;
  return BIDANG_OPTIONS.find((opt) => opt.value === code) ?? null;
}

export interface DisplayRecordDate {
  dateText: string;
  timeText: string | null;
}

/**
 * Formats a `tanggal` value returned by Google Apps Script into a clean local
 * `DD/MM/YYYY` string (plus optional `HH:mm` when a non-midnight time exists).
 * Google Sheets often serializes date-only WIB cells as UTC ISO timestamps
 * like `2026-12-03T17:00:00.000Z` (= `04/12/2026 00:00:00 WIB`).
 */
export function formatDisplayRecordDate(raw: string): DisplayRecordDate {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return { dateText: "-", timeText: null };

  // Handle ISO datetime strings from Google Sheets JSON serialization
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      const dd = String(parsed.getDate()).padStart(2, "0");
      const mm = String(parsed.getMonth() + 1).padStart(2, "0");
      const yyyy = parsed.getFullYear();
      const hh = parsed.getHours();
      const min = parsed.getMinutes();
      const sec = parsed.getSeconds();
      const hasTime = hh !== 0 || min !== 0 || sec !== 0;

      return {
        dateText: `${dd}/${mm}/${yyyy}`,
        timeText: hasTime
          ? `${String(hh).padStart(2, "0")}:${String(min).padStart(2, "0")}`
          : null,
      };
    }
  }

  // Handle plain "DD/MM/YYYY HH:mm(:ss)" strings
  const dmyWithTime =
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}:\d{2})(?::\d{2})?$/.exec(trimmed);
  if (dmyWithTime) {
    const dd = dmyWithTime[1].padStart(2, "0");
    const mm = dmyWithTime[2].padStart(2, "0");
    const yyyy = dmyWithTime[3];
    return {
      dateText: `${dd}/${mm}/${yyyy}`,
      timeText: dmyWithTime[4],
    };
  }

  return { dateText: trimmed, timeText: null };
}

export function countLettersInCurrentMonth(records: LetterRecord[]): number {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  let count = 0;
  for (const item of records) {
    const tgl = String(item.tanggal ?? "").trim();

    // Handle ISO datetime strings in local timezone (e.g. UTC+7 WIB)
    if (/^\d{4}-\d{2}-\d{2}T/.test(tgl)) {
      const parsed = new Date(tgl);
      if (!Number.isNaN(parsed.getTime())) {
        if (
          parsed.getMonth() + 1 === currentMonth &&
          parsed.getFullYear() === currentYear
        ) {
          count += 1;
        }
        continue;
      }
    }

    // Matches DD/MM/YYYY or DD/MM/YYYY HH:mm(:ss)
    const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(tgl);
    if (dmy) {
      const m = Number(dmy[2]);
      const y = Number(dmy[3]);
      if (m === currentMonth && y === currentYear) count += 1;
      continue;
    }

    // Fallback for plain YYYY-MM-DD
    const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(tgl);
    if (ymd) {
      const y = Number(ymd[1]);
      const m = Number(ymd[2]);
      if (m === currentMonth && y === currentYear) count += 1;
    }
  }
  return count;
}

export function normalizeIncomingRecords(raw: unknown): LetterRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => item !== null && typeof item === "object")
    .map((item) => ({
      no: typeof item.no === "number" || typeof item.no === "string" ? item.no : "",
      noSurat: String(item.noSurat ?? ""),
      tanggal: String(item.tanggal ?? ""),
      tujuan: String(item.tujuan ?? ""),
      perihal: String(item.perihal ?? ""),
      pj: String(item.pj ?? ""),
    }));
}

export function formatCopyText(
  letters: Pick<LetterPayload, "noSurat" | "tujuan">[],
  mode: "numbers-only" | "with-destination"
): string {
  if (mode === "numbers-only") {
    return letters.map((item) => item.noSurat).join("\n");
  }
  return letters.map((item) => `${item.noSurat} — ${item.tujuan}`).join("\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for non-secure contexts
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
