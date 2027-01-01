"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@primer/octicons-react";
import Button from "@/components/ui/Button";

const RESET_MS = 2000;

interface CopyButtonProps {
  text: string;
  label: string;
}

/** Copies `text` to the clipboard and confirms it for two seconds. */
export default function CopyButton({ text, label }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), RESET_MS);
  };

  return (
    <div className="flex items-center gap-3">
      <Button onClick={copy}>
        {status === "copied" ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
        {label}
      </Button>
      <span role="status" className="text-xs text-fg-muted">
        {status === "copied" && "Copied"}
        {status === "failed" && "Couldn't copy. Select the address instead."}
      </span>
    </div>
  );
}
