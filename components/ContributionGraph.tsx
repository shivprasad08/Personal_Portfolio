"use client";

import { useState } from "react";
import useSWR from "swr";
import { Tooltip } from "react-tooltip";
import ContributionActivity from "./ContributionActivity";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export default function ContributionGraph() {
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const { data, error, isLoading } = useSWR(`/api/github/contributions?year=${year}`, fetcher);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 2023 + 1 }, (_, i) => currentYear - i);

  // Get month labels at starting week indices
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthLabels: { [key: number]: string } = {};
  let lastMonth = -1;

  data?.weeks?.forEach((week: any, weekIndex: number) => {
    if (week.contributionDays.length > 0) {
      const date = new Date(week.contributionDays[0].date);
      const month = date.getMonth();
      if (month !== lastMonth) {
        monthLabels[weekIndex] = months[month];
        lastMonth = month;
      }
    }
  });

  const levelColors = ["bg-graph-0", "bg-graph-1", "bg-graph-2", "bg-graph-3", "bg-graph-4"];

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Top Header Row with Title and Year Selector */}
      <div className="flex items-center justify-between gap-4 w-full mb-2">
        <h2 className="text-lg font-normal text-fg select-none">Activity</h2>
        <div className="flex items-center gap-1.5">
          {years.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={`px-3 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                year === y
                  ? "bg-surface-hover border-fg-subtle text-fg font-semibold"
                  : "bg-surface border-border text-fg-muted hover:text-fg hover:border-fg-subtle"
              }`}
              suppressHydrationWarning
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Box */}
      <div className="w-full border border-border rounded-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-base font-semibold text-fg">
            {data?.totalContributions || "0"} contributions in {year}
          </h3>
        </div>

        <div className="overflow-x-auto pb-4 custom-scrollbar">
          {isLoading ? (
            <div className="h-[120px] bg-surface rounded-md"></div>
          ) : error ? (
            <div className="text-danger text-sm py-8 text-center">Failed to load contributions</div>
          ) : (
            <div className="w-full min-w-[820px] flex flex-col gap-1 select-none">
              {/* Months Row */}
              <div className="flex w-full text-xs text-fg-muted h-4">
                {/* Spacer matching the day labels column width */}
                <div className="w-[30px] flex-shrink-0" />

                {/* Flex columns for months layout stretching with grid */}
                <div className="flex-1 flex justify-between">
                  {data?.weeks?.map((week: any, weekIndex: number) => {
                    const label = monthLabels[weekIndex];
                    return (
                      <div key={weekIndex} className="w-[12px] flex-shrink-0 relative">
                        {label && (
                          <span className="absolute left-0 top-0 whitespace-nowrap">
                            {label}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Grid (day labels + weeks grid stretching across full width) */}
              <div className="flex w-full items-center">
                {/* Day labels column */}
                <div className="w-[30px] flex flex-col gap-[3px] text-xs text-fg-muted pt-[2px] flex-shrink-0">
                  <span className="h-[12px]"></span>
                  <span className="h-[12px] leading-[12px]">Mon</span>
                  <span className="h-[12px]"></span>
                  <span className="h-[12px] leading-[12px]">Wed</span>
                  <span className="h-[12px]"></span>
                  <span className="h-[12px] leading-[12px]">Fri</span>
                  <span className="h-[12px]"></span>
                </div>

                {/* Week columns container stretching evenly */}
                <div className="flex-1 flex justify-between">
                  {data?.weeks?.map((week: any, weekIndex: number) => (
                    <div key={weekIndex} className="flex flex-col gap-[3px]">
                      {week.contributionDays.map((day: ContributionDay) => (
                        <div
                          key={day.date}
                          className={`w-[12px] h-[12px] flex-shrink-0 rounded-cell ${levelColors[day.level] ?? levelColors[0]}`}
                          data-tooltip-id="contribution-tooltip"
                          data-tooltip-content={`${day.count} contributions on ${new Date(day.date).toLocaleDateString()}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-4 text-xs text-fg-muted">
          <a href="https://docs.github.com/articles/why-are-my-contributions-not-showing-up-on-my-profile" className="hover:text-accent">
            Learn how we count contributions
          </a>
          <div className="flex items-center gap-1">
            <span>Less</span>
            {levelColors.map((color) => (
              <div key={color} className={`w-[12px] h-[12px] flex-shrink-0 rounded-cell ${color}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        <Tooltip id="contribution-tooltip" className="!bg-surface-hover !text-xs !px-2 !py-1 z-50" />
      </div>

      {/* Contribution Activity Timeline */}
      <ContributionActivity year={year} />
    </div>
  );
}
