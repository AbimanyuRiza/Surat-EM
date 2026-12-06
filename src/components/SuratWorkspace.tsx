"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Database,
  Layers,
  Maximize2,
  Minimize2,
  PenSquare,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ConfirmSaveModal } from "@/components/ConfirmSaveModal";
import { EntryIdentityModal } from "@/components/EntryIdentityModal";
import { HistoryPanel } from "@/components/HistoryPanel";
import {
  LetterForm,
  type FormValidationErrors,
} from "@/components/LetterForm";
import { LivePreviewPanel } from "@/components/LivePreviewPanel";
import { RealtimeClock } from "@/components/RealtimeClock";
import { StatsStrip } from "@/components/StatsStrip";
import { ToastBanner } from "@/components/ToastBanner";
import {
  SCRIPT_URL,
  buildLetterNumber,
  countLettersInCurrentMonth,
  formatLetterDate,
  generatePreviewLetters,
  getInputDateFromDate,
  getNextSequenceNumber,
  getTodayInputDate,
  normalizeIncomingRecords,
  parseDateInput,
  toAppsScriptPayload,
} from "@/lib/letter-utils";
import {
  clearFormDraft,
  loadFormDraft,
  loadLastPj,
  saveFormDraft,
  saveLastPj,
  type SavedFormDraft,
} from "@/lib/storage";
import type {
  BidangCode,
  ConnectionStatus,
  LetterPayload,
  LetterRecord,
  SifatCode,
  ToastMessage,
  WorkspaceTab,
} from "@/types/letter";

export function SuratWorkspace() {
  // Server / Spreadsheet data states
  const [riwayatSurat, setRiwayatSurat] = useState<LetterRecord[]>([]);
  const [hasLoadedArchive, setHasLoadedArchive] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("loading");
  const [isLoadingFetch, setIsLoadingFetch] = useState(true);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isCheckingLatest, setIsCheckingLatest] = useState(false);
  const [sequenceShiftNotice, setSequenceShiftNotice] = useState<string | null>(
    null
  );

  // Workspace UI states
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("preview");
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [recentlySaved, setRecentlySaved] = useState<LetterPayload[] | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  // Entry identity & localStorage recovery states
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasEnteredSession, setHasEnteredSession] = useState(false);
  const [isIdentityModalOpen, setIsIdentityModalOpen] = useState(true);
  const [savedPj, setSavedPj] = useState("");
  const [recoveredDraft, setRecoveredDraft] = useState<SavedFormDraft | null>(
    null
  );

  // Real-time current date string (YYYY-MM-DD), updated only when calendar day rolls over
  const [tanggal, setTanggal] = useState<string>("");

  // Form states
  const [perihal, setPerihal] = useState<string>("");
  const [pj, setPj] = useState<string>("");
  const [bidang, setBidang] = useState<BidangCode>("SB");
  const [sifat, setSifat] = useState<SifatCode>("01");
  const [tujuanBulk, setTujuanBulk] = useState<string>("");
  const [formErrors, setFormErrors] = useState<FormValidationErrors>({});

  const showToast = useCallback(
    (message: string, type: ToastMessage["type"] = "success") => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, type });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  const scrollToTop = useCallback(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, []);

  const fetchRiwayat = useCallback(
    async (options?: {
      notifyOnError?: boolean;
      notifyOnSuccess?: boolean;
    }): Promise<LetterRecord[] | null> => {
      const notifyOnError = options?.notifyOnError ?? true;
      const notifyOnSuccess = options?.notifyOnSuccess ?? false;

      setIsLoadingFetch(true);
      setConnectionStatus("loading");

      try {
        const response = await fetch(SCRIPT_URL, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Google Apps Script merespons HTTP ${response.status}`
          );
        }

        const rawData: unknown = await response.json();
        if (!Array.isArray(rawData)) {
          throw new Error("Format respons Spreadsheet tidak valid (bukan array).");
        }

        const normalized = normalizeIncomingRecords(rawData);
        setRiwayatSurat(normalized);
        setHasLoadedArchive(true);
        setConnectionStatus("connected");

        const syncedNow = new Date();
        setLastSyncedTime(
          `${String(syncedNow.getHours()).padStart(2, "0")}:${String(
            syncedNow.getMinutes()
          ).padStart(2, "0")}`
        );

        if (notifyOnSuccess) {
          showToast("Data berhasil disinkronkan dari Spreadsheet.", "info");
        }
        return normalized;
      } catch (error) {
        console.error("[SuratWorkspace] Gagal mengambil data riwayat surat:", error);
        setConnectionStatus("error");
        if (notifyOnError) {
          showToast(
            "Gagal terhubung ke Google Sheets. Coba muat ulang.",
            "error"
          );
        }
        return null;
      } finally {
        setIsLoadingFetch(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    setTanggal(getTodayInputDate());
    setSavedPj(loadLastPj());
    setRecoveredDraft(loadFormDraft());
    setIsHydrated(true);
    void fetchRiwayat({ notifyOnError: true });

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
    };
  }, [fetchRiwayat]);

  // Auto-save form draft to localStorage while user is inside workspace
  useEffect(() => {
    if (!hasEnteredSession) return;
    saveFormDraft({
      perihal,
      bidang,
      sifat,
      tujuanBulk,
    });
  }, [hasEnteredSession, perihal, bidang, sifat, tujuanBulk]);

  const handleSubmitIdentity = (name: string, restoreDraft: boolean) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    saveLastPj(trimmed);
    setSavedPj(trimmed);
    setPj(trimmed);
    setFormErrors((prev) => ({ ...prev, pj: undefined }));

    if (!hasEnteredSession && restoreDraft && recoveredDraft) {
      setPerihal(recoveredDraft.perihal);
      setBidang(recoveredDraft.bidang);
      setSifat(recoveredDraft.sifat);
      setTujuanBulk(recoveredDraft.tujuanBulk);
      setRecoveredDraft(null);
      showToast("Draft sesi sebelumnya berhasil dipulihkan.", "info");
    }

    setHasEnteredSession(true);
    setIsIdentityModalOpen(false);
  };

  const handleDiscardRecoveredDraft = () => {
    clearFormDraft();
    setRecoveredDraft(null);
    showToast("Draft sebelumnya dihapus.", "info");
  };

  const startNoUrut = useMemo(
    () => getNextSequenceNumber(riwayatSurat),
    [riwayatSurat]
  );

  const thisMonthCount = useMemo(
    () => countLettersInCurrentMonth(riwayatSurat),
    [riwayatSurat]
  );

  const generatedLetters = useMemo(
    () =>
      generatePreviewLetters({
        tujuanBulk,
        perihal,
        pj,
        bidang,
        sifat,
        tanggal,
        startNoUrut,
      }),
    [tujuanBulk, perihal, pj, bidang, sifat, tanggal, startNoUrut]
  );

  const sampleNextCode = useMemo(() => {
    const parsed = parseDateInput(tanggal);
    if (!parsed) return `${String(startNoUrut).padStart(3, "0")}/UNS27.21/...`;
    return buildLetterNumber({
      urut: startNoUrut,
      bidang,
      sifat,
      monthIndex: parsed.monthIndex,
      year: parsed.year,
    }).noSurat;
  }, [startNoUrut, bidang, sifat, tanggal]);

  const validateForm = (): FormValidationErrors => {
    const nextErrors: FormValidationErrors = {};
    if (!perihal.trim()) {
      nextErrors.perihal = "Perihal surat wajib diisi terlebih dahulu.";
    }
    if (!pj.trim()) {
      nextErrors.pj = "Nama PJ wajib diisi.";
    }
    if (generatedLetters.length === 0) {
      nextErrors.tujuanBulk =
        "Masukkan minimal satu tujuan surat (1 baris = 1 surat).";
    }
    return nextErrors;
  };

  const handleRequestSave = async () => {
    if (!hasLoadedArchive || connectionStatus === "error") {
      showToast(
        "Nomor urut terbaru belum tersinkronisasi dari Spreadsheet. Klik Sinkronkan dulu.",
        "error"
      );
      return;
    }

    const nextErrors = validateForm();
    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      showToast("Lengkapi kolom yang masih kosong sebelum menyimpan.", "error");
      const firstErrorFieldId = nextErrors.perihal
        ? "field-perihal"
        : nextErrors.pj
        ? "field-pj"
        : "field-tujuan";
      document.getElementById(firstErrorFieldId)?.focus();
      return;
    }

    const prevStartNo = startNoUrut;
    setSequenceShiftNotice(null);
    setIsConfirmOpen(true);
    setIsCheckingLatest(true);

    const latestRecords = await fetchRiwayat({ notifyOnError: false });
    setIsCheckingLatest(false);

    if (!latestRecords) {
      setIsConfirmOpen(false);
      showToast(
        "Gagal memverifikasi nomor terbaru dari Spreadsheet. Cek koneksi lalu coba lagi.",
        "error"
      );
      return;
    }

    const latestStartNo = getNextSequenceNumber(latestRecords);
    if (latestStartNo !== prevStartNo) {
      setSequenceShiftNotice(
        `Nomor urut diperbarui otomatis dari #${String(prevStartNo).padStart(
          3,
          "0"
        )} menjadi #${String(latestStartNo).padStart(
          3,
          "0"
        )} karena ada surat baru yang lebih dulu masuk ke Spreadsheet.`
      );
    }
  };

  const handleConfirmSave = async () => {
    if (generatedLetters.length === 0 || isSaving || isCheckingLatest) return;

    const displayedStartNo = startNoUrut;
    setIsSaving(true);

    try {
      // Final pre-submit freshness check to reduce concurrent collisions
      const latestRecords = await fetchRiwayat({ notifyOnError: false });
      if (!latestRecords) {
        showToast(
          "Koneksi terputus saat memverifikasi nomor terbaru. Data belum dikirim.",
          "error"
        );
        return;
      }

      const finalStartNo = getNextSequenceNumber(latestRecords);
      const liveTanggal = getInputDateFromDate(new Date());
      const freshLetters = generatePreviewLetters({
        tujuanBulk,
        perihal,
        pj,
        bidang,
        sifat,
        tanggal: liveTanggal,
        startNoUrut: finalStartNo,
      });
      const payload = toAppsScriptPayload(freshLetters);

      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
      });

      setIsConfirmOpen(false);
      setSequenceShiftNotice(null);
      setRecentlySaved(payload);
      clearFormDraft();
      setTujuanBulk("");
      setPerihal("");
      setFormErrors({});
      setActiveTab("database");
      setIsLoadingFetch(true);
      setConnectionStatus("loading");
      scrollToTop();

      if (finalStartNo !== displayedStartNo) {
        showToast(
          `Nomor disesuaikan ke #${String(finalStartNo).padStart(
            3,
            "0"
          )} agar tidak bentrok — ${payload.length} surat terkirim!`,
          "success"
        );
      } else {
        showToast(
          `${payload.length} nomor surat dikirim ke Spreadsheet!`,
          "success"
        );
      }

      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
      refreshTimerRef.current = window.setTimeout(() => {
        void fetchRiwayat({ notifyOnError: true });
      }, 1500);
    } catch (error) {
      console.error("[SuratWorkspace] Gagal mengirim data ke Apps Script:", error);
      showToast(
        "Gagal mengirim data karena kendala jaringan. Coba lagi.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemovePreviewLine = (sourceLineIndex: number) => {
    const rawLines = tujuanBulk.split(/\r?\n/);
    if (sourceLineIndex < 0 || sourceLineIndex >= rawLines.length) return;
    rawLines.splice(sourceLineIndex, 1);
    setTujuanBulk(rawLines.join("\n"));
  };

  const isInitialLoading = isLoadingFetch && riwayatSurat.length === 0;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Top Sticky Application Header */}
      <header
        aria-hidden={!hasEnteredSession}
        className={`sticky top-0 z-30 border-b border-slate-200/90 bg-white/88 backdrop-blur-md transition-opacity ${
          !hasEnteredSession ? "pointer-events-none select-none" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand Identity */}
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-extrabold tracking-tight text-navy-950 sm:text-lg">
                  Surat EM26
                </h1>
                <span className="hidden rounded-md border border-navy-900/15 bg-navy-900/6 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-navy-900 sm:inline-flex">
                  UNS27.21
                </span>
              </div>
              <p className="truncate text-xs font-medium text-slate-500">
                Administrasi Penomoran Surat • Emailkomp SV UNS
              </p>
            </div>
          </div>

          {/* Real-time Clock, Active PJ & Unified Sync Control */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Desktop / Tablet Real-time Date & Clock (isolated component to avoid workspace re-renders) */}
            <RealtimeClock variant="desktop" onDateChange={setTanggal} />

            <span
              className="hidden h-5 w-px bg-slate-200 md:block"
              aria-hidden="true"
            />

            {hasEnteredSession && pj.trim() && (
              <button
                type="button"
                onClick={() => setIsIdentityModalOpen(true)}
                title="Klik untuk mengganti nama PJ aktif"
                className="hidden max-w-[160px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-950 md:inline-flex"
              >
                <UserRound
                  className="h-3.5 w-3.5 shrink-0 text-indigo-600"
                  aria-hidden="true"
                />
                <span className="truncate">{pj.trim()}</span>
              </button>
            )}

            {/* Unified Connection Status + Sync Trigger */}
            <button
              type="button"
              disabled={isLoadingFetch}
              onClick={() => void fetchRiwayat({ notifyOnSuccess: true })}
              aria-label="Sinkronkan ulang data dari Spreadsheet"
              title={
                connectionStatus === "connected"
                  ? `Terhubung ke Google Sheets${
                      lastSyncedTime ? ` (terakhir ${lastSyncedTime})` : ""
                    } — klik untuk sinkronkan ulang`
                  : connectionStatus === "error"
                  ? "Gagal terhubung — klik untuk coba lagi"
                  : "Sedang menyinkronkan dengan Google Sheets..."
              }
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                connectionStatus === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  : "btn-tactile-subtle text-slate-700"
              }`}
            >
              {connectionStatus === "error" ? (
                <AlertCircle
                  className="h-3.5 w-3.5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
              ) : (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    connectionStatus === "connected"
                      ? "bg-emerald-500"
                      : "animate-pulse bg-amber-500"
                  }`}
                  aria-hidden="true"
                />
              )}

              <span className="hidden sm:inline">
                {connectionStatus === "connected"
                  ? "Sinkron"
                  : connectionStatus === "error"
                  ? "Coba Lagi"
                  : "Memuat..."}
              </span>

              {connectionStatus === "connected" && lastSyncedTime && (
                <span className="hidden font-mono text-[11px] font-medium text-slate-400 lg:inline">
                  {lastSyncedTime}
                </span>
              )}

              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 ${
                  isLoadingFetch
                    ? "animate-spin text-indigo-600"
                    : connectionStatus === "error"
                    ? "text-rose-600"
                    : "text-slate-400"
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Mobile Real-time Date & Time Bar (visible only below sm breakpoint) */}
        <RealtimeClock variant="mobile" />
      </header>

      {/* Main Content Container */}
      <main
        aria-hidden={!hasEnteredSession}
        className={`mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 ${
          !hasEnteredSession ? "pointer-events-none select-none" : ""
        }`}
      >
        {/* Top KPI Metrics Strip */}
        <StatsStrip
          nextNoUrut={startNoUrut}
          sampleNextCode={sampleNextCode}
          totalArchive={riwayatSurat.length}
          thisMonthCount={thisMonthCount}
          queueCount={generatedLetters.length}
          isLoadingInitial={isInitialLoading}
        />

        {/* Mobile Quick Section Switcher (visible below lg breakpoint) */}
        <div
          role="tablist"
          aria-label="Mode tampilan mobile"
          className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "preview"}
            onClick={() => {
              setActiveTab("preview");
              scrollToTop();
            }}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
              activeTab === "preview"
                ? "bg-navy-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buat &amp; Preview</span>
            {generatedLetters.length > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  activeTab === "preview"
                    ? "bg-white/20 text-white"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {generatedLetters.length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "database"}
            onClick={() => {
              setActiveTab("database");
              scrollToTop();
            }}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
              activeTab === "database"
                ? "bg-navy-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Riwayat Arsip</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                activeTab === "database"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {riwayatSurat.length}
            </span>
          </button>
        </div>

        {/* Main Workspace Grid (always side-by-side on desktop unless user clicks Perluas on Riwayat) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Column: Composer Form (always visible beside preview & database on desktop unless expanded) */}
          <div
            className={`lg:col-span-4 ${
              activeTab === "database"
                ? isHistoryExpanded
                  ? "hidden"
                  : "hidden lg:block"
                : "block"
            }`}
          >
            <LetterForm
              perihal={perihal}
              tanggal={tanggal}
              pj={pj}
              bidang={bidang}
              sifat={sifat}
              tujuanBulk={tujuanBulk}
              nextNoUrut={startNoUrut}
              generatedCount={generatedLetters.length}
              isSaving={isSaving}
              connectionStatus={connectionStatus}
              hasLoadedArchive={hasLoadedArchive}
              errors={formErrors}
              onPerihalChange={(val) => {
                setPerihal(val);
                if (formErrors.perihal && val.trim()) {
                  setFormErrors((prev) => ({ ...prev, perihal: undefined }));
                }
              }}
              onPjChange={(val) => {
                setPj(val);
                if (val.trim()) {
                  saveLastPj(val);
                  setSavedPj(val.trim());
                }
                if (formErrors.pj && val.trim()) {
                  setFormErrors((prev) => ({ ...prev, pj: undefined }));
                }
              }}
              onBidangChange={setBidang}
              onSifatChange={setSifat}
              onTujuanBulkChange={(val) => {
                setTujuanBulk(val);
                if (formErrors.tujuanBulk && val.trim()) {
                  setFormErrors((prev) => ({ ...prev, tujuanBulk: undefined }));
                }
              }}
              onRequestSave={() => void handleRequestSave()}
            />
          </div>

          {/* Right Panel: Live Preview & History Database (side-by-side by default, expandable on demand) */}
          <section
            aria-label="Preview dan riwayat surat"
            className={`surface-card flex flex-col overflow-hidden rounded-2xl ${
              activeTab === "database" && isHistoryExpanded
                ? "lg:col-span-12"
                : "lg:col-span-8"
            }`}
          >
            {/* Mobile Section Label (avoids duplicating the mobile switcher above) */}
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3 lg:hidden">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-950">
                {activeTab === "preview" ? (
                  <>
                    <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                    <span>Live Preview</span>
                    {generatedLetters.length > 0 && (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                        {generatedLetters.length}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                    <span>Riwayat Database</span>
                    <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                      {riwayatSurat.length}
                    </span>
                  </>
                )}
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                {activeTab === "preview" ? "Belum disimpan" : "Terbaru di atas"}
              </span>
            </div>

            {/* Desktop Tab Header (hidden on mobile) */}
            <div className="hidden flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-5 py-3 lg:flex">
              <div
                role="tablist"
                aria-label="Panel output surat"
                className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/80 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "preview"}
                  onClick={() => {
                    setActiveTab("preview");
                    setIsHistoryExpanded(false);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    activeTab === "preview"
                      ? "bg-white text-navy-950 shadow-[0_1px_3px_rgba(15,23,42,0.09)] ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Layers
                    className={`h-4 w-4 ${
                      activeTab === "preview"
                        ? "text-indigo-600"
                        : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span>Live Preview</span>
                  {generatedLetters.length > 0 && (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                      {generatedLetters.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "database"}
                  onClick={() => setActiveTab("database")}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    activeTab === "database"
                      ? "bg-white text-navy-950 shadow-[0_1px_3px_rgba(15,23,42,0.09)] ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Database
                    className={`h-4 w-4 ${
                      activeTab === "database"
                        ? "text-indigo-600"
                        : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span>Riwayat Database</span>
                  <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                    {riwayatSurat.length}
                  </span>
                </button>
              </div>

              {activeTab === "database" ? (
                <button
                  type="button"
                  onClick={() => setIsHistoryExpanded((prev) => !prev)}
                  className="btn-tactile-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  {isHistoryExpanded ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>Tampilkan Form</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>Perluas Tabel</span>
                    </>
                  )}
                </button>
              ) : (
                <span className="hidden text-xs font-medium text-slate-400 xl:inline">
                  Nomor belum tercatat sebelum disimpan
                </span>
              )}
            </div>

            {/* Active Tab Panel */}
            {activeTab === "preview" ? (
              <LivePreviewPanel
                letters={generatedLetters}
                onRemoveLine={handleRemovePreviewLine}
                onCopySuccess={(msg) => showToast(msg, "info")}
                onCopyError={() =>
                  showToast("Tidak dapat menyalin ke clipboard browser.", "error")
                }
              />
            ) : (
              <HistoryPanel
                records={riwayatSurat}
                isLoading={isLoadingFetch}
                connectionStatus={connectionStatus}
                recentlySaved={recentlySaved}
                onDismissRecentlySaved={() => setRecentlySaved(null)}
                onRetryFetch={() => void fetchRiwayat({ notifyOnSuccess: true })}
                onCopySuccess={(msg) => showToast(msg, "info")}
                onCopyError={() =>
                  showToast("Tidak dapat menyalin ke clipboard browser.", "error")
                }
              />
            )}
          </section>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="mt-auto border-t border-slate-200/70 bg-white/60 py-4">
        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-2 px-4 text-xs font-medium text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>
            Surat EM26 • Sekretaris Umum Emailkomp Sekolah Vokasi UNS
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Sinkronisasi langsung dengan Google Sheets
          </span>
        </div>
      </footer>

      {/* Entry Identity Gate & Auto-Recovery Modal */}
      <EntryIdentityModal
        open={isIdentityModalOpen}
        isHydrated={isHydrated}
        canCancel={hasEnteredSession}
        savedPj={savedPj}
        recoveredDraft={recoveredDraft}
        onDiscardDraft={handleDiscardRecoveredDraft}
        onCancel={() => setIsIdentityModalOpen(false)}
        onSubmitIdentity={handleSubmitIdentity}
      />

      {/* Accessible Confirmation Modal */}
      <ConfirmSaveModal
        open={isConfirmOpen}
        isSaving={isSaving}
        isCheckingLatest={isCheckingLatest}
        sequenceShiftNotice={sequenceShiftNotice}
        letters={generatedLetters}
        perihal={perihal.trim()}
        pj={pj.trim()}
        bidang={bidang}
        sifat={sifat}
        formattedDate={formatLetterDate(tanggal)}
        onClose={() => {
          setIsConfirmOpen(false);
          setSequenceShiftNotice(null);
        }}
        onConfirm={() => void handleConfirmSave()}
      />
    </div>
  );
}
