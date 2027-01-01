"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, XIcon } from "@primer/octicons-react";
import Button from "@/components/ui/Button";

const TOAST_MS = 2500;

/** Copies my email address and confirms it in a toast. */
export default function CopyEmailButton({ email, className }: { email: string; className?: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setResult("copied");
    } catch {
      setResult("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(null), TOAST_MS);
  };

  return (
    <>
      <Button onClick={copy} className={className}>
        <CopyIcon size={16} /> Copy email
      </Button>
      {/* Always in the page, as screen readers only announce changes inside an existing region. */}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
        {result && (
          <p className="flex items-center gap-2 rounded-md border border-border bg-surface-hover px-4 py-3 text-sm text-fg">
            {result === "copied" ? (
              <>
                <CheckIcon size={16} className="text-success" /> Email copied
              </>
            ) : (
              <>
                <XIcon size={16} className="text-danger" /> Couldn&apos;t copy. The address is {email}
              </>
            )}
          </p>
        )}
      </div>
    </>
  );
}
