"use client";

import { Archive, CalendarClock, Hash, Layers } from "lucide-react";

interface StatsStripProps {
  nextNoUrut: number;
  sampleNextCode: string;
  totalArchive: number;
  thisMonthCount: number;
  queueCount: number;
  isLoadingInitial: boolean;
}

export function StatsStrip({
  nextNoUrut,
  sampleNextCode,
  totalArchive,
  thisMonthCount,
  queueCount,
  isLoadingInitial,
}: StatsStripProps) {
  const paddedNext = String(nextNoUrut).padStart(3, "0");

  return (
    <section
      aria-label="Ringkasan statistik surat"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {/* Card 1: Next Sequence Number */}
      <div className="surface-card rounded-2xl p-4 transition-shadow duration-200 hover:shadow-[0_10px_28px_-14px_rgba(27,49,86,0.14)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Nomor Urut Berikutnya
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900/8 text-navy-900">
            <Hash className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          {isLoadingInitial ? (
            <div className="h-7 w-16 animate-pulse rounded-md bg-slate-200/80" />
          ) : (
            <span className="font-mono text-2xl font-bold tracking-tight text-navy-950 tabular-nums">
              #{paddedNext}
            </span>
          )}
        </div>
        <p
          className="mt-1 truncate font-mono text-[11px] font-medium text-slate-500"
          title={sampleNextCode}
        >
          {isLoadingInitial ? "Menghitung urutan..." : sampleNextCode}
        </p>
      </div>

      {/* Card 2: Total Archive */}
      <div className="surface-card rounded-2xl p-4 transition-shadow duration-200 hover:shadow-[0_10px_28px_-14px_rgba(27,49,86,0.14)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Total Arsip Surat
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2">
          {isLoadingInitial ? (
            <div className="h-7 w-14 animate-pulse rounded-md bg-slate-200/80" />
          ) : (
            <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {totalArchive}
            </span>
          )}
        </div>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Tersimpan di Google Sheets
        </p>
      </div>

      {/* Card 3: Letters This Month */}
      <div className="surface-card rounded-2xl p-4 transition-shadow duration-200 hover:shadow-[0_10px_28px_-14px_rgba(27,49,86,0.14)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Terbit Bulan Ini
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2">
          {isLoadingInitial ? (
            <div className="h-7 w-12 animate-pulse rounded-md bg-slate-200/80" />
          ) : (
            <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {thisMonthCount}
            </span>
          )}
        </div>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Surat keluar bulan berjalan
        </p>
      </div>

      {/* Card 4: Active Draft Queue */}
      <div
        className={`rounded-2xl p-4 transition-all duration-200 ${
          queueCount > 0
            ? "border border-indigo-200/90 bg-indigo-50/60 shadow-[0_6px_20px_-10px_rgba(59,91,219,0.22),inset_0_1px_0_rgba(255,255,255,0.85)]"
            : "surface-card"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold ${
              queueCount > 0 ? "text-indigo-800" : "text-slate-500"
            }`}
          >
            Antrean Generate
          </span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              queueCount > 0
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span
            className={`font-mono text-2xl font-bold tracking-tight tabular-nums ${
              queueCount > 0 ? "text-indigo-950" : "text-slate-900"
            }`}
          >
            {queueCount}
          </span>
          <span
            className={`text-xs font-semibold ${
              queueCount > 0 ? "text-indigo-700" : "text-slate-400"
            }`}
          >
            surat
          </span>
        </div>
        <p
          className={`mt-1 text-[11px] font-medium ${
            queueCount > 0 ? "text-indigo-700/90" : "text-slate-500"
          }`}
        >
          {queueCount > 0
            ? "Siap direview & disimpan"
            : "Belum ada tujuan di form"}
        </p>
      </div>
    </section>
  );
}
