import { Suspense } from "react";
import Link from "next/link";
import { Icon, icons } from "@/components/icons";
import Sidebar from "@/components/sidebar";
import BookingStatus from "./booking-status";

function RequestCard() {
  return (
    <div className="relative z-10 w-[190px] rounded-xl bg-white p-3 text-neutral-900 shadow-xl">
      <div className="flex items-start gap-2">
        <span className="flex size-4 items-center justify-center rounded-full border border-neutral-200 text-[9px] text-neutral-600">
          P
        </span>
        <div className="flex-1">
          <p className="text-[11px] font-semibold leading-tight">
            Priya Sharma
          </p>
          <p className="text-[9px] leading-tight text-neutral-500">
            Video · 30 min · Thu 4:00 PM
          </p>
        </div>
        <span className="text-[11px] font-semibold">₹1,500</span>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        <button className="rounded-md border border-neutral-200 py-1.5 text-[10px] font-medium">
          Decline
        </button>
        <button className="rounded-md bg-neutral-900 py-1.5 text-[10px] font-medium text-white">
          Accept
        </button>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-[#17171a] px-8 py-10 text-white sm:px-14 sm:py-14">
      {/* decorative rings */}
      <div className="pointer-events-none absolute right-[-60px] top-1/2 hidden size-[420px] -translate-y-1/2 sm:block">
        <div className="absolute inset-0 rounded-full border border-white/5" />
        <div className="absolute inset-[60px] rounded-full border border-white/5" />
        <div className="absolute inset-[120px] rounded-full border border-white/5" />
      </div>

      <div className="relative flex items-center justify-between gap-8">
        <div className="max-w-md">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-400">
            Bookings · 1:1 calls
          </p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[32px]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-neutral-300">
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-[14px] font-medium text-neutral-900 hover:bg-neutral-100">
            Set up bookings
            <Icon className="size-3">{icons.arrow}</Icon>
          </button>
          <p className="mt-5 text-[12px] text-neutral-500">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className="relative hidden shrink-0 lg:block">
          <RequestCard />
          <div className="absolute -bottom-9 right-2 z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-neutral-900 shadow-lg">
            <Icon className="size-2.5">{icons.wifi}</Icon>
            Nike wants a collab call
          </div>
        </div>
      </div>
    </section>
  );
}

function GetStarted() {
  return (
    <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Get started · 2 steps + 2 optional
        </p>
        <div className="flex items-center gap-2 text-[11px] text-neutral-500">
          <span className="flex gap-1">
            <span className="h-0.5 w-3.5 rounded bg-neutral-200" />
            <span className="h-0.5 w-3.5 rounded bg-neutral-200" />
          </span>
          0 of 2 done
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        <div className="border-b border-neutral-200 p-5 md:border-b-0 md:border-r">
          <span className="flex size-5 items-center justify-center rounded bg-neutral-100 text-[11px] font-medium text-neutral-700">
            1
          </span>
          <h3 className="mt-3 text-[14px] font-semibold">
            Set your hours &amp; prices
          </h3>
          <p className="mt-1.5 text-[12px] text-neutral-600">
            Pick when people can book you and what each call costs — all on one
            page.
          </p>
          <Link
            href="/add_hours/availibility"
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-2 text-[12px] font-medium text-white hover:bg-neutral-800"
          >
            <Icon className="size-3">{icons.calendar}</Icon>
            Set hours &amp; prices
          </Link>
        </div>

        <div className="p-5">
          <span className="flex size-5 items-center justify-center rounded bg-neutral-100 text-[11px] font-medium text-neutral-700">
            2
          </span>
          <div className="mt-3 flex items-center gap-2">
            <h3 className="text-[14px] font-semibold">
              Let AI take brand calls
            </h3>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-600">
              Optional
            </span>
          </div>
          <p className="mt-1.5 text-[12px] text-neutral-600">
            Your AI agent talks in your voice, finds out budget and timeline,
            and sends you a summary.
          </p>
        </div>
      </div>
    </section>
  );
}

function Onboarding() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 py-6 sm:px-6">
        <header>
          <h1 className="text-2xl text-black font-semibold tracking-tight">
            Bookings
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500">
            Get booked for 1:1 calls by fans and brands.
          </p>
        </header>
        <div className="mt-4 space-y-3">
          <Hero />
          <GetStarted />
        </div>
      </main>
    </div>
  );
}

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  const { setup } = await searchParams;
  return setup === "done" ? <BookingStatus /> : <Onboarding />;
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <BookingContent searchParams={searchParams} />
    </Suspense>
  );
}
