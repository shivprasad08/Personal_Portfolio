"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@primer/octicons-react";
import { buttonClasses } from "@/components/ui/Button";
import { type CopySource, trackCopy } from "@/lib/analytics";
import { showToast } from "@/lib/toast";

const CHECK_MS = 1500;
const ICON = "col-start-1 row-start-1 transition-[opacity,scale]";

interface CopyEmailButtonProps {
  email: string;
  /** Where the button is, for analytics. */
  source: CopySource;
  /** Replaces the normal button look. */
  look?: string;
  iconSize?: number;
  className?: string;
}

/** Copies my email address and confirms it with a check and a toast. */
export default function CopyEmailButton({
  email,
  source,
  look = buttonClasses(),
  iconSize = 16,
  className = "",
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      showToast({ kind: "error", text: `Couldn't copy. The address is ${email}` });
      return;
    }
    showToast({ kind: "success", text: "Email copied" });
    trackCopy(source);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), CHECK_MS);
  };

  return (
    <button type="button" onClick={copy} className={`${look} ${className}`}>
      <span className="grid">
        <CopyIcon size={iconSize} className={`${ICON} ${copied ? "scale-50 opacity-0" : ""}`} />
        <CheckIcon size={iconSize} className={`${ICON} text-success ${copied ? "" : "scale-50 opacity-0"}`} />
      </span>
      Copy email
    </button>
  );
}
