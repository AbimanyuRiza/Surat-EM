export function BrandMark() {
  return (
    <div
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#28477b] to-[#172b4d] shadow-[0_2px_6px_rgba(15,29,52,0.28),0_8px_18px_-6px_rgba(27,49,86,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] ring-1 ring-[#132340]"
      aria-hidden="true"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Back document sheet for subtle layered depth */}
        <rect
          x="6.5"
          y="3"
          width="13"
          height="15.5"
          rx="2.2"
          fill="#93B4F5"
          fillOpacity="0.28"
          stroke="#BFD4FF"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Front elevated document sheet */}
        <rect
          x="4"
          y="5.5"
          width="13.5"
          height="15.5"
          rx="2.4"
          fill="url(#docFrontGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.85"
          strokeWidth="1"
        />
        {/* Document header stamp accent */}
        <rect x="6.75" y="8.6" width="5.5" height="2" rx="1" fill="#1B3156" />
        {/* Document text lines */}
        <rect x="6.75" y="12.4" width="8" height="1.5" rx="0.75" fill="#64748B" fillOpacity="0.65" />
        <rect x="6.75" y="15.4" width="6.2" height="1.5" rx="0.75" fill="#94A3B8" fillOpacity="0.65" />
        {/* Corner verification badge */}
        <circle cx="17.5" cy="17.5" r="3.8" fill="#3B5BDB" stroke="#172B4D" strokeWidth="1.2" />
        <path
          d="M16 17.5L17.1 18.6L19.2 16.4"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="docFrontGrad" x1="4" y1="5.5" x2="17.5" y2="21" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function StackedLetterVisual() {
  return (
    <div className="relative mx-auto h-28 w-44 select-none" aria-hidden="true">
      {/* Bottom tilted card for subtle physical paper-stack depth */}
      <div className="absolute inset-x-6 top-5 h-20 rounded-2xl border border-slate-200/80 bg-slate-100/80 shadow-sm -rotate-3" />
      {/* Middle card */}
      <div className="absolute inset-x-4 top-3 h-20 rounded-2xl border border-slate-200/90 bg-white/90 shadow-sm rotate-2" />
      {/* Top foreground card */}
      <div className="absolute inset-x-2 top-1.5 flex h-21 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_8px_24px_-10px_rgba(27,49,86,0.16),inset_0_1px_0_#fff]">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-5 items-center rounded-md bg-indigo-50 px-2 font-mono text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
            001/UNS27.21
          </span>
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-24 rounded-full bg-slate-200/90" />
          <div className="h-2 w-16 rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
