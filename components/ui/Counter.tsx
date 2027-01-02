/** Count next to a tab or heading. */
export default function Counter({ children }: { children: number }) {
  return <span className="rounded-pill bg-border px-2 text-xs font-semibold text-fg">{children}</span>;
}
