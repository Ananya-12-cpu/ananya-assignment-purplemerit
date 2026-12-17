"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, icons } from "@/components/icons";
import Sidebar from "@/components/sidebar";

type Range = { start: string; end: string };
type Day = { name: string; enabled: boolean; ranges: Range[] };

const initialDays: Day[] = [
  { name: "Monday", enabled: true, ranges: [{ start: "10:00 AM", end: "1:00 PM" }, { start: "3:00 PM", end: "6:00 PM" }] },
  { name: "Tuesday", enabled: true, ranges: [{ start: "10:00 AM", end: "1:00 PM" }, { start: "2:00 PM", end: "6:00 PM" }] },
  { name: "Wednesday", enabled: true, ranges: [{ start: "10:00 AM", end: "6:00 PM" }] },
  { name: "Thursday", enabled: true, ranges: [{ start: "11:00 AM", end: "1:00 PM" }, { start: "2:00 PM", end: "6:00 PM" }] },
  { name: "Friday", enabled: true, ranges: [{ start: "10:00 AM", end: "4:00 PM" }] },
  { name: "Saturday", enabled: true, ranges: [{ start: "11:00 AM", end: "2:00 PM" }] },
  { name: "Sunday", enabled: false, ranges: [] },
];

const times = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 ? "30" : "00";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${h < 12 ? "AM" : "PM"}`;
});

const timezones = ["Asia/Kolkata (IST)", "UTC", "America/New_York (EST)", "Europe/London (GMT)", "Asia/Singapore (SGT)"];

const selectCls =
  "appearance-none rounded-md border border-neutral-200 bg-white py-1.5 pl-2.5 pr-6 text-[9px] text-neutral-800 outline-none focus:border-neutral-400";

function Select({
  value,
  options,
  onChange,
  className = "",
  label,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  className?: string;
  label: string;
}) {
  return (
    <span className={`relative inline-block ${className}`}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${selectCls} w-full cursor-pointer`}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon className="pointer-events-none absolute right-1.5 top-1/2 size-2.5 -translate-y-1/2 text-neutral-400">
        {icons.chevronUpDown}
      </Icon>
    </span>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4">
      <h2 className="text-[11px] font-semibold text-neutral-900">{title}</h2>
      {children}
    </section>
  );
}

const defaultRules = { gap: "15 min", notice: "24 hours", ahead: "30 days ahead" };

export default function AvailabilityPage() {
  const [days, setDays] = useState(initialDays);
  const [tz, setTz] = useState(timezones[0]);
  const [rules, setRules] = useState(defaultRules);
  const [blocked, setBlocked] = useState<{ range: string; label: string }[]>([
    { range: "Oct 15–18", label: "Travelling" },
  ]);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);

  const touch = () => {
    setDirty(true);
    setSaved(false);
  };
  const updateDay = (i: number, fn: (d: Day) => Day) => {
    setDays((ds) => ds.map((d, idx) => (idx === i ? fn(d) : d)));
    touch();
  };
  const toggle = (i: number) =>
    updateDay(i, (d) =>
      d.enabled
        ? { ...d, enabled: false }
        : { ...d, enabled: true, ranges: d.ranges.length ? d.ranges : [{ start: "10:00 AM", end: "6:00 PM" }] },
    );
  const addRange = (i: number) =>
    updateDay(i, (d) => ({ ...d, ranges: [...d.ranges, { start: "2:00 PM", end: "6:00 PM" }] }));
  const removeRange = (i: number, r: number) =>
    updateDay(i, (d) => {
      const ranges = d.ranges.filter((_, idx) => idx !== r);
      return { ...d, ranges, enabled: ranges.length > 0 };
    });
  const setRange = (i: number, r: number, patch: Partial<Range>) =>
    updateDay(i, (d) => ({ ...d, ranges: d.ranges.map((x, idx) => (idx === r ? { ...x, ...patch } : x)) }));
  const copyTo = (i: number) => {
    setDays((ds) =>
      ds.map((d, idx) =>
        idx === i || !d.enabled ? d : { ...d, ranges: ds[i].ranges.map((r) => ({ ...r })) },
      ),
    );
    touch();
  };

  const save = () => {
    setDirty(false);
    setSaved(true);
  };

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pb-24 pt-6 sm:px-8">
        <Link href="/booking" className="inline-flex items-center gap-1 text-[9px] text-neutral-500 hover:text-neutral-800">
          <Icon className="size-2.5 rotate-180">{icons.arrowLine}</Icon>
          Bookings
        </Link>

        <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Availability</h1>
            <p className="mt-0.5 text-[10px] text-neutral-500">
              Set when people can book you, and what your calls cost.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative inline-flex items-center">
              <Icon className="pointer-events-none absolute left-2 size-3 text-neutral-500">{icons.globe}</Icon>
              <select
                aria-label="Time zone"
                value={tz}
                onChange={(e) => {
                  setTz(e.target.value);
                  touch();
                }}
                className="cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white py-2 pl-7 pr-7 text-[10px] text-neutral-800 outline-none focus:border-neutral-400"
              >
                {timezones.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <Icon className="pointer-events-none absolute right-2 size-2.5 text-neutral-400">{icons.chevronUpDown}</Icon>
            </span>
            <button
              onClick={save}
              disabled={!dirty}
              className="rounded-lg bg-neutral-900 px-3.5 py-2 text-[10px] font-medium text-white transition-colors enabled:hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
            >
              {saved ? "Saved" : "Save availability"}
            </button>
          </div>
        </header>

        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="text-[12px] font-semibold">Weekly hours</h2>
            <p className="mt-1 max-w-md text-[9px] leading-relaxed text-neutral-500">
              Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls
              follow your AI agent&apos;s hours while it&apos;s on.
            </p>

            <ul className="mt-4 divide-y divide-neutral-100">
              {days.map((d, i) => (
                <li key={d.name} className="flex min-h-[38px] flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                  <label className="flex w-[110px] shrink-0 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={d.enabled}
                      onChange={() => toggle(i)}
                      className="size-3.5 cursor-pointer accent-neutral-900"
                    />
                    <span className={`text-[10px] font-medium ${d.enabled ? "text-neutral-900" : "text-neutral-400"}`}>
                      {d.name}
                    </span>
                  </label>

                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    {d.enabled ? (
                      <>
                        {d.ranges.map((r, ri) => (
                          <div key={ri} className="group flex items-center gap-1 rounded-md border border-neutral-200 px-1 py-0.5">
                            <Select
                              label={`${d.name} start`}
                              value={r.start}
                              options={times}
                              onChange={(v) => setRange(i, ri, { start: v })}
                              className="[&_select]:border-0"
                            />
                            <span className="text-[9px] text-neutral-400">–</span>
                            <Select
                              label={`${d.name} end`}
                              value={r.end}
                              options={times}
                              onChange={(v) => setRange(i, ri, { end: v })}
                              className="[&_select]:border-0"
                            />
                            {d.ranges.length > 1 && (
                              <button
                                aria-label="Remove time range"
                                onClick={() => removeRange(i, ri)}
                                className="px-1 text-[11px] leading-none text-neutral-400 hover:text-neutral-800"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          aria-label={`Add hours on ${d.name}`}
                          onClick={() => addRange(i)}
                          className="flex size-6 items-center justify-center rounded-md border border-neutral-200 text-[12px] text-neutral-700 hover:bg-neutral-50"
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <span className="text-[9px] text-neutral-400">Unavailable</span>
                    )}
                  </div>

                  <button
                    onClick={() => copyTo(i)}
                    disabled={!d.enabled}
                    title="Copy these hours to all other enabled days"
                    className="ml-auto text-[9px] text-neutral-500 enabled:hover:text-neutral-900 disabled:opacity-60"
                  >
                    Copy
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex gap-2.5 rounded-lg bg-neutral-100 p-3 text-[9px] leading-relaxed text-neutral-600">
              <Icon className="mt-px size-3 shrink-0">{icons.shield}</Icon>
              <p>
                Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request
                needs your approval, and unanswered requests expire after 48h or 2h before the call.
              </p>
            </div>
          </section>

          <div className="space-y-4">
            <Card title="Unavailable days">
              <p className="mt-1 text-[9px] leading-relaxed text-neutral-500">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>
              {blocked.map((b, i) => (
                <div key={i} className="mt-3 flex items-center gap-3 rounded-lg bg-neutral-100 p-2.5">
                  <div className="w-12 text-[8px] leading-tight text-neutral-500">
                    <span className="block uppercase">{b.range.split(" ")[0]}</span>
                    <span className="text-[11px] font-semibold text-neutral-900">{b.range.split(" ")[1]}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-medium">{b.label}</p>
                    <p className="text-[8px] text-neutral-500">Unavailable all day</p>
                  </div>
                  <button
                    aria-label="Remove unavailable days"
                    onClick={() => {
                      setBlocked((x) => x.filter((_, idx) => idx !== i));
                      touch();
                    }}
                    className="text-[12px] text-neutral-400 hover:text-neutral-800"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  setBlocked((x) => [...x, { range: "Nov 1–2", label: "Day off" }]);
                  touch();
                }}
                className="mt-3 w-full rounded-lg border border-neutral-200 py-2 text-[10px] font-medium hover:bg-neutral-50"
              >
                Add unavailable days
              </button>
            </Card>

            <Card title="Booking rules">
              <p className="mt-1 text-[9px] text-neutral-500">Recommended settings — most creators keep these.</p>
              <div className="mt-3 space-y-2.5">
                {(
                  [
                    ["Break between calls", "gap", ["0 min", "5 min", "10 min", "15 min", "30 min"]],
                    ["Notice before a booking", "notice", ["1 hour", "6 hours", "12 hours", "24 hours", "48 hours"]],
                    ["Book up to", "ahead", ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]],
                  ] as const
                ).map(([label, key, opts]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-[9px] text-neutral-700">{label}</span>
                    <Select
                      label={label}
                      value={rules[key]}
                      options={[...opts]}
                      onChange={(v) => {
                        setRules((r) => ({ ...r, [key]: v }));
                        touch();
                      }}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  setRules(defaultRules);
                  touch();
                }}
                className="mt-3 text-[9px] font-medium text-neutral-800 hover:underline"
              >
                Reset to recommended
              </button>
            </Card>

            <Card title="Barter collaborations">
              <p className="mt-1 text-[9px] leading-relaxed text-neutral-500">
                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
                follower count.
              </p>
              <p className="mt-3 flex items-start gap-2 text-[9px] font-medium text-neutral-900">
                <span className="mt-[3px] size-1.5 shrink-0 rounded-full bg-neutral-900" />
                Available to you — under 10,000 Instagram followers
              </p>
              <p className="mt-3 text-[8.5px] leading-relaxed text-neutral-500">
                AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.
              </p>
            </Card>
          </div>
        </div>
      </main>

      <div className="fixed bottom-5 right-5 flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-1.5 pl-4 pr-1.5 shadow-lg">
        <Icon className="size-3 text-neutral-500">{icons.globe}</Icon>
        <span className="leading-tight">
          <span className="block text-[7px] text-neutral-500">Your booking page</span>
          <span className="block text-[9px] font-semibold">creator.link/aisha</span>
        </span>
        <button
          onClick={() => navigator.clipboard?.writeText("https://creator.link/aisha")}
          className="rounded-full border border-neutral-200 px-3 py-1.5 text-[9px] font-medium hover:bg-neutral-50"
        >
          Copy
        </button>
        <a
          href="https://creator.link/aisha"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1.5 text-[9px] font-medium text-white"
        >
          <Icon className="size-2.5">{icons.arrow}</Icon>
          Open
        </a>
      </div>
    </div>
  );
}
