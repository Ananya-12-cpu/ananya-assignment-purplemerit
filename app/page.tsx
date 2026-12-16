import Link from "next/link";

const NAV_ITEMS = ["Nav", "Nav", "Nav", "Nav"];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-[#333]">
      <header className="border-b border-neutral-200 bg-[#f5f5f5]">
        <div className="mx-auto grid h-14 w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5">
          {/* Logo placeholder */}
          <Link href="/" aria-label="Home" className="justify-self-start">
            <span className="block h-4 w-20 bg-neutral-300" />
          </Link>

          {/* Primary nav */}
          <nav aria-label="Primary">
            <ul className="flex items-center gap-8 text-xs text-neutral-800">
              {NAV_ITEMS.map((label, i) => (
                <li key={i}>
                  <Link href="#" className="hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Auth actions */}
          <div className="flex items-center gap-4 justify-self-end text-xs">
            <Link href="/sign-in?mode=signin" className="hover:underline">
              Sign in
            </Link>
            <Link
              href="/sign-in?mode=signup"
              className="rounded-[3px] bg-[#222] px-3 py-2 text-white transition-colors hover:bg-black"
            >
              Join as a Creator
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center px-5 pt-20 pb-20">
        <p className="text-[10px] uppercase tracking-wide text-neutral-500">
          Placeholder eyebrow text
        </p>

        <h1 className="mt-5 max-w-[420px] text-center text-4xl font-bold leading-tight tracking-tight text-[#333]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="mt-5 max-w-[260px] text-center text-xs leading-[1.4] text-neutral-500">
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>

        <div className="mt-5 flex items-center gap-1.5">
          <Link
            href="#"
            className="rounded-[3px] border border-[#4a4a4a] bg-[#4a4a4a] px-4 py-2 text-[10px] text-white transition-colors hover:bg-[#333]"
          >
            Get Started
          </Link>
          <Link
            href="#"
            className="rounded-[3px] border border-neutral-300 bg-white px-4 py-2 text-[10px] text-neutral-800 transition-colors hover:bg-neutral-50"
          >
            Learn More
          </Link>
        </div>

        <div
          role="img"
          aria-label="Image placeholder"
          className="mt-4 flex aspect-[473/218] w-full max-w-[860px] items-center justify-center bg-[#d9d9d9]"
        >
          <span className="text-[10px] uppercase tracking-wide text-neutral-500">
            Image placeholder
          </span>
        </div>
      </main>
    </div>
  );
}
