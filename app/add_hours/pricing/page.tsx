import Link from "next/link";
import Sidebar from "@/components/sidebar";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pb-24 pt-6 sm:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">Pricing</h1>
        <nav className="mt-4 flex gap-5 border-b border-neutral-200 text-[12px]">
          <Link href="/add_hours/availibility" className="pb-2 text-neutral-500 hover:text-neutral-800">Availability</Link>
          <span className="-mb-px border-b-2 border-neutral-900 pb-2 font-medium text-neutral-900">Pricing</span>
        </nav>
        <p className="mt-6 text-[12px] text-neutral-500">Pricing settings coming soon.</p>
      </main>
    </div>
  );
}
