"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DM_Sans, Figtree, Geist, Urbanist } from "next/font/google";

const geist = Geist({ subsets: ["latin"] });
const figtree = Figtree({ subsets: ["latin"] });
const dmSans = DM_Sans({ subsets: ["latin"] });
const urbanist = Urbanist({ subsets: ["latin"] });

const COLORS = [
  { name: "Purple", value: "#5b3df5" },
  { name: "Charcoal", value: "#111111" },
  { name: "Orange", value: "#f9561a" },
  { name: "Red", value: "#e8262b" },
];

const FONTS = [
  { name: "Geist", family: geist.style.fontFamily },
  { name: "Figtree", family: figtree.style.fontFamily },
  { name: "DM Sans", family: dmSans.style.fontFamily },
  { name: "Urbanist", family: urbanist.style.fontFamily },
];

const FEATURES = [
  { text: "Post exclusive content for your subscribers", icon: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" },
  { text: "Sell memberships & one-off unlocks", icon: "M3 7h18v12H3zM3 11h18M7 15h3" },
  { text: "Replace every other bio link with this one", icon: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" },
];

function Icon({ d, className = "size-3.5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Placeholder({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-neutral-300 text-neutral-400 ${className}`}>
      <Icon d="M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" className="size-4" />
    </div>
  );
}

export function WebsiteBuilder() {
  const router = useRouter();
  const search = useSearchParams();
  const username = search.get("username") || "username";
  const name = search.get("name") || "Your Name";

  const [color, setColor] = useState(COLORS[0].value);
  const [font, setFont] = useState(FONTS[0].name);
  const family = FONTS.find((f) => f.name === font)!.family;

  return (
    <main className="min-h-screen bg-white px-6 py-10 text-neutral-800">
      <div className="mx-auto max-w-[1000px]">
        <h1 className="text-center text-2xl font-semibold text-neutral-800">
          Here&apos;s your website
        </h1>
        <p className="mt-2 text-center text-sm text-neutral-500">
          Preview and customize the look — you can always change this later.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Live preview */}
          <div className="overflow-hidden rounded-lg border-[3px] border-[#6c7db0] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
              <span className="flex gap-1.5" aria-hidden>
                <i className="size-2 rounded-full bg-neutral-300" />
                <i className="size-2 rounded-full bg-neutral-300" />
                <i className="size-2 rounded-full bg-neutral-300" />
              </span>
              <span className="rounded bg-white px-2 py-0.5 text-[11px] text-neutral-500">
                creators.app/{username}
              </span>
            </div>

            <div style={{ fontFamily: family }} className="p-4 text-[11px]">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2 text-neutral-500">
                <div className="flex gap-4">
                  <span className="font-medium" style={{ color }}>Home</span>
                  <span>Exclusive</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Log in</span>
                  <span className="rounded px-2.5 py-1 font-medium text-white" style={{ background: color }}>
                    Join
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-[150px_1fr_130px] gap-3">
                {/* Profile card */}
                <div className="self-start overflow-hidden rounded-lg border border-neutral-200">
                  <div className="h-40 bg-gradient-to-b from-orange-200 via-orange-300 to-neutral-700" />
                  <div className="-mt-8 px-3 pb-3">
                    <div className="size-10 rounded-full border-2 border-white bg-neutral-300" />
                    <p className="mt-1 text-[13px] font-semibold text-neutral-900">{name}</p>
                    <p className="mt-0.5 leading-snug text-neutral-500">
                      Yoga teacher & wellness coach. Join to unlock exclusive classes.
                    </p>
                    <div className="mt-2 flex gap-1.5">
                      <span className="flex-1 rounded py-1 text-center font-medium text-white" style={{ background: color }}>
                        Subscribe
                      </span>
                      <span className="flex-1 rounded border border-neutral-200 py-1 text-center">
                        Connect
                      </span>
                    </div>
                  </div>
                </div>

                {/* Feed */}
                <div>
                  <div className="flex gap-1.5 text-neutral-500">
                    <span className="rounded bg-neutral-100 px-2 py-0.5">All</span>
                    <span className="rounded px-2 py-0.5">Members only</span>
                    <span className="rounded px-2 py-0.5">Public</span>
                  </div>
                  <p className="mt-2 font-semibold text-neutral-800">Recent</p>
                  <div className="mt-2 grid grid-cols-3 grid-rows-2 gap-1">
                    <Placeholder className="col-span-2 row-span-2 h-28" />
                    <Placeholder className="h-14" />
                    <Placeholder className="h-14" />
                  </div>
                  <p className="mt-1.5 text-neutral-600">Sunday market haul + what&apos;s in my routine bag this week</p>
                  <Placeholder className="mt-3 h-24 w-full" />
                  <p className="mt-1.5 text-neutral-600">Studio shoot</p>
                </div>

                {/* Sidebar */}
                <div className="space-y-2">
                  <div className="rounded-lg p-3 text-white" style={{ background: color }}>
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px]">Live soon</span>
                    <p className="mt-6 text-[13px] font-semibold leading-tight">
                      Live Q&A: Building a Slow Morning Routine
                    </p>
                    <span className="mt-2 inline-block rounded bg-white/25 px-2 py-0.5">Remind me</span>
                  </div>
                  <p className="font-semibold text-neutral-800">Subscriptions</p>
                  {[
                    ["Community", "₹199"],
                    ["Inner Circle", "₹599"],
                  ].map(([tier, price]) => (
                    <div key={tier} className="rounded-lg border border-neutral-200 p-2">
                      <p className="font-semibold text-neutral-800">{tier}</p>
                      <p className="text-neutral-500">{price} /mo</p>
                      <span className="mt-1.5 block rounded py-1 text-center font-medium text-white" style={{ background: color }}>
                        Subscribe
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <aside className="space-y-4 self-start">
            <section className="rounded-lg border border-neutral-200 p-4">
              <h2 className="text-base font-semibold text-neutral-800">Make it yours</h2>
              <p className="mt-1.5 text-[13px] text-neutral-500">
                Pick a look for your site. You can change this anytime.
              </p>

              <p className="mt-5 text-[13px] font-medium text-neutral-800">Color</p>
              <div role="radiogroup" aria-label="Color" className="mt-2 flex gap-5">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={color === c.value}
                    aria-label={c.name}
                    onClick={() => setColor(c.value)}
                    className="flex flex-col items-center gap-1 text-[11px] text-neutral-500"
                  >
                    <span
                      className="size-6 rounded-full ring-offset-2"
                      style={{
                        background: c.value,
                        boxShadow: color === c.value ? `0 0 0 2px #fff, 0 0 0 3.5px ${c.value}` : undefined,
                      }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>

              <p className="mt-5 text-[13px] font-medium text-neutral-800">Font</p>
              <div role="radiogroup" aria-label="Font" className="mt-2 space-y-2">
                {FONTS.map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    role="radio"
                    aria-checked={font === f.name}
                    onClick={() => setFont(f.name)}
                    style={{ fontFamily: f.family }}
                    className={`flex h-9 w-full items-center gap-2 rounded-md border px-3 text-sm text-neutral-800 ${
                      font === f.name
                        ? "border-neutral-800 bg-neutral-100"
                        : "border-neutral-100 bg-neutral-50 hover:bg-neutral-100"
                    }`}
                  >
                    <span className="text-neutral-500">Aa</span>
                    {f.name}
                  </button>
                ))}
              </div>
            </section>

            <ul className="space-y-3 rounded-lg border border-neutral-200 p-4 text-[13px] text-neutral-600">
              {FEATURES.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5">
                  <Icon d={f.icon} className="size-3.5 shrink-0 text-neutral-500" />
                  {f.text}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="h-10 rounded-md px-5 text-sm font-medium text-white"
            style={{ background: color }}
          >
            Complete Building the Website
          </button>
          <Link
            href="/dashboard"
            className="flex h-10 items-center rounded-md border border-neutral-200 px-5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            Skip to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
