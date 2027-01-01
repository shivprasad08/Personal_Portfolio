"use client";

import { useEffect } from "react";

/** Notes on <html> whether the pointer was used last, so that focus rings only show for the keyboard. */
export default function InputMode() {
  useEffect(() => {
    const onPointer = () => {
      document.documentElement.dataset.input = "pointer";
    };
    const onKey = () => {
      delete document.documentElement.dataset.input;
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, []);
  return null;
}
