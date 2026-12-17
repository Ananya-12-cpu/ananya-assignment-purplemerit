"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { upcoming, type UpcomingCall } from "@/lib/upcoming-calls";

const REMIND_WINDOW_MIN = 30;
const SNOOZE_MIN = 5;
const TICK_MS = 15_000;
// Public pages: the reminder only makes sense inside the creator dashboard.
const PUBLIC_PATHS = ["/", "/sign-in"];

type Phase = "soon" | "live";

function VideoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h11a1 1 0 011 1v8a1 1 0 01-1 1H3zM15 11l6-3v8l-6-3" />
    </svg>
  );
}

export default function CallReminder() {
  const pathname = usePathname();
  // Resolved after mount (not during render) so server and client markup match.
  const [clock, setClock] = useState<{ base: number; now: number } | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});

  useEffect(() => {
    const init = setTimeout(() => {
      const t = Date.now();
      setClock({ base: t, now: t });
    }, 0);
    const id = setInterval(() => setClock((c) => c && { ...c, now: Date.now() }), TICK_MS);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, []);

  if (!clock || PUBLIC_PATHS.includes(pathname)) return null;
  const { base, now } = clock;
  // Mock data: call start = mount time + startsInMin.
  const startsAt = (c: UpcomingCall) => base + c.startsInMin * 60_000;

  const phaseOf = (c: UpcomingCall): Phase | null => {
    const minsLeft = (startsAt(c) - now) / 60_000;
    if (minsLeft <= 0) return minsLeft > -c.durationMin ? "live" : null;
    return minsLeft <= REMIND_WINDOW_MIN ? "soon" : null;
  };

  const candidates = upcoming
    .map((call) => ({ call, phase: phaseOf(call) }))
    .filter((x): x is { call: UpcomingCall; phase: Phase } => {
      if (!x.phase || dismissed.includes(`${x.call.id}:${x.phase}`)) return false;
      return x.phase === "live" || (snoozedUntil[x.call.id] ?? 0) <= now;
    })
    // A call that has started beats one that is merely coming up.
    .sort((a, b) => Number(b.phase === "live") - Number(a.phase === "live") || startsAt(a.call) - startsAt(b.call));

  const current = candidates[0];
  if (!current) return null;
  const { call, phase } = current;

  const minsLeft = Math.max(1, Math.ceil((startsAt(call) - now) / 60_000));
  const first = call.name.split(" ")[0];
  const dismiss = () => setDismissed((d) => [...d, `${call.id}:${phase}`]);

  return (
    <div
      role="alert"
      className="fixed right-4 top-4 z-[80] w-[calc(100%-2rem)] max-w-[330px] rounded-xl bg-white p-3.5 text-neutral-900 shadow-xl ring-1 ring-neutral-200"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss reminder"
        className="absolute right-3 top-3 text-[12px] text-neutral-500 hover:text-neutral-900"
      >
        ✕
      </button>
      <div className="flex gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[12px] font-medium text-neutral-700">
          {call.initial}
        </span>
        <div className="min-w-0 pr-4">
          {phase === "live" ? (
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#d94a4a]">
              <span className="size-1.5 rounded-full bg-[#d94a4a]" />
              Live now
            </p>
          ) : (
            <p className="text-[9px] font-medium uppercase tracking-wider text-neutral-500">
              Starts in {minsLeft} min
            </p>
          )}
          <p className="mt-0.5 text-[13px] font-semibold leading-tight">
            {phase === "live"
              ? `${first} is waiting — your call has started`
              : `Your call with ${first} is coming up`}
          </p>
          <p className="mt-1 text-[10px] text-neutral-500">
            {call.name} · {call.mode} · {call.mins}
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {phase === "live" ? (
          <>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg border border-neutral-200 py-2 text-[11px] font-medium hover:bg-neutral-50"
            >
              Dismiss
            </button>
            <Link
              href="/booking?setup=done"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#d94a4a] py-2 text-[11px] font-medium text-white hover:bg-[#c94141]"
            >
              <VideoIcon />
              Join now
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                setSnoozedUntil((s) => ({ ...s, [call.id]: Date.now() + SNOOZE_MIN * 60_000 }))
              }
              className="rounded-lg border border-neutral-200 py-2 text-[11px] font-medium hover:bg-neutral-50"
            >
              Remind me in {SNOOZE_MIN} min
            </button>
            <Link
              href="/booking?setup=done"
              className="rounded-lg bg-neutral-900 py-2 text-center text-[11px] font-medium text-white hover:bg-neutral-800"
            >
              Open lobby
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
