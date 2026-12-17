"use client";

import { useRef, useState } from "react";

const BOX = 260; // crop viewport (px)
const OUTPUT = 480; // exported avatar size (px)
const MAX_ZOOM = 3;

type Props = {
  src: string;
  onCancel: () => void;
  onApply: (blob: Blob) => void;
};

export function ImageCropper({ src, onCancel, onApply }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const base = nat ? Math.max(BOX / nat.w, BOX / nat.h) : 1;
  const scale = base * zoom;
  const w = nat ? nat.w * scale : 0;
  const h = nat ? nat.h * scale : 0;

  function clamp(x: number, y: number, s = scale) {
    if (!nat) return { x: 0, y: 0 };
    const mx = Math.max(0, (nat.w * s - BOX) / 2);
    const my = Math.max(0, (nat.h * s - BOX) / 2);
    return {
      x: Math.min(mx, Math.max(-mx, x)),
      y: Math.min(my, Math.max(-my, y)),
    };
  }

  function onZoom(z: number) {
    setZoom(z);
    setPos((p) => clamp(p.x, p.y, base * z));
  }

  function onPointerDown(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    setPos(clamp(d.ox + e.clientX - d.x, d.oy + e.clientY - d.y));
  }

  function apply() {
    const img = imgRef.current;
    if (!img || !nat) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUTPUT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sx = (w / 2 - BOX / 2 - pos.x) / scale;
    const sy = (h / 2 - BOX / 2 - pos.y) / scale;
    const size = BOX / scale;
    ctx.drawImage(img, sx, sy, size, size, 0, 0, OUTPUT, OUTPUT);
    canvas.toBlob((b) => b && onApply(b), "image/jpeg", 0.92);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
    >
      <div className="w-full max-w-[360px] rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="crop-title" className="text-center text-base font-semibold text-neutral-800">
          Crop your photo
        </h2>
        <p className="mt-1 text-center text-[13px] text-neutral-500">
          Drag to reposition. Use the slider to zoom.
        </p>

        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          style={{ width: BOX, height: BOX }}
          className="relative mx-auto mt-4 cursor-grab touch-none overflow-hidden rounded-lg bg-neutral-900 select-none active:cursor-grabbing"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) =>
              setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })
            }
            style={{
              width: w || undefined,
              height: h || undefined,
              left: BOX / 2 - w / 2 + pos.x,
              top: BOX / 2 - h / 2 + pos.y,
              opacity: nat ? 1 : 0,
            }}
            className="pointer-events-none absolute max-w-none"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_999px_rgba(255,255,255,0.7)]"
          />
        </div>

        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => onZoom(Number(e.target.value))}
          aria-label="Zoom"
          className="mt-5 w-full accent-neutral-800"
        />

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-md border border-neutral-200 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={apply}
            disabled={!nat}
            className="h-10 rounded-md bg-[#18181b] text-sm font-medium text-white hover:bg-black disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
