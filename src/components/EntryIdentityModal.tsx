"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  History,
  Loader2,
  Trash2,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  countDraftRecipients,
  formatDraftClock,
  type SavedFormDraft,
} from "@/lib/storage";

interface EntryIdentityModalProps {
  open: boolean;
  isHydrated: boolean;
  canCancel: boolean;
  savedPj: string;
  recoveredDraft: SavedFormDraft | null;
  onDiscardDraft: () => void;
  onCancel: () => void;
  onSubmitIdentity: (name: string, restoreDraft: boolean) => void;
}

export function EntryIdentityModal({
  open,
  isHydrated,
  canCancel,
  savedPj,
  recoveredDraft,
  onDiscardDraft,
  onCancel,
  onSubmitIdentity,
}: EntryIdentityModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={() => {
        if (canCancel) onCancel();
      }}
    >
      {!isHydrated ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Memuat sesi"
          className="surface-elevated flex w-full max-w-md flex-col items-center justify-center gap-3 rounded-3xl px-6 py-12 text-center"
        >
          <Loader2
            className="h-6 w-6 animate-spin text-navy-900"
            aria-hidden="true"
          />
          <p className="text-xs font-semibold text-slate-600">
            Memeriksa sesi terakhir...
          </p>
        </div>
      ) : (
        <EntryIdentityFormContent
          key={`${savedPj}-${canCancel ? "switch" : "gate"}`}
          canCancel={canCancel}
          savedPj={savedPj}
          recoveredDraft={recoveredDraft}
          onDiscardDraft={onDiscardDraft}
          onCancel={onCancel}
          onSubmitIdentity={onSubmitIdentity}
        />
      )}
    </div>
  );
}

interface EntryIdentityFormContentProps {
  canCancel: boolean;
  savedPj: string;
  recoveredDraft: SavedFormDraft | null;
  onDiscardDraft: () => void;
  onCancel: () => void;
  onSubmitIdentity: (name: string, restoreDraft: boolean) => void;
}

function EntryIdentityFormContent({
  canCancel,
  savedPj,
  recoveredDraft,
  onDiscardDraft,
  onCancel,
  onSubmitIdentity,
}: EntryIdentityFormContentProps) {
  const [nameInput, setNameInput] = useState(savedPj);
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCancelRef = useRef(onCancel);
  const canCancelRef = useRef(canCancel);
  const initialSavedPjRef = useRef(savedPj);

  useEffect(() => {
    onCancelRef.current = onCancel;
    canCancelRef.current = canCancel;
  }, [onCancel, canCancel]);

  // Run initial focus, scroll lock, and keyboard listeners ONCE per modal mount
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      if (initialSavedPjRef.current) {
        inputRef.current?.select();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && canCancelRef.current) {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      if (canCancelRef.current) {
        previouslyFocused?.focus();
      }
    };
  }, []);

  const trimmedName = nameInput.trim();
  const isReturningSameUser =
    Boolean(savedPj) &&
    trimmedName.toLowerCase() === savedPj.trim().toLowerCase();
  const draftRecipientCount = recoveredDraft
    ? countDraftRecipients(recoveredDraft.tujuanBulk)
    : 0;
  const draftClock = recoveredDraft
    ? formatDraftClock(recoveredDraft.updatedAt)
    : "";

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) {
      setErrorMsg("Masukkan namamu terlebih dahulu.");
      inputRef.current?.focus();
      return;
    }
    setErrorMsg("");
    onSubmitIdentity(trimmedName, Boolean(recoveredDraft));
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-identity-title"
      aria-describedby="entry-identity-desc"
      onClick={(e) => e.stopPropagation()}
      className="animate-modal-enter surface-elevated max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl"
    >
      {/* Top Brand Banner */}
      <div className="border-b border-slate-200/80 bg-slate-50/80 px-6 pt-6 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <BrandMark />
            <div>
              <span className="inline-flex items-center rounded-md border border-navy-900/15 bg-navy-900/6 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-navy-900">
                SURAT EM26 • EMAILKOMP
              </span>
              <h2
                id="entry-identity-title"
                className="mt-1 text-lg font-extrabold tracking-tight text-navy-950"
              >
                {canCancel
                  ? "Ganti Identitas Pembuat Surat"
                  : "Siapa yang membuat surat?"}
              </h2>
            </div>
          </div>

          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Tutup dialog"
              className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p
          id="entry-identity-desc"
          className="mt-2.5 text-xs font-medium leading-relaxed text-slate-600"
        >
          Masukkan namamu untuk mengisi kolom{" "}
          <strong className="font-bold text-slate-800">PJ</strong> secara
          otomatis. Kamu tetap bisa mengubahnya lagi di formulir kapan saja.
        </p>
      </div>

      {/* Form Area */}
      <form onSubmit={handleFormSubmit} noValidate className="space-y-4 p-6">
        {/* Returning user indicator */}
        {savedPj && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-2 text-indigo-950">
              <UserCheck
                className="h-4 w-4 shrink-0 text-indigo-600"
                aria-hidden="true"
              />
              <span className="truncate font-medium">
                Terakhir dipakai:{" "}
                <strong className="font-bold">{savedPj}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setNameInput("");
                setErrorMsg("");
                inputRef.current?.focus();
              }}
              className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-[11px] font-bold text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              Ganti Nama
            </button>
          </div>
        )}

        {/* Name Input */}
        <div className="space-y-1.5">
          <label
            htmlFor="entry-pj-name"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
          >
            <UserRound
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            Nama Pembuat (PJ)
            <span className="text-rose-600" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={inputRef}
            id="entry-pj-name"
            type="text"
            autoComplete="name"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (errorMsg && e.target.value.trim()) {
                setErrorMsg("");
              }
            }}
            placeholder="Contoh: Abimanyu"
            aria-invalid={Boolean(errorMsg)}
            aria-describedby={errorMsg ? "entry-pj-error" : "entry-pj-hint"}
            className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none transition-all focus:ring-4 ${
              errorMsg
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12"
                : "border-slate-200/90 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/12"
            }`}
          />
          {errorMsg ? (
            <p
              id="entry-pj-error"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              {errorMsg}
            </p>
          ) : (
            <p id="entry-pj-hint" className="text-[11px] font-medium text-slate-500">
              Nama tersimpan di browser ini agar mudah dilanjutkan jika halaman
              ter-refresh atau sinyal terputus.
            </p>
          )}
        </div>

        {/* Auto-Recovery Draft Card */}
        {!canCancel && recoveredDraft && (
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/75 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <History className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-950">
                    Draft sesi sebelumnya terdeteksi
                    {draftClock ? ` (${draftClock})` : ""}
                  </p>
                  <p className="mt-0.5 break-words text-[11px] font-medium leading-relaxed text-amber-900/90">
                    {recoveredDraft.perihal.trim() ? (
                      <>
                        Perihal:{" "}
                        <strong className="font-semibold">
                          {recoveredDraft.perihal.trim()}
                        </strong>
                      </>
                    ) : (
                      "Perihal belum diisi"
                    )}
                    {draftRecipientCount > 0
                      ? ` • ${draftRecipientCount} tujuan surat`
                      : ""}
                  </p>
                  <p className="mt-1 text-[11px] text-amber-800/80">
                    Otomatis dipulihkan saat kamu masuk ke workspace.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDiscardDraft}
                title="Hapus draft lama dan mulai kosong"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-amber-300/80 bg-white px-2 py-1 text-[11px] font-bold text-amber-900 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Hapus
              </button>
            </div>
          </div>
        )}

        {/* Submit CTA */}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-tactile-subtle cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold text-slate-700"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            className="btn-tactile-navy flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span className="truncate">
              {canCancel
                ? "Simpan Perubahan PJ"
                : isReturningSameUser
                ? `Lanjutkan sebagai ${trimmedName}`
                : "Masuk ke Workspace"}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
