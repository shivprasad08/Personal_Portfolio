"use client";

import { useState } from "react";
import { Tooltip } from "react-tooltip";
import SectionHeading from "@/components/ui/SectionHeading";
import type { ContributionCalendar, ContributionLevel, MonthActivity, YearCalendar } from "@/lib/github/types";
import ContributionActivity from "./ContributionActivity";

const LEVEL_COLORS = ["bg-graph-0", "bg-graph-1", "bg-graph-2", "bg-graph-3", "bg-graph-4"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

// Fixed locale and time zone, so the server and the browser render the same text.
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

interface Day {
  date: Date;
  count: number;
  level: ContributionLevel;
}

/** Splits a calendar into columns that start on Sunday, leaving gaps where the range starts or ends mid-week. */
function toWeeks({ start, counts, levels }: ContributionCalendar) {
  const weeks: (Day | null)[][] = [];
  const first = new Date(`${start}T00:00:00Z`);
  const offset = first.getUTCDay();
  counts.forEach((count, i) => {
    const date = new Date(first);
    date.setUTCDate(first.getUTCDate() + i);
    const week = Math.floor((i + offset) / 7);
    weeks[week] ??= Array<Day | null>(7).fill(null);
    weeks[week][date.getUTCDay()] = { date, count, level: levels[i] };
  });
  return weeks;
}

/** Month name for each week in which a new month starts, unless the next name is too close to fit. */
function toMonthLabels(weeks: (Day | null)[][]) {
  let previous = "";
  const labels = weeks.map((week) => {
    const first = week.find((day) => day !== null);
    const month = first ? monthFormat.format(first.date) : "";
    const label = month === previous ? "" : month;
    previous = month;
    return label;
  });
  return labels.map((label, i) => (labels.slice(i + 1, i + 3).some(Boolean) ? "" : label));
}

interface ContributionGraphProps {
  lastYear: ContributionCalendar;
  years: YearCalendar[];
  activity: MonthActivity[];
}

export default function ContributionGraph({ lastYear, years, activity }: ContributionGraphProps) {
  const [year, setYear] = useState<number | null>(null); // null is the last 12 months
  const calendar = years.find((y) => y.year === year) ?? lastYear;
  const weeks = toWeeks(calendar);
  const monthLabels = toMonthLabels(weeks);
  const months = activity.filter(({ month }) =>
    year === null ? month >= lastYear.start.slice(0, 7) : month.startsWith(`${year}-`)
  );

  return (
    <section id="activity" aria-label="GitHub activity">
      <SectionHeading
        action={
          <div className="flex flex-wrap items-center gap-1">
            {[null, ...years.map((y) => y.year)].map((option) => (
              <button
                key={option ?? "last-year"}
                type="button"
                aria-pressed={option === year}
                onClick={() => setYear(option)}
                className={`px-2 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                  option === year
                    ? "bg-surface-hover border-fg-subtle text-fg font-semibold"
                    : "bg-surface border-border text-fg-muted hover:text-fg hover:border-fg-subtle"
                }`}
              >
                {option ?? "Last year"}
              </button>
            ))}
          </div>
        }
      >
        Activity
      </SectionHeading>

      <div className="w-full border border-border rounded-md p-4">
        <h3 className="mb-4 text-sm font-semibold text-fg">
          {calendar.total} contribution{calendar.total === 1 ? "" : "s"} in {year ?? "the last year"}
        </h3>

        <div className="overflow-x-auto h-[140px]">
          <div className="w-full min-w-[650px] flex flex-col gap-1 select-none">
            <div className="flex w-full text-xs text-fg-muted h-4">
              <div className="w-[30px] flex-shrink-0" />
              <div className="flex-1 flex justify-between">
                {monthLabels.map((label, i) => (
                  <div key={i} className="w-[10px] flex-shrink-0 relative">
                    <span className="absolute left-0 top-0 whitespace-nowrap">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex w-full items-center">
              <div className="w-[30px] flex flex-col gap-[3px] text-xs text-fg-muted flex-shrink-0">
                {DAY_LABELS.map((label, i) => (
                  <span key={i} className="h-[10px] leading-[10px]">
                    {label}
                  </span>
                ))}
              </div>
              <div className="flex-1 flex justify-between">
                {weeks.map((week, i) => (
                  <div key={i} className="flex flex-col gap-[3px]">
                    {week.map((day, weekday) =>
                      day ? (
                        <div
                          key={weekday}
                          className={`w-[10px] h-[10px] flex-shrink-0 rounded-cell ${LEVEL_COLORS[day.level]}`}
                          data-tooltip-id="contribution-tooltip"
                          data-tooltip-content={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${dayFormat.format(day.date)}`}
                        />
                      ) : (
                        <div key={weekday} className="w-[10px] h-[10px] flex-shrink-0" />
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-4 text-xs text-fg-muted">
          <a
            href="https://docs.github.com/articles/why-are-my-contributions-not-showing-up-on-my-profile"
            className="hover:text-accent"
          >
            Learn how we count contributions
          </a>
          <div className="flex items-center gap-1">
            <span>Less</span>
            {LEVEL_COLORS.map((color) => (
              <div key={color} className={`w-[10px] h-[10px] flex-shrink-0 rounded-cell ${color}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        <Tooltip id="contribution-tooltip" className="!bg-surface-hover !text-xs !px-2 !py-1 z-50" />
      </div>

      {months.length > 0 && <ContributionActivity key={year ?? "last-year"} months={months} />}
    </section>
  );
}
