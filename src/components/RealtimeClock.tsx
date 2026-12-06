"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import {
  formatRealtimeDateParts,
  getInputDateFromDate,
} from "@/lib/letter-utils";

interface RealtimeClockProps {
  variant: "desktop" | "mobile";
  onDateChange?: (isoDate: string) => void;
}

export function RealtimeClock({ variant, onDateChange }: RealtimeClockProps) {
  const [now, setNow] = useState<Date | null>(null);
  const lastDateRef = useRef<string>("");
  const onDateChangeRef = useRef(onDateChange);

  useEffect(() => {
    onDateChangeRef.current = onDateChange;
  }, [onDateChange]);

  useEffect(() => {
    const syncClock = () => {
      const current = new Date();
      setNow(current);
      const currentDateKey = getInputDateFromDate(current);
      if (currentDateKey !== lastDateRef.current) {
        lastDateRef.current = currentDateKey;
        onDateChangeRef.current?.(currentDateKey);
      }
    };

    syncClock();
    const timer = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!now) return null;

  const display = formatRealtimeDateParts(now);

  if (variant === "mobile") {
    return (
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-1.5 text-[11px] font-semibold text-slate-600 sm:hidden">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock
            className="h-3.5 w-3.5 text-navy-900"
            aria-hidden="true"
          />
          {display.fullDate}
        </span>
        <span className="font-mono font-bold text-navy-950 tabular-nums">
          {display.timeWithSeconds}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-label="Waktu dan tanggal saat ini"
      className="hidden items-center gap-2 text-xs font-semibold text-slate-600 sm:flex"
    >
      <CalendarClock
        className="h-4 w-4 shrink-0 text-navy-900/80"
        aria-hidden="true"
      />
      <span className="hidden xl:inline">{display.fullDate}</span>
      <span className="xl:hidden">{display.shortDate}</span>
      <span className="font-mono text-xs font-bold text-navy-950 tabular-nums">
        <span className="hidden lg:inline">{display.timeWithSeconds}</span>
        <span className="lg:hidden">{display.timeShort}</span>
      </span>
    </div>
  );
}
