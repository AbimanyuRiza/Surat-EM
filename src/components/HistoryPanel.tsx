"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Database,
  FilterX,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  BIDANG_OPTIONS,
  copyToClipboard,
  formatCopyText,
  formatDisplayRecordDate,
  getBidangOption,
  parseLetterCodeMetadata,
} from "@/lib/letter-utils";
import type {
  BidangCode,
  ConnectionStatus,
  LetterPayload,
  LetterRecord,
  SifatCode,
} from "@/types/letter";

const PAGE_SIZE = 20;

interface HistoryPanelProps {
  records: LetterRecord[];
  isLoading: boolean;
  connectionStatus: ConnectionStatus;
  recentlySaved: LetterPayload[] | null;
  onDismissRecentlySaved: () => void;
  onRetryFetch: () => void;
  onCopySuccess: (message: string) => void;
  onCopyError: () => void;
}

export function HistoryPanel({
  records,
  isLoading,
  connectionStatus,
  recentlySaved,
  onDismissRecentlySaved,
  onRetryFetch,
  onCopySuccess,
  onCopyError,
}: HistoryPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [bidangFilter, setBidangFilter] = useState<BidangCode | "ALL">("ALL");
  const [sifatFilter, setSifatFilter] = useState<SifatCode | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const enrichedReversed = useMemo(() => {
    return [...records].reverse().map((record, index) => {
      const meta = parseLetterCodeMetadata(record.noSurat);
      const displayDate = formatDisplayRecordDate(record.tanggal);
      return {
        record,
        meta,
        displayDate,
        rowKey: `${record.no}-${record.noSurat}-${index}`,
      };
    });
  }, [records]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedReversed.filter(({ record, meta, displayDate }) => {
      if (bidangFilter !== "ALL" && meta.bidang !== bidangFilter) {
        return false;
      }
      if (sifatFilter !== "ALL" && meta.sifat !== sifatFilter) {
        return false;
      }
      if (!q) return true;

      return (
        String(record.no).toLowerCase().includes(q) ||
        record.noSurat.toLowerCase().includes(q) ||
        record.tujuan.toLowerCase().includes(q) ||
        record.perihal.toLowerCase().includes(q) ||
        record.pj.toLowerCase().includes(q) ||
        record.tanggal.toLowerCase().includes(q) ||
        displayDate.dateText.toLowerCase().includes(q)
      );
    });
  }, [enrichedReversed, searchQuery, bidangFilter, sifatFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, safePage]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    bidangFilter !== "ALL" ||
    sifatFilter !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setBidangFilter("ALL");
    setSifatFilter("ALL");
    setPage(1);
  };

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

  return (
    <div className="flex flex-col rounded-b-2xl bg-white">
      {/* Post-Save Quick Copy Banner */}
      {recentlySaved && recentlySaved.length > 0 && (
        <div className="border-b border-emerald-200/80 bg-emerald-50/75 px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div className="text-xs leading-relaxed text-emerald-950">
                <p className="font-bold">
                  {recentlySaved.length} nomor surat baru berhasil dikirim ke
                  Spreadsheet.
                </p>
                <p className="font-mono text-[11px] font-medium text-emerald-800">
                  {recentlySaved[0].noSurat}
                  {recentlySaved.length > 1
                    ? ` s/d ${recentlySaved[recentlySaved.length - 1].noSurat}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  triggerCopy(
                    "recent-numbers",
                    formatCopyText(recentlySaved, "numbers-only"),
                    `${recentlySaved.length} nomor surat baru disalin.`
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                {copiedKey === "recent-numbers" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Salin Nomor</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  triggerCopy(
                    "recent-full",
                    formatCopyText(recentlySaved, "with-destination"),
                    `${recentlySaved.length} nomor + tujuan baru disalin.`
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                {copiedKey === "recent-full" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <ClipboardList
                      className="h-3.5 w-3.5 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span>Salin + Tujuan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onDismissRecentlySaved}
                aria-label="Tutup banner salin cepat"
                className="cursor-pointer rounded-lg p-1.5 text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="space-y-3 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nomor surat, tujuan, perihal, atau PJ..."
              aria-label="Cari riwayat surat"
              className="w-full rounded-xl border border-slate-200/90 bg-white py-2 pr-9 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/12"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                aria-label="Hapus kata kunci pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <select
              value={bidangFilter}
              onChange={(e) => {
                setBidangFilter(e.target.value as BidangCode | "ALL");
                setPage(1);
              }}
              aria-label="Filter berdasarkan bidang"
              className="cursor-pointer rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/12"
            >
              <option value="ALL">Semua Bidang</option>
              {BIDANG_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.shortLabel} ({opt.value})
                </option>
              ))}
            </select>

            <select
              value={sifatFilter}
              onChange={(e) => {
                setSifatFilter(e.target.value as SifatCode | "ALL");
                setPage(1);
              }}
              aria-label="Filter berdasarkan sifat surat"
              className="cursor-pointer rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/12"
            >
              <option value="ALL">Semua Sifat</option>
              <option value="01">Internal (01)</option>
              <option value="02">Eksternal (02)</option>
            </select>
          </div>
        </div>

        {/* Result Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <span>
            Menampilkan{" "}
            <strong className="font-bold text-slate-800">
              {filteredRows.length}
            </strong>{" "}
            dari{" "}
            <strong className="font-bold text-slate-800">
              {records.length}
            </strong>{" "}
            dokumen
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative min-h-[380px]">
        {/* Error State (when fetch fails and no cached rows) */}
        {!isLoading && connectionStatus === "error" && records.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-900">
              Gagal Mengambil Data dari Spreadsheet
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Pastikan koneksi internet stabil atau Google Apps Script sedang
              dapat diakses, lalu coba sinkronkan ulang.
            </p>
            <button
              type="button"
              onClick={onRetryFetch}
              className="btn-tactile-subtle mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Coba Muat Ulang
            </button>
          </div>
        ) : isLoading && records.length === 0 ? (
          /* Initial Skeleton Loading */
          <div className="divide-y divide-slate-100 p-4 sm:p-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-2">
                  <div className="h-5 w-52 animate-pulse rounded-md bg-slate-200/80" />
                  <div className="h-3.5 w-72 animate-pulse rounded-md bg-slate-100" />
                </div>
                <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        ) : filteredRows.length === 0 ? (
          /* Empty Archive or Empty Search Result */
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-800">
              {hasActiveFilters
                ? "Tidak ada surat yang cocok dengan filter"
                : "Belum ada riwayat surat"}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              {hasActiveFilters
                ? "Coba ubah kata kunci pencarian atau hapus filter bidang dan sifat untuk melihat semua arsip."
                : "Surat yang berhasil disimpan ke Google Sheets akan langsung muncul di sini."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-tactile-subtle mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-slate-800"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Pencarian & Filter
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Subtle refreshing overlay when syncing with existing rows */}
            {isLoading && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-center bg-white/70 py-2 backdrop-blur-[2px]">
                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
                  <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
                  Menyinkronkan data terbaru...
                </span>
              </div>
            )}

            {/* DESKTOP TABLE VIEW */}
            <div className="thin-scrollbar hidden overflow-x-auto md:block">
              <table className="w-full min-w-[800px] border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-slate-200/90 bg-slate-50/95 backdrop-blur-sm">
                  <tr>
                    <th className="w-11 px-2.5 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      No
                    </th>
                    <th className="px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Nomor Surat
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tanggal
                    </th>
                    <th className="min-w-[150px] px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tujuan
                    </th>
                    <th className="min-w-[170px] px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Perihal
                    </th>
                    <th className="min-w-[105px] px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      PJ
                    </th>
                    <th className="w-20 px-3 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedRows.map(({ record, meta, displayDate, rowKey }) => {
                    const isCopied = copiedKey === rowKey;
                    const bidangOpt = getBidangOption(meta.bidang);

                    return (
                      <tr
                        key={rowKey}
                        className="group transition-colors hover:bg-slate-50/90"
                      >
                        <td className="px-3 py-3.5 text-center align-top font-mono text-xs font-bold text-slate-400 tabular-nums">
                          {record.no}
                        </td>
                        <td className="px-3.5 py-3.5 align-top">
                          <div className="space-y-1.5">
                            <code className="inline-block whitespace-nowrap rounded-lg border border-slate-200/90 bg-white px-2 py-1 font-mono text-xs font-bold text-navy-950 shadow-2xs group-hover:border-indigo-200">
                              {record.noSurat}
                            </code>
                            <div className="flex flex-wrap items-center gap-1">
                              {bidangOpt && (
                                <span
                                  className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-bold ${bidangOpt.badgeClass}`}
                                >
                                  {bidangOpt.shortLabel}
                                </span>
                              )}
                              {meta.sifat && (
                                <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {meta.sifat === "01"
                                    ? "Internal"
                                    : "Eksternal"}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3.5 align-top font-mono text-xs font-semibold text-slate-700">
                          <div>{displayDate.dateText}</div>
                          {displayDate.timeText && (
                            <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                              {displayDate.timeText} WIB
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 align-top">
                          <p className="whitespace-normal break-words text-xs font-bold leading-relaxed text-slate-900 sm:text-[13px]">
                            {record.tujuan || "-"}
                          </p>
                        </td>
                        <td className="px-3.5 py-3.5 align-top">
                          <p className="whitespace-normal break-words text-xs font-medium leading-relaxed text-slate-600">
                            {record.perihal || "-"}
                          </p>
                        </td>
                        <td className="px-3.5 py-3.5 align-top">
                          <span className="inline-block whitespace-normal break-words rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold leading-snug text-slate-700">
                            {record.pj || "-"}
                          </span>
                        </td>
                        <td className="px-3.5 py-3.5 text-right align-top">
                          <button
                            type="button"
                            onClick={() =>
                              triggerCopy(
                                rowKey,
                                record.noSurat,
                                `Nomor ${record.noSurat} disalin.`
                              )
                            }
                            aria-label={`Salin nomor surat ${record.noSurat}`}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                              isCopied
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARD LIST VIEW */}
            <div className="divide-y divide-slate-100 md:hidden">
              {paginatedRows.map(({ record, meta, displayDate, rowKey }) => {
                const isCopied = copiedKey === rowKey;
                const bidangOpt = getBidangOption(meta.bidang);

                return (
                  <article key={rowKey} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                          #{record.no}
                        </span>
                        {bidangOpt && (
                          <span
                            className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-bold ${bidangOpt.badgeClass}`}
                          >
                            {bidangOpt.shortLabel}
                          </span>
                        )}
                        {meta.sifat && (
                          <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {meta.sifat === "01" ? "Internal" : "Eksternal"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 py-2">
                      <code className="min-w-0 break-all font-mono text-xs font-bold text-navy-950">
                        {record.noSurat}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          triggerCopy(
                            rowKey,
                            record.noSurat,
                            `Nomor ${record.noSurat} disalin.`
                          )
                        }
                        aria-label={`Salin nomor surat ${record.noSurat}`}
                        className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isCopied
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>

                    <dl className="grid grid-cols-1 gap-2.5 text-xs">
                      <div>
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Tujuan
                        </dt>
                        <dd className="mt-0.5 whitespace-normal break-words text-sm font-bold leading-snug text-slate-900">
                          {record.tujuan || "-"}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Perihal
                        </dt>
                        <dd className="mt-0.5 whitespace-normal break-words font-medium leading-relaxed text-slate-600">
                          {record.perihal || "-"}
                        </dd>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-2">
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Tanggal
                          </dt>
                          <dd className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                            {displayDate.dateText}
                            {displayDate.timeText && (
                              <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                                {displayDate.timeText}
                              </span>
                            )}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            PJ
                          </dt>
                          <dd className="mt-0.5 whitespace-normal break-words text-xs font-semibold text-slate-700">
                            {record.pj || "-"}
                          </dd>
                        </div>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Pagination Footer */}
      {filteredRows.length > PAGE_SIZE && (
        <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:px-5">
          <span className="text-xs font-semibold text-slate-500">
            Halaman{" "}
            <strong className="font-bold text-slate-800">{safePage}</strong>{" "}
            dari{" "}
            <strong className="font-bold text-slate-800">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-tactile-subtle inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn-tactile-subtle inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
