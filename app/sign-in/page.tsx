import { Suspense } from "react";
import type { Metadata } from "next";
import Home from "../page";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in · Creators.app",
};

async function SignInModeForm({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return <SignInForm mode={mode === "signup" ? "signup" : "signin"} />;
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <div className="relative min-h-screen">
      {/* Landing page, blurred behind the modal */}
      <div aria-hidden inert className="pointer-events-none select-none blur-[3px]">
        <Home />
      </div>
      <div className="absolute inset-0 bg-white/40" />

      <main className="absolute inset-0 flex items-start justify-center overflow-y-auto px-4 pt-24 pb-10">
        <section
          aria-labelledby="sign-in-title"
          className="w-full max-w-[420px] rounded-2xl border border-neutral-200 bg-white px-8 pt-9 pb-8 shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
        >
          <Suspense fallback={<div className="h-[360px]" />}>
            <SignInModeForm searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
    </div>
  );
}
