import type { ReactNode } from "react";

type IconProps = { children: ReactNode; className?: string };

export function Icon({ children, className = "size-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const icons = {
  home: (
    <>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  message: <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  handshake: (
    <>
      <path d="M3 12l4-4 5 2 5-2 4 4-8 8-4-3" />
      <path d="M7 8v6" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  posts: (
    <>
      <rect x="6" y="3" width="15" height="14" rx="2" />
      <path d="M3 7v12a2 2 0 002 2h12" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="M3 10h18M16 15h2" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" />
      <path d="M4 19V5" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  chevronUpDown: <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />,
  arrow: <path d="M7 17L17 7M8 7h9v9" />,
  wifi: (
    <>
      <path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0" />
      <circle cx="12" cy="19" r="0.8" />
    </>
  ),
  arrowLine: <path d="M5 12h14M13 6l6 6-6 6" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </>
  ),
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
};
