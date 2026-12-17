"use client";

import { useEffect } from "react";

export default function UnsavedChangesModal({
  saving,
  destination = "leave",
  onDiscard,
  onSave,
  onKeepEditing,
}: {
  saving: boolean;
  destination?: string;
  onDiscard: () => void;
  onSave: () => void;
  onKeepEditing: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onKeepEditing();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKeepEditing]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4"
      onClick={onKeepEditing}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="unsaved-title"
        aria-describedby="unsaved-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] rounded-2xl bg-white p-5 shadow-2xl"
      >
        <h2 id="unsaved-title" className="text-[16px] font-semibold text-neutral-900">
          Save changes to availability?
        </h2>
        <p id="unsaved-desc" className="mt-2 text-[12px] leading-relaxed text-neutral-500">
          You changed your weekly hours. Save them before you {destination === "leave" ? "leave" : `switch to ${destination}`}, or they&apos;ll be lost.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={onDiscard}
            disabled={saving}
            className="rounded-lg border border-neutral-200 py-2.5 text-[12px] font-medium text-neutral-900 hover:bg-neutral-50 disabled:opacity-50"
          >
            Discard
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="rounded-lg bg-neutral-900 py-2.5 text-[12px] font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : destination === "leave" ? "Save and Leave" : "Save availability"}
          </button>
        </div>
        <button
          onClick={onKeepEditing}
          disabled={saving}
          className="mt-3 block w-full text-center text-[11px] font-medium text-neutral-900 hover:underline disabled:opacity-50"
        >
          Stay on Availability
        </button>
      </div>
    </div>
  );
}
