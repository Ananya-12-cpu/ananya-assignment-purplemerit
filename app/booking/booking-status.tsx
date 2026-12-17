"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon, icons } from "@/components/icons";
import Sidebar from "@/components/sidebar";

const stats = [
  "Total live streams",
  "Total video calls",
  "Total audio calls",
  "Total bookings",
].map((label) => ({ label, value: "1,000", delta: "+12" }));

const requests = [
  { initial: "P", name: "Priya Sharma", kind: "Video · 30 min", note: "@priya.wellness · First-time booking", price: "₹1,500", when: "Thu, Oct 8 · 4:00 – 4:30 PM", respond: "Respond in 22h", handle: "@priya.wellness", since: "Fan since Aug 2026", badge: "First-time booking", callType: "Video call · 30 min", whenLong: "Thu, Oct 8 · 4:00 – 4:30 PM IST", conflict: "1 other request for this time — the first one you accept gets the slot", message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit." },
  { initial: "R", name: "Rohan Mehta", kind: "Voice · 15 min", note: "@rohan.lifts · Booked 2 calls before", price: "₹800", when: "Fri, Oct 9 · 11:00 – 11:15 AM", respond: "Respond in 40h", handle: "@rohan.lifts", since: "Fan since Jun 2026", badge: "Booked 2 calls before", callType: "Voice call · 15 min", whenLong: "Fri, Oct 9 · 11:00 – 11:15 AM IST", conflict: "", message: "Quick fitness Q&A, following up on our last call." },
];

const upcoming = [
  { dow: "Today", day: "5", initial: "K", name: "Kabir Singh", time: "4:00 – 4:30 PM", mode: "Video", mins: "30 min", price: "₹1,500", live: true },
  { dow: "Wed", day: "7", initial: "A", name: "Ananya Rao", time: "6:00 – 6:15 PM", mode: "Voice", mins: "15 min", price: "₹800", live: false },
  { dow: "Sat", day: "10", initial: "M", name: "Meera Iyer", time: "12:00 – 12:30 PM", mode: "Video", mins: "30 min", price: "₹1,500", live: false },
];

function ModeIcon({ mode }: { mode: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {mode === "Video" ? (
        <path d="M3 7h11a1 1 0 011 1v8a1 1 0 01-1 1H3zM15 11l6-3v8l-6-3" />
      ) : (
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
      )}
    </svg>
  );
}

function SectionLabel({ children, count }: { children: string; count: number }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-neutral-700">
      {children}
      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-700">{count}</span>
    </p>
  );
}

type Request = (typeof requests)[number];

function DrawerRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 size-4 shrink-0 rounded bg-neutral-100" />
      <div className="min-w-0">
        <p className="text-[10px] text-neutral-600">{label}</p>
        {children}
      </div>
    </div>
  );
}

const declineReasons = ["I'm not available then", "Not something I offer", "Fully booked this week", "Other"];

function DeclineModal({ r, onCancel, onConfirm }: { r: Request; onCancel: () => void; onConfirm: () => void }) {
  const first = r.name.split(" ")[0];
  const [reason, setReason] = useState(declineReasons[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div role="dialog" aria-modal="true" aria-label={`Decline ${first}'s request`} className="relative w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-xl">
        <button onClick={onCancel} aria-label="Close" className="absolute right-5 top-5 text-neutral-600 hover:text-neutral-900">✕</button>
        <h2 className="text-[16px] font-semibold text-neutral-900">Decline {first}&apos;s request?</h2>
        <p className="mt-1 text-[11px] text-neutral-600">{r.when} · {r.kind} · {r.price}</p>

        <p className="mt-5 text-[11px] text-neutral-700">Reason</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {declineReasons.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => setReason(x)}
              className={`rounded-full border px-3 py-1.5 text-[11px] ${reason === x ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 text-neutral-800 hover:bg-neutral-50"}`}
            >
              {x}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[11px] text-neutral-700">
          Message for {first} <span className="text-neutral-500">(optional)</span>
        </p>
        <p className="text-[10px] text-neutral-500">{first} will see this. A short note on why helps.</p>
        <div className="mt-2 rounded-lg border-2 border-neutral-900 p-3">
          <textarea
            value={message}
            maxLength={350}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder={`e.g. "So sorry ${first}, I'm travelling that day — would love to chat another time!"`}
            className="w-full resize-none text-[12px] text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <p className="text-right text-[10px] text-neutral-500">{message.length} / 350</p>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-2">
          <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} className="mt-0.5 size-3.5 accent-neutral-900" />
          <span>
            <span className="block text-[12px] font-medium text-neutral-900">Send my booking link so {first} can pick another time</span>
            <span className="block text-[10px] text-neutral-500">They&apos;ll see your open times for the next 30 days.</span>
          </span>
        </label>

        <p className="mt-4 rounded-lg bg-neutral-100 px-3 py-2.5 text-[11px] text-neutral-700">
          {first} gets {r.price} back automatically. The slot opens up for others.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg border border-neutral-200 px-5 py-2 text-[12px] font-medium text-neutral-900 hover:bg-neutral-50">Cancel</button>
          <button onClick={onConfirm} className="rounded-lg bg-[#d94a4a] px-5 py-2 text-[12px] font-medium text-white hover:bg-[#c94141]">Decline request</button>
        </div>
      </div>
    </div>
  );
}

function RequestDrawer({ r, onClose, onDecline }: { r: Request; onClose: () => void; onDecline: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const first = r.name.split(" ")[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={`Request from ${r.name}`} className="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between p-5">
          <div className="flex gap-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-neutral-100 text-[13px] text-gray-700">{r.initial}</span>
            <div>
              <p className="text-[15px] font-semibold text-neutral-900">{r.name}</p>
              <p className="mt-0.5 text-[11px] text-neutral-700">{r.handle} · {r.since}</p>
              <div className="mt-2 flex gap-2">
                <span className="rounded-full border border-neutral-200 px-2 py-0.5 text-[10px] text-neutral-700">{r.badge}</span>
                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] text-orange-700">{r.respond}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-neutral-600 hover:text-neutral-900">✕</button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto border-t border-neutral-200 p-5">
          <DrawerRow label="Call"><p className="text-[12px] font-semibold text-neutral-900">{r.callType}</p></DrawerRow>
          <DrawerRow label="When">
            <p className="text-[12px] font-semibold text-neutral-900">{r.whenLong}</p>
            {r.conflict && <p className="mt-0.5 text-[10px] text-neutral-700">{r.conflict}</p>}
          </DrawerRow>
          <DrawerRow label="Payment">
            <p className="text-[12px] font-semibold text-neutral-900">{r.price} paid</p>
            <p className="mt-0.5 text-[10px] text-neutral-700">Held safely until you accept. Refunded to {first} automatically if you decline.</p>
          </DrawerRow>
          <div className="rounded-lg bg-neutral-100 p-3">
            <p className="text-[10px] text-neutral-600">Message from {first}</p>
            <p className="mt-1 text-[12px] text-neutral-900">{r.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-neutral-200 p-4">
          <button onClick={onDecline} className="rounded-md border border-red-300 px-4 py-2 text-[12px] font-medium text-red-600 hover:bg-red-50">Decline</button>
          <button onClick={onClose} className="rounded-md bg-neutral-900 px-4 py-2 text-[12px] font-medium text-white">Accept</button>
        </div>
      </aside>
    </div>
  );
}

export default function BookingStatus() {
  const [selected, setSelected] = useState<Request | null>(null);
  const [declining, setDeclining] = useState<Request | null>(null);
  const [declined, setDeclined] = useState<string[]>([]);
  const [toast, setToast] = useState<Request | null>(null);
  const [cancelledAll, setCancelledAll] = useState(false);
  const visible = requests.filter((r) => !declined.includes(r.name));
  const upcomingCalls = cancelledAll ? [] : upcoming;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 py-6 sm:px-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl text-black font-semibold tracking-tight ">Bookings</h1>
            <p className="mt-0.5 text-[12px] text-neutral-700">
              Manage 1:1 call requests from fans and brands, and your upcoming calls.
            </p>
          </div>
          <Link
            href="/add_hours/availibility"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-[12px] font-medium hover:bg-neutral-50"
          >
            <Icon className="size-3">{icons.calendar}</Icon>
            Manage availability &amp; Pricing
          </Link>
        </header>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-neutral-200 p-2">
              <div className="rounded-lg bg-neutral-100 px-3 py-2">
                <p className="text-[12px] text-neutral-700">{s.label}</p>
                <p className="text-base font-semibold text-gray-700">{s.value}</p>
              </div>
              <p className="px-1 pb-1 pt-3 text-[12px] text-neutral-600">
                <span className="font-medium text-green-600">{s.delta}</span> from last week
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 border-t border-neutral-200 pt-5 lg:grid-cols-[1fr_260px]">
          <div className="space-y-6">
            <div className="text-right text-[12px] text-neutral-800">Past calls ›</div>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <SectionLabel count={visible.length}>Needs your response</SectionLabel>
                <p className="text-[11px] text-neutral-600">
                  Unanswered requests expire after 48h, or 2h before the call
                </p>
              </div>
              {visible.map((r) => (
                <div key={r.name} onClick={() => setSelected(r)} className="cursor-pointer rounded-xl border border-neutral-200 p-4 hover:border-neutral-700">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-2">
                      <span className="flex size-4 items-center justify-center rounded-full bg-neutral-100 text-[10px] text-gray-700">{r.initial}</span>
                      <div>
                        <p className="text-[13px] font-semibold text-gray-700">
                          {r.name} <span className="ml-1 rounded border border-neutral-200 px-1 text-[10px] font-normal text-neutral-600">{r.kind}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-700">{r.note}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[14px] font-semibold text-gray-700">{r.price}</p>
                      <span className="mt-1 inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[10px] text-orange-700">{r.respond}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] text-neutral-800">{r.when}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-900">View details ›</span>
                    <div className="flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); setDeclining(r); }} className="rounded-md border border-neutral-200 px-3 py-1.5 text-[11px] font-medium text-gray-700">Decline</button>
                      <button onClick={(e) => e.stopPropagation()} className="rounded-md bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white">Accept</button>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className="space-y-3">
              <SectionLabel count={upcomingCalls.length}>Upcoming</SectionLabel>
              <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200">
                {upcomingCalls.length === 0 && (
                  <p className="p-6 text-center text-[12px] text-neutral-600">No upcoming calls.</p>
                )}
                {upcomingCalls.map((u) => (
                  <div key={u.name} className="flex items-center gap-3 p-3 sm:gap-4 sm:px-4">
                    <div className={`flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${u.live ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-800"}`}>
                      <span className="text-[10px] uppercase">{u.dow}</span>
                      <span className="text-xl font-semibold leading-none">{u.day}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-[13px] font-semibold text-neutral-900">
                        <span className="flex size-4 items-center justify-center rounded bg-neutral-100 text-[10px] font-medium">{u.initial}</span>
                        {u.name}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-600">
                        <ModeIcon mode={u.mode} />
                        {u.time} · {u.mode} · {u.mins} · {u.price}
                      </p>
                    </div>
                    {u.live && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-600">
                        <span className="size-1.5 rounded-full bg-red-500" />
                        Live
                      </span>
                    )}
                    {u.live ? (
                      <button className="inline-flex items-center gap-1.5 rounded-lg bg-[#d94a4a] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#c94141]">
                        <ModeIcon mode="Video" />
                        Join now
                      </button>
                    ) : (
                      <button className="rounded-lg border border-neutral-200 px-3.5 py-2 text-[12px] font-medium text-neutral-900 hover:bg-neutral-50">
                        Details
                      </button>
                    )}
                    <span className="text-neutral-500">···</span>
                  </div>
                ))}
              </div>
              {upcomingCalls.length > 0 && (
                <div className="flex justify-center pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Cancel all ${upcomingCalls.length} upcoming calls? Fans will be refunded automatically.`)) {
                        setCancelledAll(true);
                      }
                    }}
                    className="rounded-lg bg-[#e5484d] px-6 py-2.5 text-[12px] font-medium text-white hover:bg-[#d13c41]"
                  >
                    Cancel all upcoming calls
                  </button>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-3">
            <div className="rounded-2xl bg-[#17171a] p-4 text-white">
              <div className="flex items-center justify-between text-[11px] text-neutral-300">
                <span className="rounded-full bg-white/10 px-2.5 py-1">Live now</span>
                <span>Started 2 min ago</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-white/15 text-[14px]">K</span>
                <div>
                  <p className="text-[15px] font-semibold">Kabir Singh</p>
                  <p className="text-[11px] text-neutral-300">Today · 4:00 PM · Video · 30 min</p>
                </div>
              </div>
              <button className="mt-4 w-full rounded-lg bg-[#d94a4a] py-2.5 text-[13px] font-medium text-white hover:bg-[#c94141]">Join now</button>
              <p className="mt-3 text-[11px] text-neutral-400">Kabir is waiting for you.</p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 text-[11px]">
              <span className="flex items-center gap-2">
                <Icon className="size-3">{icons.wifi}</Icon>
                Your AI agent spoke with 2 brands — Zomato and Lenskart
              </span>
              <span className="shrink-0 font-semibold">View all ›</span>
            </div>
          </aside>
        </div>
      </main>
      {selected && <RequestDrawer r={selected} onClose={() => setSelected(null)} onDecline={() => setDeclining(selected)} />}
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-lg bg-green-600 px-4 py-2.5 text-[12px] text-white shadow-lg">
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
          <span>Request declined · {toast.name.split(" ")[0]} is refunded {toast.price}</span>
          <button
            onClick={() => {
              setDeclined((d) => d.filter((n) => n !== toast.name));
              setToast(null);
            }}
            className="font-semibold underline"
          >
            Undo
          </button>
        </div>
      )}
      {declining && (
        <DeclineModal
          r={declining}
          onCancel={() => setDeclining(null)}
          onConfirm={() => {
            setDeclined((d) => [...d, declining.name]);
            setToast(declining);
            setDeclining(null);
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}
