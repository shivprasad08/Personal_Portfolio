/** Keys to press one after the other: "g p", or together: "Ctrl K". */
export default function Kbd({ keys, className = "" }: { keys: string; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 gap-1 ${className}`}>
      {keys.split(" ").map((key) => (
        <kbd
          key={key}
          className="min-w-5 rounded-md border border-border bg-canvas px-1 text-center font-sans text-xs text-fg-muted"
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
