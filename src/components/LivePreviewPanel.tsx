"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ClipboardList,
  Copy,
  FileText,
  X,
} from "lucide-react";
import { StackedLetterVisual } from "@/components/BrandMark";
import {
  copyToClipboard,
  formatCopyText,
  getBidangOption,
} from "@/lib/letter-utils";
import type { PreviewLetter } from "@/types/letter";

interface LivePreviewPanelProps {
  letters: PreviewLetter[];
  onRemoveLine: (sourceLineIndex: number) => void;
  onCopySuccess: (message: string) => void;
  onCopyError: () => void;
}

export function LivePreviewPanel({
  letters,
  onRemoveLine,
  onCopySuccess,
  onCopyError,
}: LivePreviewPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const triggerCopy = async (
    key: string,
    text: string,
    successMessage: string
  ) => {
    const ok = await copyToClipboard(text);
    if (!ok) {
      onCopyError();
      return;
    }
    setCopiedKey(key);
    onCopySuccess(successMessage);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  if (letters.length === 0) {
    return (
      <div className="preview-stage-bg flex min-h-[420px] flex-col items-center justify-center rounded-b-2xl px-6 py-16 text-center">
        <StackedLetterVisual />
        <h3 className="mt-5 text-base font-bold tracking-tight text-slate-800">
          Live Preview Nomor Surat
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
          Ketik atau tempel daftar tujuan di formulir sebelah kiri untuk melihat
          simulasi nomor urut otomatis sebelum disimpan ke Spreadsheet.
        </p>
      </div>
    );
  }

  const firstUrut = letters[0].paddedUrut;
  const lastUrut = letters[letters.length - 1].paddedUrut;

  return (
    <div className="preview-stage-bg flex flex-col rounded-b-2xl">
      {/* Bulk Action Sub-bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex h-2 w-2 rounded-full bg-indigo-500" />
          <span>
            Simulasi{" "}
            <strong className="font-bold text-slate-900">
              {letters.length} surat
            </strong>{" "}
            (
            <span className="font-mono font-bold text-navy-900">
              #{firstUrut}
              {letters.length > 1 ? `–#${lastUrut}` : ""}
            </span>
            )
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              triggerCopy(
                "bulk-numbers",
                formatCopyText(letters, "numbers-only"),
                `${letters.length} nomor surat berhasil disalin.`
              )
            }
            className="btn-tactile-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {copiedKey === "bulk-numbers" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Salin Semua Nomor</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              triggerCopy(
                "bulk-full",
                formatCopyText(letters, "with-destination"),
                `${letters.length} daftar nomor + tujuan berhasil disalin.`
              )
            }
            className="btn-tactile-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {copiedKey === "bulk-full" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Tersalin</span>
              </>
            ) : (
              <>
                <ClipboardList className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Salin Nomor + Tujuan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Letter Cards */}
      <div className="space-y-2.5 p-4 sm:p-5">
        {letters.map((letter) => {
          const itemKey = `preview-${letter.no}-${letter.sourceLineIndex}`;
          const isCopied = copiedKey === itemKey;
          const bidangOpt = getBidangOption(letter.bidang);

          return (
            <article
              key={itemKey}
              className="group relative flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_14px_-8px_rgba(27,49,86,0.1)] transition-all duration-200 hover:border-indigo-200 hover:shadow-[0_6px_22px_-10px_rgba(59,91,219,0.18)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-xl border border-navy-900/15 bg-navy-900/6 font-mono text-xs font-bold text-navy-950 transition-colors group-hover:border-navy-900 group-hover:bg-navy-900 group-hover:text-white">
                  {letter.paddedUrut}
                </div>

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <code className="break-all rounded-lg border border-slate-200/90 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold tracking-tight text-navy-950 sm:text-[13px]">
                      {letter.noSurat}
                    </code>
                    {bidangOpt && (
                      <span
                        className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${bidangOpt.badgeClass}`}
                      >
                        {bidangOpt.shortLabel}
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {letter.sifat === "01" ? "Internal" : "Eksternal"}
                    </span>
                  </div>

                  <p className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-slate-800">
                    <ArrowRight
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="whitespace-normal break-words">
                      {letter.tujuan}
                    </span>
                  </p>

                  {letter.perihal && (
                    <p className="flex items-start gap-1.5 text-xs font-medium leading-relaxed text-slate-500">
                      <FileText
                        className="mt-0.5 h-3 w-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span className="whitespace-normal break-words">
                        {letter.perihal}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Card actions */}
              <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() =>
                    triggerCopy(
                      itemKey,
                      letter.noSurat,
                      `Nomor ${letter.noSurat} disalin.`
                    )
                  }
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    isCopied
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
                  }`}
                  aria-label={`Salin nomor surat ${letter.noSurat}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveLine(letter.sourceLineIndex)}
                  aria-label={`Hapus tujuan ${letter.tujuan} dari antrean`}
                  title="Hapus baris ini dari daftar tujuan"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
