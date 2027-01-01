"use client";

import { useState } from "react";
import { Tooltip } from "react-tooltip";
import SectionHeading from "@/components/ui/SectionHeading";
import type { ContributionCalendar, ContributionLevel, YearCalendar } from "@/lib/github/types";

const LEVEL_COLORS = ["bg-graph-0", "bg-graph-1", "bg-graph-2", "bg-graph-3", "bg-graph-4"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const DAY_MS = 86_400_000;
/** A 10px cell and the 2px gap after it. */
const WEEK_PX = 12;

// Fixed locale and time zone, so the server and the browser render the same text.
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const plural = (count: number) => `${count || "No"} contribution${count === 1 ? "" : "s"}`;

interface Day {
  /** Milliseconds since 1970, at midnight UTC. */
  time: number;
  count: number;
  level: ContributionLevel;
}

/** One entry per day, with gaps in front so that the first column starts on Sunday. */
function toCells({ start, counts, levels }: ContributionCalendar): (Day | null)[] {
  const first = Date.parse(start);
  const days = counts.map((count, i) => ({ time: first + i * DAY_MS, count, level: levels[i] }));
  return [...Array<null>(new Date(first).getUTCDay()).fill(null), ...days];
}

/** Each month's name and column, unless the next name or the edge is too close for it to fit. */
function toMonthLabels(cells: (Day | null)[]) {
  const weeks = Math.ceil(cells.length / 7);
  const starts: { month: string; week: number }[] = [];
  for (let week = 0; week < weeks; week++) {
    const day = cells[week * 7] ?? cells.find((cell) => cell !== null);
    const month = monthFormat.format(day?.time);
    if (month !== starts.at(-1)?.month) starts.push({ month, week });
  }
  return starts.filter(({ week }, i) => (starts[i + 1]?.week ?? weeks) - week >= 3);
}

function toSummary(calendar: ContributionCalendar, period: string) {
  const busiest = Math.max(...calendar.counts);
  const day = dayFormat.format(Date.parse(calendar.start) + calendar.counts.indexOf(busiest) * DAY_MS);
  const active = calendar.counts.filter((count) => count > 0).length;
  return `${plural(calendar.total)} in ${period}, on ${active} day${active === 1 ? "" : "s"}. Most on ${day}, with ${busiest}.`;
}

interface ContributionGraphProps {
  lastYear: ContributionCalendar;
  years: YearCalendar[];
}

export default function ContributionGraph({ lastYear, years }: ContributionGraphProps) {
  const [year, setYear] = useState<number | null>(null); // null is the last 12 months
  const calendar = years.find((y) => y.year === year) ?? lastYear;
  const period = year === null ? "the last year" : String(year);
  const cells = toCells(calendar);
  const today = Date.parse(lastYear.start) + (lastYear.counts.length - 1) * DAY_MS;

  return (
    <section id="activity" aria-label="Contributions">
      <SectionHeading
        action={
          <select
            aria-label="Period"
            value={year ?? ""}
            onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}
            className="cursor-pointer rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg transition-colors hover:bg-surface-hover"
          >
            <option value="">Last 12 months</option>
            {years.map((y) => (
              <option key={y.year}>{y.year}</option>
            ))}
          </select>
        }
      >
        {plural(calendar.total)} in {period}
      </SectionHeading>

      <div className="rounded-md border border-border p-3">
        {/* Reversed, so that a graph wider than the screen starts at the most recent month. */}
        <div className="flex flex-row-reverse overflow-x-auto pb-2">
          <div role="img" aria-label={toSummary(calendar, period)} className="mr-auto shrink-0 text-xs text-fg-muted">
            <div className="relative ml-7 h-5">
              {toMonthLabels(cells).map(({ month, week }) => (
                <span key={week} className="absolute" style={{ left: week * WEEK_PX }}>
                  {month}
                </span>
              ))}
            </div>
            <div className="flex">
              <div className="sticky left-0 grid w-7 grid-rows-7 gap-[2px] bg-canvas">
                {DAY_LABELS.map((label, i) => (
                  <span key={i} className="h-[10px] leading-[10px]">
                    {label}
                  </span>
                ))}
              </div>
              <div className="grid grid-flow-col grid-rows-7 gap-[2px]">
                {cells.map((day, i) => (
                  <span
                    key={i}
                    className={`h-[10px] w-[10px] rounded-cell ${day ? `${LEVEL_COLORS[day.level]} hover:outline-1 hover:outline-fg` : ""}`}
                    {...(day &&
                      day.time <= today && {
                        "data-tooltip-id": "contribution-tooltip",
                        "data-tooltip-content": `${plural(day.count)} on ${dayFormat.format(day.time)}`,
                      })}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div aria-hidden className="mt-2 flex items-center justify-end gap-1 text-xs text-fg-muted">
          <span>Less</span>
          {LEVEL_COLORS.map((color) => (
            <span key={color} className={`h-[10px] w-[10px] rounded-cell ${color}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      <Tooltip id="contribution-tooltip" className="!bg-surface-hover !text-xs !px-2 !py-1 z-50" />
    </section>
  );
}
