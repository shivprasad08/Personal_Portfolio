"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
] as const;

function toRelative(time: string) {
  const seconds = (Date.parse(time) - Date.now()) / 1000;
  const [unit, size] = UNITS.find(([, s]) => Math.abs(seconds) >= s) ?? UNITS[UNITS.length - 1];
  return format.format(Math.trunc(seconds / size), unit);
}

const noUpdates = () => () => {};

/**
 * "3 hours ago". The page is built ahead of time, so only the browser knows how long ago something
 * was; until it takes over, the page shows `date`.
 */
export default function RelativeTime({ time, date }: { time: string; date: string }) {
  const text = useSyncExternalStore(
    noUpdates,
    () => toRelative(time),
    () => date
  );
  return (
    <time dateTime={time} data-tooltip={date}>
      {text}
    </time>
  );
}
