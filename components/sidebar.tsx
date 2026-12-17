import type { ReactNode } from "react";
import { Icon, icons } from "@/components/icons";

type NavItem = {
  name: string;
  icon: ReactNode;
  active?: boolean;
  badge?: number;
};

const navSections: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { name: "Home", icon: icons.home },
      { name: "Bookings", icon: icons.calendar, active: true },
      { name: "Messages", icon: icons.message },
      { name: "Analytics", icon: icons.chart },
    ],
  },
  {
    label: "Main",
    items: [
      { name: "Brands & Work", icon: icons.handshake, badge: 3 },
      { name: "DM Automation", icon: icons.bolt },
      { name: "Scheduling Posts", icon: icons.posts },
    ],
  },
  {
    label: "More",
    items: [
      { name: "Wallet & Earnings", icon: icons.wallet },
      { name: "Learn & Earn", icon: icons.book },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[162px] shrink-0 flex-col border-r border-neutral-200 bg-[#f6f7fb] px-2.5 py-4 md:flex">
      <div className="flex items-center gap-2 px-1.5">
        <div className="size-[18px] rounded-[5px] bg-neutral-900" />
        <span className="text-[13px] font-semibold text-neutral-900">
          Creators.app
        </span>
      </div>

      <p className="mt-5 px-1.5 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
        Your website
      </p>
      <button className="mt-1.5 flex w-full items-center gap-2 rounded-lg border border-neutral-200 bg-white p-2 text-left">
        <span className="flex size-[22px] items-center justify-center rounded-full bg-neutral-900 text-[9px] font-medium text-white">
          AK
        </span>
        <span className="flex-1 truncate text-[8.5px] text-neutral-800">
          creators.app/aanya
        </span>
        <Icon className="size-2.5 text-neutral-500">{icons.chevron}</Icon>
      </button>

      <nav className="mt-3 flex-1 space-y-3 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="px-1.5 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              {section.label}
            </p>
            <ul className="mt-1 space-y-0.5">
              {section.items.map((item) => (
                <li key={item.name}>
                  <a
                    href="#"
                    className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[9.5px] ${
                      item.active
                        ? "border border-neutral-200 bg-white font-medium text-neutral-900 shadow-sm"
                        : "border border-transparent text-neutral-600 hover:bg-white/60"
                    }`}
                  >
                    <Icon className="size-3 shrink-0">{item.icon}</Icon>
                    <span className="flex-1 truncate">{item.name}</span>
                    {item.badge ? (
                      <span className="flex size-3.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-semibold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <button className="flex w-full items-center gap-2 rounded-lg border border-neutral-200 bg-white p-2 text-left">
        <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[9px] font-medium text-neutral-700">
          KD
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11px] font-medium text-neutral-900">
            Karina Dang
          </span>
          <span className="block truncate text-[9px] text-neutral-500">
            karinedang.design@gmail.com
          </span>
        </span>
        <Icon className="size-3 shrink-0 text-neutral-500">
          {icons.chevronUpDown}
        </Icon>
      </button>
    </aside>
  );
}
