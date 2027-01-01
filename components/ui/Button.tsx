import type { ComponentProps } from "react";
import NextLink from "next/link";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTS = {
  default: "border-border bg-surface text-fg hover:bg-surface-hover",
  primary: "border-success-emphasis bg-success-emphasis text-white hover:bg-success-emphasis/90",
};

interface Variant {
  variant?: keyof typeof VARIANTS;
}

export default function Button({ variant = "default", className = "", type = "button", ...props }: Variant & ComponentProps<"button">) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({ variant = "default", className = "", ...props }: Variant & ComponentProps<typeof NextLink>) {
  return <NextLink className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}
