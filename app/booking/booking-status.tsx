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
  { initial: "P", name: "Priya Sharma", kind: "Video · 30 min", note: "@priya.wellness · First-time booking", price: "₹1,500", when: "Thu, Oct 8 · 4:00 – 4:30 PM", respond: "Respond in 22h" },
  { initial: "R", name: "Rohan Mehta", kind: "Voice · 15 min", note: "@rohan.lifts · Booked 2 calls before", price: "₹800", when: "Fri, Oct 9 · 11:00 – 11:15 AM", respond: "Respond in 40h" },
];

const upcoming = [
  { dow: "Today", day: "5", initial: "K", name: "Kabir Singh", detail: "4:00 – 4:30 PM · Video · 30 min · ₹1,500", soon: true },
  { dow: "Wed", day: "7", initial: "A", name: "Ananya Rao", detail: "6:00 – 6:15 PM · Voice · 15 min · ₹800" },
  { dow: "Sat", day: "10", initial: "M", name: "Meera Iyer", detail: "12:00 – 12:30 PM · Video · 30 min · ₹1,500" },
];

function SectionLabel({ children, count }: { children: string; count: number }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-neutral-700">
      {children}
      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-700">{count}</span>
    </p>
  );
}

export default function BookingStatus() {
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
                <SectionLabel count={requests.length}>Needs your response</SectionLabel>
                <p className="text-[11px] text-neutral-600">
                  Unanswered requests expire after 48h, or 2h before the call
                </p>
              </div>
              {requests.map((r) => (
                <div key={r.name} className="rounded-xl border border-neutral-200 p-4">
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
                      <button className="rounded-md border border-neutral-200 px-3 py-1.5 text-[11px] font-medium text-gray-700">Decline</button>
                      <button className="rounded-md bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white">Accept</button>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className="space-y-3">
              <SectionLabel count={upcoming.length}>Upcoming</SectionLabel>
              <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200">
                {upcoming.map((u) => (
                  <div key={u.name} className="flex items-center gap-3 p-3">
                    <div className={`flex size-10 shrink-0 flex-col items-center justify-center rounded-lg ${u.soon ? "bg-neutral-900 text-white" : "bg-neutral-100"}`}>
                      <span className="text-[9px] uppercase">{u.dow}</span>
                      <span className="text-base font-semibold leading-none">{u.day}</span>
                    </div>
                    <span className="flex size-4 items-center justify-center rounded-full bg-neutral-100 text-[10px]">{u.initial}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold">{u.name}</p>
                      <p className="text-[11px] text-neutral-700">{u.detail}</p>
                    </div>
                    {u.soon && (
                      <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] text-green-700">Starts in 8 min</span>
                    )}
                    <button className={`rounded-md px-3 py-1.5 text-[11px] font-medium ${u.soon ? "bg-neutral-900 text-white" : "border border-neutral-200"}`}>
                      {u.soon ? "Join" : "Details"}
                    </button>
                    <span className="text-neutral-600">···</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-3">
            <div className="rounded-xl bg-[#17171a] p-4 text-white">
              <div className="flex justify-between text-[10px] text-neutral-300">
                <span className="rounded bg-white/10 px-1.5 py-0.5">Next call</span>
                <span className="text-neutral-300">in 8 min</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-white/15 text-[11px]">K</span>
                <div>
                  <p className="text-[13px] font-semibold">Kabir Singh</p>
                  <p className="text-[11px] text-neutral-300">Today · 4:00 PM · Video · 30 min</p>
                </div>
              </div>
              <button className="mt-3 w-full rounded-md bg-white py-1.5 text-[12px] font-medium text-neutral-900">Join call</button>
              <p className="mt-3 text-[10px] text-neutral-300">Check your camera and mic in the lobby before Kabir joins.</p>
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
    </div>
  );
}
