import type { ReactNode } from "react";

interface BoxProps {
  /** Content of the optional header bar. */
  header?: ReactNode;
  className?: string;
  /** Classes for the padded content area. */
  bodyClassName?: string;
  children: ReactNode;
}

export default function Box({ header, className = "", bodyClassName = "", children }: BoxProps) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-md border border-border bg-surface ${className}`}>
      {header && (
        <div className="border-b border-border bg-surface-hover px-4 py-3 text-sm font-semibold text-fg">{header}</div>
      )}
      <div className={`flex-1 p-4 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
