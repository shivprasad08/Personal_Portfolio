interface StatsProps {
  items: { value: string | number; label: string }[];
}

export default function Stats({ items }: StatsProps) {
  return (
    // The gaps show the background, which draws the lines between the cells.
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {items.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end bg-canvas px-4 py-3 max-lg:last:odd:col-span-2">
          <dt className="text-xs text-fg-muted">{label}</dt>
          <dd className="text-lg font-semibold text-fg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
