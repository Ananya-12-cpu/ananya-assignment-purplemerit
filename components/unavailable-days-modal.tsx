"use client";

import { useEffect, useMemo, useState } from "react";

type Booking = { name: string; date: Date; time: string; type: string };

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => a.getTime() === b.getTime();
const fmtShort = (d: Date) => `${DAYS_SHORT[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;

export function formatBlockedRange(a: Date, b: Date) {
  if (same(a, b)) return `${MONTHS[a.getMonth()]} ${a.getDate()}`;
  if (a.getMonth() === b.getMonth()) return `${MONTHS[a.getMonth()]} ${a.getDate()}–${b.getDate()}`;
  return `${MONTHS[a.getMonth()]} ${a.getDate()}–${MONTHS[b.getMonth()]} ${b.getDate()}`;
}

export default function UnavailableDaysModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (range: string, label: string) => void;
}) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [note, setNote] = useState("");

  // Demo bookings, relative to today.
  const bookings: Booking[] = useMemo(
    () => [
      { name: "Ananya Rao", date: addDays(today, 4), time: "6:00 PM", type: "Voice" },
      { name: "Mamaearth", date: addDays(today, 5), time: "2:00 PM", type: "Video" },
    ],
    [today],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pick = (d: Date) => {
    if (!from || (from && to)) {
      setFrom(d);
      setTo(null);
    } else if (d < from) {
      setFrom(d);
    } else {
      setTo(d);
    }
  };

  const start = from;
  const end = to ?? from;
  const inRange = (d: Date) => !!start && !!end && d >= start && d <= end;
  const dayCount = start && end ? Math.round((end.getTime() - start.getTime()) / 86400000) + 1 : 0;
  const conflicts = start && end ? bookings.filter((b) => b.date >= start && b.date <= end) : [];

  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1)),
  ];
  const canGoPrev = view > new Date(today.getFullYear(), today.getMonth(), 1);

  const submit = () => {
    if (!start || !end) return;
    onAdd(formatBlockedRange(start, end), note.trim() || "Unavailable");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unavail-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94vh] w-full max-w-[400px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="unavail-title" className="text-[16px] font-semibold text-neutral-900">
              Add unavailable days
            </h2>
            <p className="mt-1 text-[12px] text-neutral-500">
              Pick the days you&apos;re not available. No one can book you on these days.
            </p>
          </div>
          <button aria-label="Close" onClick={onClose} className="text-[18px] leading-none text-neutral-400 hover:text-neutral-800">
            ×
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 p-3">
          <div className="flex items-center justify-between">
            <button
              aria-label="Previous month"
              disabled={!canGoPrev}
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
              className="px-2 text-[16px] text-neutral-700 disabled:text-neutral-300"
            >
              ‹
            </button>
            <span className="text-[13px] font-semibold text-neutral-900">
              {MONTHS_LONG[view.getMonth()]} {view.getFullYear()}
            </span>
            <button
              aria-label="Next month"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
              className="px-2 text-[16px] text-neutral-700"
            >
              ›
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 text-center text-[11px] text-neutral-400">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1">{w}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const past = d < today;
              const selected = !!start && !!end && (same(d, start) || same(d, end));
              const middle = inRange(d) && !selected;
              return (
                <button
                  key={i}
                  disabled={past}
                  onClick={() => pick(d)}
                  className={`mx-auto flex h-8 w-full items-center justify-center text-[12px] transition-colors ${
                    selected
                      ? "rounded-md bg-neutral-900 font-medium text-white"
                      : middle
                        ? "bg-neutral-200 text-neutral-900"
                        : past
                          ? "cursor-not-allowed text-neutral-300"
                          : "rounded-md text-neutral-900 hover:bg-neutral-100"
                  }`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-[12px] text-neutral-700">
          <span aria-hidden>▢</span>
          {start && end ? (
            <span>
              {same(start, end) ? fmtShort(start) : `${fmtShort(start)} – ${fmtShort(end)}`} · {dayCount}{" "}
              {dayCount === 1 ? "day" : "days"} unavailable
            </span>
          ) : (
            <span className="text-neutral-500">Select a start and end date</span>
          )}
        </div>

        <label className="mt-4 block text-[12px] font-medium text-neutral-700">
          Note for yourself <span className="font-normal text-neutral-400">(optional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Goa shoot"
            className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-[12px] font-normal outline-none focus:border-neutral-400"
          />
        </label>

        {conflicts.length > 0 && (
          <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3 text-[12px]">
            <p className="font-semibold text-orange-700">
              {conflicts.length} booked {conflicts.length === 1 ? "call falls" : "calls fall"} on these days
            </p>
            <ul className="mt-2 space-y-1 text-neutral-700">
              {conflicts.map((b) => (
                <li key={b.name}>
                  <span className="font-semibold text-neutral-900">{b.name}</span> {fmtShort(b.date).replace(",", "")},{" "}
                  {b.time} · {b.type}
                </li>
              ))}
            </ul>
            <p className="mt-2 leading-relaxed text-orange-700">
              These calls stay booked. If you can&apos;t make one, cancel it from Upcoming — they&apos;ll get your
              booking link to pick another time.
            </p>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-[12px] font-medium text-neutral-900 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!start}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-[12px] font-medium text-white enabled:hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            Add unavailable days
          </button>
        </div>
      </div>
    </div>
  );
}
