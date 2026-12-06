"use client";

import { useEffect, useRef } from "react";
import {
  AlertTriangle,
  Calendar,
  FileSpreadsheet,
  Info,
  Loader2,
  Send,
  User,
  X,
} from "lucide-react";
import { getBidangOption } from "@/lib/letter-utils";
import type { BidangCode, PreviewLetter, SifatCode } from "@/types/letter";

interface ConfirmSaveModalProps {
  open: boolean;
  isSaving: boolean;
  isCheckingLatest: boolean;
  sequenceShiftNotice: string | null;
  letters: PreviewLetter[];
  perihal: string;
  pj: string;
  bidang: BidangCode;
  sifat: SifatCode;
  formattedDate: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmSaveModal({
  open,
  isSaving,
  isCheckingLatest,
  sequenceShiftNotice,
  letters,
  perihal,
  pj,
  bidang,
  sifat,
  formattedDate,
  onClose,
  onConfirm,
}: ConfirmSaveModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const isSavingRef = useRef(isSaving);

  useEffect(() => {
    onCloseRef.current = onClose;
    isSavingRef.current = isSaving;
  }, [onClose, isSaving]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    // Move initial focus inside dialog once when opened
    const frame = requestAnimationFrame(() => {
      if (confirmBtnRef.current && !confirmBtnRef.current.disabled) {
        confirmBtnRef.current.focus();
      } else {
        cancelBtnRef.current?.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSavingRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      // Simple Tab focus trap within dialog
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open || letters.length === 0) return null;

  const bidangOpt = getBidangOption(bidang);
  const firstUrut = letters[0].paddedUrut;
  const lastUrut = letters[letters.length - 1].paddedUrut;
  const rangeLabel =
    letters.length === 1
      ? `No. ${firstUrut}`
      : `No. ${firstUrut} s/d ${lastUrut}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-save-title"
        aria-describedby="confirm-save-desc"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-enter surface-elevated flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-w-xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900/10 text-navy-900">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="confirm-save-title"
                className="text-base font-bold tracking-tight text-slate-900 sm:text-lg"
              >
                Konfirmasi Simpan ke Spreadsheet
              </h2>
              <p
                id="confirm-save-desc"
                className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm"
              >
                Periksa kembali rincian{" "}
                <span className="font-semibold text-slate-800">
                  {letters.length} nomor surat ({rangeLabel})
                </span>{" "}
                sebelum dikirim.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Tutup dialog konfirmasi"
            className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="thin-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {/* Live verification status / auto-shift notice */}
          {isCheckingLatest && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/75 px-3.5 py-2.5 text-xs font-semibold text-indigo-900">
              <Loader2
                className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-600"
                aria-hidden="true"
              />
              <span>Memastikan nomor urut terbaru di Spreadsheet...</span>
            </div>
          )}

          {!isCheckingLatest && sequenceShiftNotice && (
            <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/85 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-indigo-950">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
                aria-hidden="true"
              />
              <p>{sequenceShiftNotice}</p>
            </div>
          )}

          {/* Metadata summary */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  bidangOpt?.badgeClass ?? "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {bidangOpt?.label ?? bidang}
              </span>
              <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {sifat === "01" ? "Internal (01)" : "Eksternal (02)"}
              </span>
            </div>

            <p className="text-sm font-bold text-slate-900">{perihal}</p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                PJ: {pj || "-"}
              </span>
            </div>
          </div>

          {/* Letter list */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Daftar Surat ({letters.length})
              </span>
              <span className="font-mono text-xs font-semibold text-navy-900">
                {rangeLabel}
              </span>
            </div>
            <ul className="thin-scrollbar max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white">
              {letters.map((letter) => (
                <li
                  key={`${letter.no}-${letter.sourceLineIndex}`}
                  className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-navy-900">
                    {letter.noSurat}
                  </span>
                  <span className="whitespace-normal break-words text-xs font-medium text-slate-600 sm:max-w-[240px] sm:text-right">
                    {letter.tujuan}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Caution note */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <p>
              Data akan langsung dicatat ke Google Sheets melalui Apps Script dan
              tidak bisa dibatalkan otomatis dari sini. Pastikan Bidang, Sifat,
              dan Tujuan sudah sesuai.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="btn-tactile-subtle cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Periksa Lagi
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            disabled={isSaving || isCheckingLatest}
            onClick={onConfirm}
            className="btn-tactile-navy inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan ke Spreadsheet...</span>
              </>
            ) : isCheckingLatest ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memverifikasi Nomor...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Ya, Simpan ({letters.length} Surat)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
