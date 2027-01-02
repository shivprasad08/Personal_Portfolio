"use client";

import { useEffect, useState } from "react";
import { CheckIcon, XIcon } from "@primer/octicons-react";
import { type Toast, TOAST_EVENT } from "@/lib/toast";

/** An error also says what to do, so it stays long enough to read. */
const TOAST_MS = { success: 2500, error: 8000 };

/** The one place where toasts appear, above the bottom bar on phones. */
export default function Toaster() {
  const [toast, setToast] = useState<(Toast & { id: number }) | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onToast = (event: Event) => {
      const next = (event as CustomEvent<Toast>).detail;
      setToast({ ...next, id: event.timeStamp });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setToast(null), TOAST_MS[next.kind]);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    // Always in the page, as screen readers only announce changes inside an existing region.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(max(var(--bottom-bar),env(safe-area-inset-bottom))+16px)] z-50 flex justify-center"
    >
      {toast && (
        // The key makes a new element each time, so that the same message is announced again.
        <p
          key={toast.id}
          className="flex items-center gap-2 rounded-md border border-border bg-surface-hover px-4 py-3 text-sm text-fg"
        >
          {toast.kind === "success" ? (
            <CheckIcon size={16} className="shrink-0 text-success" />
          ) : (
            <XIcon size={16} className="shrink-0 text-danger" />
          )}
          {toast.text}
        </p>
      )}
    </div>
  );
}
