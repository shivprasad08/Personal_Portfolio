import type { ComponentProps } from "react";
import NextLink from "next/link";

const BASE =
  "inline-flex items-center justify-center rounded-md border transition-[color,background-color,border-color,scale] cursor-pointer active:not-aria-disabled:scale-98 aria-disabled:cursor-not-allowed aria-disabled:text-fg-subtle aria-disabled:hover:bg-surface";

const SIZES = {
  default: "gap-2 px-4 py-2 text-sm font-semibold",
  small: "gap-1 px-2 py-2 text-xs",
};

const VARIANTS = {
  default: "border-border bg-surface text-fg hover:bg-surface-hover",
  primary: "border-success-emphasis bg-success-emphasis text-white hover:bg-success-emphasis/90",
};

interface Look {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}

/** Button look for elements that can't be a button or link, such as `<summary>`. */
export const buttonClasses = ({ variant = "default", size = "default" }: Look = {}) =>
  `${BASE} ${SIZES[size]} ${VARIANTS[variant]}`;

export default function Button({
  variant,
  size,
  className = "",
  type = "button",
  ...props
}: Look & ComponentProps<"button">) {
  return <button type={type} className={`${buttonClasses({ variant, size })} ${className}`} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({ variant, size, className = "", ...props }: Look & ComponentProps<typeof NextLink>) {
  return <NextLink className={`${buttonClasses({ variant, size })} ${className}`} {...props} />;
}
