"use client";

import {
  AlertCircle,
  Eraser,
  FileSignature,
  Loader2,
  Mail,
  Send,
  User,
} from "lucide-react";
import {
  BIDANG_OPTIONS,
  KODE_EM,
  KODE_SV,
  SIFAT_OPTIONS,
  buildLetterNumber,
  parseDateInput,
} from "@/lib/letter-utils";
import type { BidangCode, ConnectionStatus, SifatCode } from "@/types/letter";

export interface FormValidationErrors {
  perihal?: string;
  pj?: string;
  tujuanBulk?: string;
}

interface LetterFormProps {
  perihal: string;
  tanggal: string;
  pj: string;
  bidang: BidangCode;
  sifat: SifatCode;
  tujuanBulk: string;
  nextNoUrut: number;
  generatedCount: number;
  isSaving: boolean;
  connectionStatus: ConnectionStatus;
  hasLoadedArchive: boolean;
  errors: FormValidationErrors;
  onPerihalChange: (value: string) => void;
  onPjChange: (value: string) => void;
  onBidangChange: (value: BidangCode) => void;
  onSifatChange: (value: SifatCode) => void;
  onTujuanBulkChange: (value: string) => void;
  onRequestSave: () => void;
}

export function LetterForm({
  perihal,
  tanggal,
  pj,
  bidang,
  sifat,
  tujuanBulk,
  nextNoUrut,
  generatedCount,
  isSaving,
  connectionStatus,
  hasLoadedArchive,
  errors,
  onPerihalChange,
  onPjChange,
  onBidangChange,
  onSifatChange,
  onTujuanBulkChange,
  onRequestSave,
}: LetterFormProps) {
  const parsedDate = parseDateInput(tanggal);
  const sampleParts = parsedDate
    ? buildLetterNumber({
        urut: nextNoUrut,
        bidang,
        sifat,
        monthIndex: parsedDate.monthIndex,
        year: parsedDate.year,
      })
    : {
        paddedUrut: String(nextNoUrut).padStart(3, "0"),
        monthRoman: "--",
        noSurat: "",
      };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onRequestSave();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="surface-card flex flex-col overflow-hidden rounded-2xl lg:sticky lg:top-20"
    >
      {/* Card Header */}
      <div className="border-b border-slate-200/80 bg-slate-50/70 px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Formulir Penomoran Surat
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Lengkapi rincian lalu masukkan satu atau banyak tujuan sekaligus.
            </p>
          </div>
        </div>

        {/* Live Format Anatomy Pill */}
        <div className="mt-3 rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Pola Nomor Aktif</span>
            <span className="font-mono font-semibold text-indigo-600">
              Tanggal Real-time
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-0.5 font-mono text-xs font-semibold text-slate-700">
            <span className="rounded bg-navy-900/10 px-1.5 py-0.5 text-navy-950">
              {sampleParts.paddedUrut}
            </span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-600">{KODE_SV}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-600">{KODE_EM}.</span>
            <span className="rounded bg-indigo-50 px-1 py-0.5 text-indigo-700">
              {bidang}
            </span>
            <span className="rounded bg-emerald-50 px-1 py-0.5 text-emerald-700">
              {sifat}
            </span>
            <span className="text-slate-400">.</span>
            <span className="text-slate-700">{sampleParts.monthRoman}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-700">
              {parsedDate?.year ?? "----"}
            </span>
          </div>
        </div>
      </div>

      {/* Form Body */}
      <div className="space-y-4 p-5">
        {/* Perihal Surat */}
        <div className="space-y-1.5">
          <label
            htmlFor="field-perihal"
            className="flex items-center justify-between text-xs font-bold text-slate-700"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileSignature className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Perihal Surat
              <span className="text-rose-600" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          <input
            id="field-perihal"
            type="text"
            value={perihal}
            onChange={(e) => onPerihalChange(e.target.value)}
            placeholder="Contoh: Undangan Rapat Kerja Emailkomp 2026"
            aria-invalid={Boolean(errors.perihal)}
            aria-describedby={errors.perihal ? "error-perihal" : undefined}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all outline-none focus:ring-4 ${
              errors.perihal
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12"
                : "border-slate-200/90 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/12"
            }`}
          />
          {errors.perihal && (
            <p
              id="error-perihal"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.perihal}
            </p>
          )}
        </div>

        {/* Penanggung Jawab (PJ) */}
        <div className="space-y-1.5">
          <label
            htmlFor="field-pj"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
          >
            <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Penanggung Jawab (PJ)
            <span className="text-rose-600" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="field-pj"
            type="text"
            value={pj}
            onChange={(e) => onPjChange(e.target.value)}
            placeholder="Contoh: Abimanyu"
            aria-invalid={Boolean(errors.pj)}
            aria-describedby={errors.pj ? "error-pj" : undefined}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all outline-none focus:ring-4 ${
              errors.pj
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12"
                : "border-slate-200/90 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/12"
            }`}
          />
          {errors.pj && (
            <p
              id="error-pj"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.pj}
            </p>
          )}
        </div>

        {/* Bidang */}
        <div className="space-y-1.5">
          <label
            htmlFor="field-bidang"
            className="block text-xs font-bold text-slate-700"
          >
            Bidang Yang Memiliki Acara
          </label>
          <select
            id="field-bidang"
            value={bidang}
            onChange={(e) => onBidangChange(e.target.value as BidangCode)}
            className="w-full cursor-pointer rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 transition-all outline-none hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/12"
          >
            {BIDANG_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sifat Surat (Segmented Control) */}
        <fieldset className="space-y-1.5">
          <legend className="text-xs font-bold text-slate-700">
            Sifat Surat
          </legend>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1">
            {SIFAT_OPTIONS.map((opt) => {
              const isSelected = sifat === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSifatChange(opt.value)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    isSelected
                      ? "bg-white text-navy-950 shadow-[0_1px_3px_rgba(15,23,42,0.1)] ring-1 ring-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <hr className="border-slate-200/70" />

        {/* Tujuan Surat (Bulk Input) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="field-tujuan"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Tujuan Surat
              <span className="text-rose-600" aria-hidden="true">
                *
              </span>
            </label>

            <div className="flex items-center gap-2">
              {generatedCount > 0 && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200/70">
                  {generatedCount} baris
                </span>
              )}
              {tujuanBulk.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onTujuanBulkChange("")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <Eraser className="h-3 w-3" aria-hidden="true" />
                  Bersihkan
                </button>
              )}
            </div>
          </div>

          <textarea
            id="field-tujuan"
            rows={5}
            value={tujuanBulk}
            onChange={(e) => onTujuanBulkChange(e.target.value)}
            placeholder={
              "Tempel satu atau banyak tujuan di sini (1 baris = 1 nomor surat).\n\nContoh:\nRektor UNS\nDekan Sekolah Vokasi UNS\nKetua Umum BEM SV UNS"
            }
            aria-invalid={Boolean(errors.tujuanBulk)}
            aria-describedby={
              errors.tujuanBulk ? "error-tujuan" : "helper-tujuan"
            }
            className={`thin-scrollbar w-full resize-y min-h-[124px] rounded-xl border bg-white px-3.5 py-3 text-sm font-medium leading-relaxed text-slate-900 placeholder:text-slate-400 transition-all outline-none focus:ring-4 ${
              errors.tujuanBulk
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12"
                : "border-slate-200/90 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/12"
            }`}
          />

          {errors.tujuanBulk ? (
            <p
              id="error-tujuan"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.tujuanBulk}
            </p>
          ) : (
            <p id="helper-tujuan" className="text-[11px] font-medium text-slate-500">
              Tips: Bisa langsung paste beberapa baris dari WhatsApp, Docs, atau Excel.
            </p>
          )}
        </div>
      </div>

      {/* Submit Action Bar */}
      <div className="space-y-2 border-t border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
        <button
          type="submit"
          disabled={
            isSaving ||
            generatedCount === 0 ||
            !hasLoadedArchive ||
            connectionStatus === "error"
          }
          className="btn-tactile-navy flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {!hasLoadedArchive && connectionStatus === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Menunggu Sinkronisasi Nomor Urut...</span>
            </>
          ) : connectionStatus === "error" ? (
            <>
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>Sinkronkan Spreadsheet Dulu</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {generatedCount > 0
                  ? `Review & Simpan (${generatedCount} Surat)`
                  : "Isi Tujuan untuk Generate"}
              </span>
            </>
          )}
        </button>

        {(!hasLoadedArchive || connectionStatus === "error") && (
          <p className="text-center text-[11px] font-medium text-slate-500">
            {connectionStatus === "error"
              ? "Gagal membaca nomor terakhir dari Spreadsheet. Klik tombol Sinkronkan di atas."
              : "Tombol aktif otomatis setelah nomor urut terbaru terbaca agar tidak terjadi nomor dobel."}
          </p>
        )}
      </div>
    </form>
  );
}
