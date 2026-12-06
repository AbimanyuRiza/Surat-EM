export type BidangCode = "SB" | "K" | "WK" | "PO" | "JN" | "LB" | "MW";

export type SifatCode = "01" | "02";

export type ConnectionStatus = "loading" | "connected" | "error";

export type WorkspaceTab = "preview" | "database";

export interface BidangOption {
  value: BidangCode;
  label: string;
  shortLabel: string;
  badgeClass: string;
}

export interface SifatOption {
  value: SifatCode;
  label: string;
  description: string;
}

export interface LetterRecord {
  no: number | string;
  noSurat: string;
  tanggal: string;
  tujuan: string;
  perihal: string;
  pj: string;
}

export interface LetterPayload {
  no: number;
  noSurat: string;
  tanggal: string;
  tujuan: string;
  perihal: string;
  pj: string;
}

export interface PreviewLetter extends LetterPayload {
  /** Zero-based index inside the raw bulk textarea lines (used for removing an individual entry). */
  sourceLineIndex: number;
  bidang: BidangCode;
  sifat: SifatCode;
  monthRoman: string;
  year: number;
  paddedUrut: string;
}

export interface ParsedLetterCode {
  bidang: BidangCode | null;
  sifat: SifatCode | null;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}
