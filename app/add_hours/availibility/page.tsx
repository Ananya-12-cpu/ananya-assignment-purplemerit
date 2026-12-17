"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, icons } from "@/components/icons";
import Sidebar from "@/components/sidebar";
import UnavailableDaysModal from "@/components/unavailable-days-modal";
import UnsavedChangesModal from "@/components/unsaved-changes-modal";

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

const toMin = (t: string) => {
  const [hm, ap] = t.split(" ");
  const [h, m] = hm.split(":").map(Number);
  return ((h % 12) + (ap === "PM" ? 12 : 0)) * 60 + m;
};

const formatRange = (r: Range) => {
  const [s, sap] = r.start.split(" ");
  const eap = r.end.split(" ")[1];
  return sap === eap ? `${s} – ${r.end}` : `${r.start} – ${r.end}`;
};

const sameHours = (a: Day, b: Day) =>
  a.enabled === b.enabled &&
  a.ranges.length === b.ranges.length &&
  a.ranges.every((r, k) => r.start === b.ranges[k].start && r.end === b.ranges[k].end);

const timezones = ["Asia/Kolkata (IST)", "UTC", "America/New_York (EST)", "Europe/London (GMT)", "Asia/Singapore (SGT)"];

const selectCls =
  "appearance-none rounded-md border border-neutral-200 bg-white py-1.5 pl-2.5 pr-6 text-[11px] text-neutral-900 outline-none focus:border-neutral-400";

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
          <option key={o} className="text-neutral-900">{o}</option>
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
      <h2 className="text-[13px] font-semibold text-neutral-900">{title}</h2>
      {children}
    </section>
  );
}

const defaultRules = { gap: "15 min", notice: "24 hours", ahead: "30 days ahead" };

export default function AvailabilityPage() {
  const router = useRouter();
  const [days, setDays] = useState(initialDays);
  const [tz, setTz] = useState(timezones[0]);
  const [rules, setRules] = useState(defaultRules);
  const [blocked, setBlocked] = useState<{ range: string; label: string }[]>([
    { range: "Oct 15–18", label: "Travelling" },
  ]);
  const [editing, setEditing] = useState<{ day: number; idx: number | null; start: string; end: string } | null>(null);
  const [showBlock, setShowBlock] = useState(false);
  const [saving, setSaving] = useState(false);
  const [snapshot, setSnapshot] = useState(() =>
    JSON.stringify({ days: initialDays, tz: timezones[0], rules: defaultRules, blocked: [{ range: "Oct 15–18", label: "Travelling" }] }),
  );
  const current = JSON.stringify({ days, tz, rules, blocked });
  const dirty = current !== snapshot;

  // Where the user was heading when the unsaved-changes prompt opened ("back" = browser back button)
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const leaving = useRef(false);

  // Warn on tab close / refresh while there are unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Intercept the browser back button while dirty
  useEffect(() => {
    if (!dirty) return;
    window.history.pushState(null, "", window.location.href);
    const onPop = () => {
      if (leaving.current) return;
      window.history.pushState(null, "", window.location.href);
      setLeaveTo("back");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [dirty]);

  const goTo = (dest: string) => {
    leaving.current = true;
    if (dest === "back") window.history.go(-2);
    else router.push(dest);
  };
  const guardLink = (href: string) => (e: React.MouseEvent) => {
    if (!dirty) return;
    e.preventDefault();
    setLeaveTo(href);
  };

  // Show "Saving…" briefly, then commit the snapshot so the button goes disabled
  useEffect(() => {
    if (!saving) return;
    const t = setTimeout(() => {
      setSnapshot(current);
      setSaving(false);
      const dest = leaveTo ?? "/booking?setup=done";
      setLeaveTo(null);
      goTo(dest);
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving]);

  const touch = () => {};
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
  const confirmEdit = () => {
    if (!editing || toMin(editing.end) <= toMin(editing.start)) return;
    const { day, idx, start, end } = editing;
    updateDay(day, (d) => {
      const ranges =
        idx === null ? [...d.ranges, { start, end }] : d.ranges.map((x, k) => (k === idx ? { start, end } : x));
      ranges.sort((a, b) => toMin(a.start) - toMin(b.start));
      return { ...d, ranges };
    });
    setEditing(null);
  };
  const [copyFrom, setCopyFrom] = useState<number | null>(null);
  const [copyTargets, setCopyTargets] = useState<number[]>([]);
  const openCopy = (i: number) => {
    setCopyFrom(i);
    setCopyTargets(days.flatMap((d, idx) => (idx !== i && d.enabled && !sameHours(d, days[i]) ? [idx] : [])));
  };
  const applyCopy = () => {
    if (copyFrom === null) return;
    const src = days[copyFrom].ranges;
    const targets = copyTargets.filter((t) => !sameHours(days[t], days[copyFrom]));
    setDays((ds) =>
      ds.map((d, idx) => (targets.includes(idx) ? { ...d, enabled: true, ranges: src.map((r) => ({ ...r })) } : d)),
    );
    touch();
    setCopyFrom(null);
  };

  const save = () => {
    setSaving(true);
  };

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pb-24 pt-6 sm:px-8">
        <Link href="/booking" onClick={guardLink("/booking")} className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-800">
          <Icon className="size-2.5 rotate-180">{icons.arrowLine}</Icon>
          Bookings
        </Link>

        <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Availability</h1>
            <p className="mt-0.5 text-[12px] text-neutral-500">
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
                className="cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white py-2 pl-7 pr-7 text-[12px] text-neutral-800 outline-none focus:border-neutral-400"
              >
                {timezones.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <Icon className="pointer-events-none absolute right-2 size-2.5 text-neutral-400">{icons.chevronUpDown}</Icon>
            </span>
            <button
              onClick={save}
              disabled={!dirty || saving}
              className="rounded-lg bg-neutral-900 px-3.5 py-2 text-[12px] font-medium text-white transition-colors enabled:hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
            >
              {saving ? "Saving…" : "Save availability"}
            </button>
          </div>
        </header>

        <nav className="mt-4 flex gap-5 border-b border-neutral-200 text-[12px]">
          <span className="-mb-px border-b-2 border-neutral-900 pb-2 font-medium text-neutral-900">Availability</span>
          <Link
            href="/add_hours/pricing"
            onClick={guardLink("/add_hours/pricing")}
            className="pb-2 text-neutral-500 hover:text-neutral-800"
          >
            Pricing
          </Link>
        </nav>

        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="text-[14px] font-semibold">Weekly hours</h2>
            <p className="mt-1 max-w-md text-[11px] leading-relaxed text-neutral-500">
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
                    <span className={`text-[12px] font-medium ${d.enabled ? "text-neutral-900" : "text-neutral-400"}`}>
                      {d.name}
                    </span>
                  </label>

                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    {d.enabled ? (
                      <>
                        {d.ranges.map((r, ri) =>
                          editing?.day === i && editing.idx === ri ? null : (
                            <div key={ri} className="flex items-center rounded-md border border-neutral-200">
                              <button
                                onClick={() => setEditing({ day: i, idx: ri, start: r.start, end: r.end })}
                                className="px-3 py-1.5 text-[12px] text-neutral-800 hover:bg-neutral-50"
                              >
                                {formatRange(r)}
                              </button>
                              {d.ranges.length > 1 && (
                                <button
                                  aria-label="Remove time range"
                                  onClick={() => removeRange(i, ri)}
                                  className="pr-2 text-[13px] leading-none text-neutral-400 hover:text-neutral-800"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ),
                        )}
                        {editing?.day === i ? (
                          <div className="flex items-center gap-1.5 rounded-lg bg-neutral-100 p-1">
                            <Select
                              label={`${d.name} start`}
                              value={editing.start}
                              options={times}
                              onChange={(v) => setEditing({ ...editing, start: v })}
                            />
                            <span className="text-[11px] text-neutral-400">–</span>
                            <Select
                              label={`${d.name} end`}
                              value={editing.end}
                              options={times}
                              onChange={(v) => setEditing({ ...editing, end: v })}
                            />
                            <button
                              aria-label="Confirm time range"
                              onClick={confirmEdit}
                              disabled={toMin(editing.end) <= toMin(editing.start)}
                              className="flex size-6 items-center justify-center rounded-md bg-neutral-900 text-[13px] text-white disabled:bg-neutral-300"
                            >
                              ✓
                            </button>
                            <button
                              aria-label="Cancel"
                              onClick={() => setEditing(null)}
                              className="flex size-6 items-center justify-center rounded-md text-[13px] text-neutral-500 hover:bg-neutral-200"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <button
                            aria-label={`Add hours on ${d.name}`}
                            onClick={() => setEditing({ day: i, idx: null, start: "7:00 PM", end: "9:00 PM" })}
                            className="flex size-6 items-center justify-center rounded-md border border-neutral-200 text-[14px] text-neutral-700 hover:bg-neutral-50"
                          >
                            +
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] text-neutral-400">Unavailable</span>
                    )}
                  </div>

                  <div className="relative ml-auto">
                    <button
                      onClick={() => (copyFrom === i ? setCopyFrom(null) : openCopy(i))}
                      disabled={!d.enabled}
                      className={`text-[11px] disabled:opacity-60 enabled:hover:text-neutral-900 ${copyFrom === i ? "font-medium text-neutral-900" : "text-neutral-500"}`}
                    >
                      Copy
                    </button>
                    {copyFrom === i && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setCopyFrom(null)} />
                        <div className="absolute right-0 top-full z-20 mt-2 w-[250px] rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xl">
                          <p className="text-[12px] font-semibold text-neutral-900">Copy {d.name}&apos;s hours to</p>
                          <p className="mt-1 text-[8.5px] text-neutral-500">{d.ranges.map(formatRange).join(", ")}</p>
                          {(() => {
                            const same = days.filter((t, ti) => ti !== i && sameHours(t, d));
                            return same.length > 0 ? (
                              <p className="mt-2.5 rounded-md bg-neutral-100 px-2.5 py-2 text-[8.5px] leading-relaxed text-neutral-600">
                                {same.map((t) => t.name.slice(0, 3)).join(", ").replace(/, ([^,]*)$/, " and $1")}{" "}
                                {same.length === 1 ? "already has" : "already have"} these hours — nothing to copy there.
                              </p>
                            ) : null;
                          })()}
                          <ul className="mt-3 space-y-2.5">
                            {days.map((t, ti) => {
                              if (ti === i) return null;
                              const isSame = sameHours(t, d);
                              return (
                                <li key={t.name}>
                                  <label className={`flex items-center gap-2.5 ${isSame ? "cursor-default" : "cursor-pointer"}`}>
                                    <input
                                      type="checkbox"
                                      className="size-3.5 cursor-pointer accent-neutral-900 disabled:cursor-default disabled:opacity-40"
                                      disabled={isSame}
                                      checked={isSame || copyTargets.includes(ti)}
                                      onChange={() =>
                                        setCopyTargets((c) => (c.includes(ti) ? c.filter((x) => x !== ti) : [...c, ti]))
                                      }
                                    />
                                    <span className={`text-[12px] ${isSame ? "text-neutral-400" : "text-neutral-900"}`}>{t.name}</span>
                                    {isSame && <span className="ml-auto text-[10px] text-neutral-400">Same hours</span>}
                                    {!isSame && !t.enabled && <span className="ml-auto text-[10px] text-neutral-400">Turns it on</span>}
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                          <p className="mt-3 text-[8.5px] text-neutral-400">Replaces the hours on the days you pick.</p>
                          <div className="mt-3 flex justify-end gap-2">
                            <button
                              onClick={() => setCopyFrom(null)}
                              className="rounded-lg border border-neutral-200 px-3 py-1.5 text-[11px] font-medium hover:bg-neutral-50"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={applyCopy}
                              disabled={copyTargets.length === 0}
                              className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white disabled:bg-neutral-200 disabled:text-neutral-400"
                            >
                              {copyTargets.length === 1 ? `Copy to ${days[copyTargets[0]].name}` : `Copy to ${copyTargets.length} days`}
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex gap-2.5 rounded-lg bg-neutral-100 p-3 text-[11px] leading-relaxed text-neutral-600">
              <Icon className="mt-px size-3 shrink-0">{icons.shield}</Icon>
              <p>
                Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request
                needs your approval, and unanswered requests expire after 48h or 2h before the call.
              </p>
            </div>
          </section>

          <div className="space-y-4">
            <Card title="Unavailable days">
              <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>
              {blocked.map((b, i) => (
                <div key={i} className="mt-3 flex items-center gap-3 rounded-lg bg-neutral-100 p-2.5">
                  <div className="w-12 text-[10px] leading-tight text-neutral-500">
                    <span className="block uppercase">{b.range.split(" ")[0]}</span>
                    <span className="text-[13px] font-semibold text-neutral-900">{b.range.split(" ")[1]}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[12px] font-medium">{b.label}</p>
                    <p className="text-[10px] text-neutral-500">Unavailable all day</p>
                  </div>
                  <button
                    aria-label="Remove unavailable days"
                    onClick={() => {
                      setBlocked((x) => x.filter((_, idx) => idx !== i));
                      touch();
                    }}
                    className="text-[14px] text-neutral-400 hover:text-neutral-800"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => setShowBlock(true)}
                className="mt-3 w-full rounded-lg border border-neutral-200 py-2 text-[12px] font-medium text-neutral-900 hover:bg-neutral-50"
              >
                Add unavailable days
              </button>
            </Card>

            <Card title="Booking rules">
              <p className="mt-1 text-[11px] text-neutral-500">Recommended settings — most creators keep these.</p>
              <div className="mt-3 space-y-2.5">
                {(
                  [
                    ["Break between calls", "gap", ["0 min", "5 min", "10 min", "15 min", "30 min"]],
                    ["Notice before a booking", "notice", ["1 hour", "6 hours", "12 hours", "24 hours", "48 hours"]],
                    ["Book up to", "ahead", ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]],
                  ] as const
                ).map(([label, key, opts]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-neutral-700">{label}</span>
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
                className="mt-3 text-[11px] font-medium text-neutral-800 hover:underline"
              >
                Reset to recommended
              </button>
            </Card>

            <Card title="Barter collaborations">
              <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
                follower count.
              </p>
              <p className="mt-3 flex items-start gap-2 text-[11px] font-medium text-neutral-900">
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

      {leaveTo && (
        <UnsavedChangesModal
          saving={saving}
          destination={leaveTo === "/add_hours/pricing" ? "Pricing" : "leave"}
          onKeepEditing={() => setLeaveTo(null)}
          onDiscard={() => {
            const dest = leaveTo;
            setLeaveTo(null);
            goTo(dest);
          }}
          onSave={save}
        />
      )}

      {showBlock && (
        <UnavailableDaysModal
          onClose={() => setShowBlock(false)}
          onAdd={(range, label) => {
            setBlocked((x) => [...x, { range, label }]);
            touch();
          }}
        />
      )}

      <div className="fixed bottom-5 right-5 flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-1.5 pl-4 pr-1.5 shadow-lg">
        <Icon className="size-3 text-neutral-500">{icons.globe}</Icon>
        <span className="leading-tight">
          <span className="block text-[17px] text-neutral-700">Your booking page</span>
          <span className="block text-neutral-900 text-[17px] font-semibold">creator.link/aisha</span>
        </span>
        <button
          onClick={() => navigator.clipboard?.writeText("https://creator.link/aisha")}
          className="rounded-full border border-neutral-600 px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-neutral-50"
        >
          Copy
        </button>
        <a
          href="https://creator.link/aisha"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white"
        >
          <Icon className="size-2.5">{icons.arrow}</Icon>
          Open
        </a>
      </div>
    </div>
  );
}
